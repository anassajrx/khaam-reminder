#!/usr/bin/env python3
"""
transcribe_links.py - turn video and Reddit links into clean transcript files.

Works with: YouTube (videos and Shorts), TikTok, Instagram reels, Facebook videos,
Reddit posts (text, comments, and v.redd.it videos), plus most other sites yt-dlp knows.

Everything installs with pip. No Node.js, no system ffmpeg needed:
    pip install -U "yt-dlp[default,deno,curl-cffi]" youtube-transcript-api faster-whisper imageio-ffmpeg requests pillow

You can also pass a path to a video or audio file on your computer.

Quick use:
    python transcribe_links.py https://www.youtube.com/shorts/XXXX https://www.tiktok.com/@user/video/123
    python transcribe_links.py -f links.txt
    python transcribe_links.py -f links.txt --cookies cookies.txt --model small

Output (default folder ./transcripts):
    01_youtube_<title>.md, 02_tiktok_<title>.md, ...   one file per link
    ALL_TRANSCRIPTS.md                                  everything in one file, ready to upload to Claude
    frames/01_instagram/scene_00m03_20s.jpg ...         one frame per scene change (first frame = the hook)
    frames/01_instagram/contact_sheet.jpg               all of a video's frames in one grid

Runs headless too, e.g. in a scheduled job:  python transcribe_links.py "<url>" -o out
"""

from __future__ import annotations

import argparse
import ctypes
import glob
import http.cookiejar
import os
import re
import shutil
import sys
import tempfile
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse, urlunparse

import requests

os.environ.setdefault("HF_HUB_DISABLE_PROGRESS_BARS", "1")
os.environ.setdefault("HF_HUB_VERBOSITY", "error")
import warnings  # noqa: E402

warnings.filterwarnings("ignore", message=".*HF_TOKEN.*")

# --------------------------------------------------------------------------------------
# Small helpers
# --------------------------------------------------------------------------------------

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"


def log(msg: str) -> None:
    print(msg, flush=True)


def slugify(text: str, max_len: int = 60) -> str:
    text = re.sub(r"[^\w\s-]", "", text or "", flags=re.UNICODE).strip().lower()
    text = re.sub(r"[\s_-]+", "-", text)
    return (text[:max_len].strip("-")) or "untitled"


def fmt_ts(seconds: float) -> str:
    seconds = int(seconds or 0)
    h, rem = divmod(seconds, 3600)
    m, s = divmod(rem, 60)
    return f"{h:d}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def fmt_num(n) -> str:
    if n is None:
        return "n/a"
    try:
        return f"{int(n):,}"
    except (TypeError, ValueError):
        return str(n)


def fmt_date(d) -> str:
    # yt-dlp gives YYYYMMDD; Reddit gives a unix timestamp
    if not d:
        return "n/a"
    if isinstance(d, (int, float)):
        return datetime.fromtimestamp(d, timezone.utc).strftime("%Y-%m-%d")
    d = str(d)
    return f"{d[:4]}-{d[4:6]}-{d[6:8]}" if re.fullmatch(r"\d{8}", d) else d


def detect_platform(url: str) -> str:
    if os.path.isfile(url):
        return "file"
    host = urlparse(url).netloc.lower()
    if any(h in host for h in ("youtube.com", "youtu.be")):
        return "youtube"
    if "tiktok.com" in host:
        return "tiktok"
    if "instagram.com" in host:
        return "instagram"
    if any(h in host for h in ("facebook.com", "fb.watch", "fb.com")):
        return "facebook"
    if any(h in host for h in ("reddit.com", "redd.it")):
        return "reddit"
    if any(h in host for h in ("twitter.com", "x.com")):
        return "x"
    return "other"


def youtube_id(url: str) -> str | None:
    u = urlparse(url)
    if "youtu.be" in u.netloc:
        return u.path.strip("/").split("/")[0] or None
    qs = parse_qs(u.query)
    if "v" in qs:
        return qs["v"][0]
    m = re.search(r"/(shorts|embed|live|v)/([\w-]{11})", u.path)
    return m.group(2) if m else None


def load_cookie_jar(path: str | None):
    if not path:
        return None
    jar = http.cookiejar.MozillaCookieJar(path)
    jar.load(ignore_discard=True, ignore_expires=True)
    return jar


# --------------------------------------------------------------------------------------
# Result model
# --------------------------------------------------------------------------------------


@dataclass
class Segment:
    start: float
    text: str


@dataclass
class Result:
    url: str
    platform: str
    ok: bool = False
    title: str = ""
    meta: dict = field(default_factory=dict)
    source: str = ""          # "captions (manual)", "captions (auto)", "whisper small", "groq", "reddit json"
    language: str = ""
    segments: list = field(default_factory=list)
    body_md: str = ""          # free markdown (used for Reddit)
    error: str = ""
    scenes: list = field(default_factory=list)   # [(seconds, frame_path)]
    contact_sheet: str = ""
    frames_note: str = ""


# --------------------------------------------------------------------------------------
# Speech to text
# --------------------------------------------------------------------------------------

_WHISPER = None
_WHISPER_NAME = ""


def _preload_cuda_libs() -> None:
    """On Colab, ctranslate2 sometimes can't find cuDNN/cuBLAS even though they're installed
    as pip packages (they come with PyTorch). Loading them by hand fixes that. Harmless elsewhere."""
    try:
        import nvidia  # type: ignore
    except Exception:
        return
    for base in getattr(nvidia, "__path__", []):
        for lib in sorted(glob.glob(os.path.join(base, "*", "lib", "lib*.so*"))):
            if any(k in lib for k in ("cublas", "cudnn")):
                try:
                    ctypes.CDLL(lib, mode=ctypes.RTLD_GLOBAL)
                except OSError:
                    pass


def get_whisper(model_name: str):
    global _WHISPER, _WHISPER_NAME
    if _WHISPER is not None:
        return _WHISPER
    from faster_whisper import WhisperModel
    import ctranslate2

    gpu = False
    try:
        gpu = ctranslate2.get_cuda_device_count() > 0
    except Exception:
        gpu = False
    if model_name == "auto":
        model_name = "large-v3-turbo" if gpu else "small"
    if gpu:
        _preload_cuda_libs()
        try:
            log(f"   loading Whisper '{model_name}' on GPU (first time downloads the model)...")
            _WHISPER = WhisperModel(model_name, device="cuda", compute_type="float16")
            _WHISPER_NAME = f"whisper {model_name} (GPU)"
            return _WHISPER
        except Exception as e:  # fall back to CPU
            log(f"   GPU load failed ({e}); using CPU instead.")
            if model_name.startswith("large"):
                model_name = "small"
    log(f"   loading Whisper '{model_name}' on CPU (first time downloads the model)...")
    _WHISPER = WhisperModel(model_name, device="cpu", compute_type="int8")
    _WHISPER_NAME = f"whisper {model_name} (CPU)"
    return _WHISPER


def ffmpeg_exe() -> str | None:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def load_audio_16k(path: str):
    """Decode any audio/video file to 16 kHz mono float32 with ffmpeg.
    This avoids faster-whisper's own PyAV decoder, which breaks with newer PyAV versions
    ("open() got an unexpected keyword argument 'metadata_errors'")."""
    import subprocess
    import numpy as np

    exe = ffmpeg_exe()
    if not exe:
        raise RuntimeError("no ffmpeg found (pip install imageio-ffmpeg)")
    cmd = [exe, "-nostdin", "-hide_banner", "-loglevel", "error", "-i", path,
           "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0:
        if b"does not contain any stream" in proc.stderr:
            raise RuntimeError("the video has no sound track")
        raise RuntimeError("ffmpeg could not read the audio: " + proc.stderr.decode(errors="ignore")[-300:])
    audio = np.frombuffer(proc.stdout, dtype=np.float32)
    if audio.size == 0:
        raise RuntimeError("the video has no sound track")
    return audio


def transcribe_local(audio_path: str, model_name: str, language: str | None):
    model = get_whisper(model_name)
    audio = load_audio_16k(audio_path)
    seg_iter, info = model.transcribe(audio, language=language, vad_filter=True, beam_size=5)
    segs = [Segment(s.start, s.text.strip()) for s in seg_iter if s.text.strip()]
    return segs, info.language, _WHISPER_NAME


def transcribe_groq(audio_path: str, api_key: str, language: str | None):
    """Optional: Groq's hosted Whisper (has a free tier). Audio file must be under ~25 MB."""
    size_mb = os.path.getsize(audio_path) / 1e6
    if size_mb > 24:
        raise RuntimeError(f"audio is {size_mb:.0f} MB, too big for the Groq free tier (25 MB)")
    data = {"model": "whisper-large-v3-turbo", "response_format": "verbose_json"}
    if language:
        data["language"] = language
    with open(audio_path, "rb") as fh:
        r = requests.post(
            "https://api.groq.com/openai/v1/audio/transcriptions",
            headers={"Authorization": f"Bearer {api_key}"},
            data=data,
            files={"file": (os.path.basename(audio_path), fh)},
            timeout=300,
        )
    if r.status_code != 200:
        raise RuntimeError(f"Groq API error {r.status_code}: {r.text[:200]}")
    j = r.json()
    segs = [Segment(s.get("start", 0), s.get("text", "").strip()) for s in j.get("segments", [])]
    if not segs and j.get("text"):
        segs = [Segment(0, j["text"].strip())]
    return segs, j.get("language", ""), "groq whisper-large-v3-turbo"


def speech_to_text(audio_path: str, args) -> tuple:
    key = (args.groq_key or "").strip()
    if key:
        try:
            return transcribe_groq(audio_path, key, args.whisper_lang)
        except Exception as e:
            if "401" in str(e) or "invalid_api_key" in str(e):
                log("   Groq key was refused, so I'll transcribe here instead (and skip Groq for the rest).")
                args.groq_key = None
            else:
                log(f"   Groq didn't work ({short_err(e)[:120]}); transcribing here instead.")
    return transcribe_local(audio_path, args.model, args.whisper_lang)


# --------------------------------------------------------------------------------------
# yt-dlp: metadata + audio download
# --------------------------------------------------------------------------------------


class _QuietLogger:
    """Keep yt-dlp from printing its own errors; we report them ourselves."""

    def debug(self, msg):
        pass

    def info(self, msg):
        pass

    def warning(self, msg):
        pass

    def error(self, msg):
        pass


def ydl_opts(args, outdir: str | None = None, download: bool = True) -> dict:
    opts = {
        "logger": _QuietLogger(),
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "socket_timeout": 30,
        "retries": 3,
        "restrictfilenames": True,
        # smallest stream that has sound: audio-only if offered, otherwise the full (short) video
        "format": "bestaudio/best[acodec!=none]/best",
    }
    if outdir:
        opts["outtmpl"] = os.path.join(outdir, "%(id)s.%(ext)s")
    if args.cookies:
        opts["cookiefile"] = args.cookies
    if not shutil.which("ffmpeg"):
        try:
            import imageio_ffmpeg

            opts["ffmpeg_location"] = imageio_ffmpeg.get_ffmpeg_exe()
        except Exception:
            pass
    # YouTube needs a JavaScript runtime. "pip install deno" gives one without Node.js.
    try:
        import deno  # type: ignore

        opts["js_runtimes"] = {"deno": {"path": deno.find_deno_bin()}}
    except Exception:
        pass
    if not download:
        opts["skip_download"] = True
    return opts


def video_format(height: int, need_audio: bool) -> str:
    # "?" keeps formats whose height is unknown (common on Instagram/TikTok)
    if need_audio:
        return (f"b[height<=?{height}][vcodec!=none][acodec!=none]/bv*[height<=?{height}]+ba/"
                f"b[height<=?{height}]/best")
    return f"bv*[height<=?{height}]/b[height<=?{height}]/best"


def ydl_extract(url: str, args, outdir: str | None, download: bool, video: bool = False, need_audio: bool = True):
    """download=False: metadata only. video=False: smallest audio. video=True: a light video (<=720p,
    <=360p for videos longer than 15 minutes), with sound when need_audio."""
    import yt_dlp

    with yt_dlp.YoutubeDL(ydl_opts(args, outdir, download and not video)) as ydl:
        info = ydl.extract_info(url, download=download and not video)
        if info and info.get("_type") == "playlist" and info.get("entries"):
            info = next(e for e in info["entries"] if e)
    if download and video and info:
        height = 720 if (info.get("duration") or 0) <= 900 else 360
        opts = ydl_opts(args, outdir, True)
        opts["format"] = video_format(height, need_audio)
        opts["merge_output_format"] = "mp4"
        with yt_dlp.YoutubeDL(opts) as ydl2:
            info = ydl2.process_ie_result(info, download=True)
    with yt_dlp.YoutubeDL(ydl_opts(args, outdir, download)) as ydl:
        path = None
        if download and info:
            reqs = info.get("requested_downloads") or []
            path = reqs[0].get("filepath") if reqs else ydl.prepare_filename(info)
            if path and not os.path.exists(path):
                found = glob.glob(os.path.join(outdir, f"{info.get('id')}.*"))
                path = found[0] if found else None
        return info, path


def meta_from_info(info: dict) -> dict:
    return {
        "Creator": info.get("uploader") or info.get("channel") or info.get("creator"),
        "Posted": fmt_date(info.get("upload_date") or info.get("timestamp")),
        "Duration": fmt_ts(info.get("duration")) if info.get("duration") else None,
        "Views": fmt_num(info.get("view_count")) if info.get("view_count") is not None else None,
        "Likes": fmt_num(info.get("like_count")) if info.get("like_count") is not None else None,
        "Comments": fmt_num(info.get("comment_count")) if info.get("comment_count") is not None else None,
        "Description": (info.get("description") or "").strip()[:1500] or None,
    }


def media_to_result(url: str, platform: str, args, res: Result | None = None) -> Result:
    """Download with yt-dlp, transcribe, and (with frames on) grab a frame per scene."""
    res = res or Result(url=url, platform=platform)
    with tempfile.TemporaryDirectory(prefix="tx_") as tmp:
        info, path = ydl_extract(url, args, tmp, download=True, video=args.frames, need_audio=True)
        if not res.title:
            res.title = info.get("title") or info.get("id") or ""
        if not res.meta:
            res.meta = meta_from_info(info)
        if not path:
            raise RuntimeError("yt-dlp downloaded nothing")
        log("   transcribing audio...")
        try:
            segs, lang, src = speech_to_text(path, args)
        except Exception as e:
            e.partial = res  # keep the title, views and caption in the output
            raise
        if args.keep_audio:
            Path(args.out, "audio").mkdir(parents=True, exist_ok=True)
            shutil.copy(path, Path(args.out, "audio", os.path.basename(path)))
        res.segments, res.language, res.source, res.ok = segs, lang, src, True
        if args.frames:
            add_scenes(path, res, args)
    return res


def do_local_file(path: str, args) -> Result:
    """A video or audio file already on your computer (mp4, m4a, mp3, webm...)."""
    res = Result(url=path, platform="file", title=Path(path).stem)
    log("   transcribing local file...")
    res.segments, res.language, res.source = speech_to_text(path, args)
    res.ok = True
    if args.frames:
        add_scenes(path, res, args)
    return res


# --------------------------------------------------------------------------------------
# Frames: one per scene change, plus a contact sheet
# --------------------------------------------------------------------------------------


def detect_scene_times(video: str, threshold: float, min_gap: float, max_frames: int) -> list[float]:
    """Times (seconds) where the picture changes. Always starts with 0.0 (the hook)."""
    import subprocess

    exe = ffmpeg_exe()
    if not exe:
        raise RuntimeError("no ffmpeg found")
    # analyse a small copy of each frame: much faster, same cuts
    vf = f"scale=160:-2,select='gt(scene,{threshold})',showinfo"
    proc = subprocess.run([exe, "-nostdin", "-hide_banner", "-i", video, "-an", "-vf", vf, "-f", "null", "-"],
                          capture_output=True, text=True, errors="ignore")
    raw = [float(m) for m in re.findall(r"pts_time:([0-9.]+)", proc.stderr)]
    times = [0.0]
    for t in raw:
        if t - times[-1] >= min_gap:
            times.append(round(t, 2))
    if len(times) > max_frames:  # long videos: keep the hook plus an even spread of the cuts
        step = (len(times) - 1) / (max_frames - 1)
        times = [times[0]] + [times[round(1 + i * step)] for i in range(max_frames - 1) if round(1 + i * step) < len(times)]
    return times


def grab_frame(video: str, t: float, dest: Path) -> bool:
    import subprocess

    # +0.05 s lands just after the cut, so we get the new shot rather than the last frame of the old one
    seek = 0 if t == 0 else t + 0.05
    cmd = [ffmpeg_exe(), "-nostdin", "-loglevel", "error", "-y", "-ss", f"{seek:.2f}", "-i", video,
           "-frames:v", "1", "-vf", "scale='min(720,iw)':-2", "-q:v", "3", str(dest)]
    subprocess.run(cmd, capture_output=True)
    return dest.exists() and dest.stat().st_size > 0


def make_contact_sheet(frames: list, dest: Path, title: str = "") -> bool:
    try:
        from PIL import Image, ImageDraw, ImageFont
    except Exception:
        return False
    imgs = [(t, Image.open(p).convert("RGB")) for t, p in frames]
    if not imgs:
        return False
    thumb_w = 240
    portrait = imgs[0][1].height > imgs[0][1].width
    cols = min(len(imgs), 6 if portrait else 4)
    rows = -(-len(imgs) // cols)
    thumbs = []
    for t, im in imgs:
        h = int(im.height * thumb_w / im.width)
        thumbs.append((t, im.resize((thumb_w, h))))
    th = max(im.height for _, im in thumbs)
    pad, label_h, head = 6, 22, (30 if title else 0)
    sheet = Image.new("RGB", (cols * (thumb_w + pad) + pad, head + rows * (th + label_h + pad) + pad), "white")
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.load_default(size=16)
    except TypeError:
        font = ImageFont.load_default()
    if title:
        draw.text((pad, 6), title[:110], fill="black", font=font)
    for k, (t, im) in enumerate(thumbs):
        x = pad + (k % cols) * (thumb_w + pad)
        y = head + pad + (k // cols) * (th + label_h + pad)
        sheet.paste(im, (x, y))
        draw.text((x + 2, y + im.height + 2), f"#{k + 1}  {fmt_ts(t)}", fill="black", font=font)
    sheet.save(dest, quality=85)
    return True


def add_scenes(video: str, res: Result, args) -> None:
    """Fill res.scenes and res.contact_sheet. Never fails the link: problems go in res.frames_note."""
    try:
        folder = Path(args.out, "frames", args._frames_name)
        folder.mkdir(parents=True, exist_ok=True)
        log("   finding scene changes...")
        times = detect_scene_times(video, args.scene_threshold, args.min_scene_gap, args.max_frames)
        frames = []
        for k, t in enumerate(times, 1):
            m, sec = divmod(t, 60)
            dest = folder / f"scene_{k:02d}_at_{int(m):02d}m{sec:04.1f}s.jpg"
            if grab_frame(video, t, dest):
                frames.append((t, str(dest)))
        res.scenes = frames
        sheet = folder / "contact_sheet.jpg"
        if make_contact_sheet(frames, sheet, res.title):
            res.contact_sheet = str(sheet)
        log(f"   {len(frames)} frames saved")
    except Exception as e:
        res.frames_note = f"Frames skipped: {short_err(e)}"
        log(f"   {res.frames_note}")


def said_between(segments: list, start: float, end: float | None) -> str:
    words = [s.text for s in segments if s.start >= start - 0.01 and (end is None or s.start < end)]
    text = " ".join(words).strip()
    return text[:280] + ("..." if len(text) > 280 else "")


# --------------------------------------------------------------------------------------
# YouTube: captions first
# --------------------------------------------------------------------------------------


def youtube_captions(video_id: str, args):
    from youtube_transcript_api import YouTubeTranscriptApi

    session = requests.Session()
    session.headers.update({"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9"})
    jar = load_cookie_jar(args.cookies)
    if jar is not None:
        session.cookies = jar  # type: ignore[assignment]
    api = YouTubeTranscriptApi(http_client=session)
    tlist = list(api.list(video_id))
    if not tlist:
        raise RuntimeError("no captions")
    prefs = args.langs
    # manual captions in a preferred language, then auto captions in a preferred language, then anything
    def rank(t):
        lang_rank = prefs.index(t.language_code.split("-")[0]) if t.language_code.split("-")[0] in prefs else len(prefs)
        return (lang_rank, t.is_generated)

    best = sorted(tlist, key=rank)[0]
    fetched = best.fetch()
    segs = [Segment(s.start, s.text.replace("\n", " ").strip()) for s in fetched.snippets if s.text.strip()]
    kind = "auto" if best.is_generated else "manual"
    return segs, best.language_code, f"YouTube captions ({kind})"


def do_youtube(url: str, args) -> Result:
    res = Result(url=url, platform="youtube")
    vid = youtube_id(url)
    # metadata (title, views...) is nice to have but not required
    try:
        info, _ = ydl_extract(url, args, None, download=False)
        res.title = info.get("title") or ""
        res.meta = meta_from_info(info)
    except Exception as e:
        log(f"   (no metadata: {short_err(e)})")
    if vid and not args.force_whisper:
        try:
            res.segments, res.language, res.source = youtube_captions(vid, args)
            res.ok = True
            res.title = res.title or vid
            if args.frames:
                try:
                    log("   downloading video for frames...")
                    with tempfile.TemporaryDirectory(prefix="tx_") as tmp:
                        _, vpath = ydl_extract(url, args, tmp, download=True, video=True, need_audio=False)
                        if not vpath:
                            raise RuntimeError("video download gave no file")
                        add_scenes(vpath, res, args)
                except Exception as e:
                    res.frames_note = f"Frames skipped: {short_err(e)}"
                    log(f"   {res.frames_note}")
            return res
        except Exception as e:
            log(f"   no captions ({short_err(e)}); trying audio + Whisper")
    return media_to_result(url, "youtube", args, res)


# --------------------------------------------------------------------------------------
# Reddit: public JSON
# --------------------------------------------------------------------------------------


def reddit_get_json(url: str):
    headers = {"User-Agent": "transcript-tool/1.0 (personal research script)"}
    u = urlparse(url)
    # share links like reddit.com/r/x/s/AbC123 redirect to the real post
    if "/s/" in u.path or "redd.it" in u.netloc:
        r = requests.get(url, headers=headers, allow_redirects=True, timeout=30)
        u = urlparse(r.url)
    path = u.path.rstrip("/")
    last_err = None
    for host in ("www.reddit.com", "old.reddit.com"):
        json_url = urlunparse(("https", host, path + ".json", "", "limit=500&raw_json=1", ""))
        r = requests.get(json_url, headers=headers, timeout=30)
        if r.status_code == 200 and r.headers.get("content-type", "").startswith("application/json"):
            return r.json()
        last_err = f"HTTP {r.status_code} from {host}"
        time.sleep(2)
    raise RuntimeError(f"Reddit refused the request ({last_err}). Try again later or from your own PC.")


def walk_comments(children, depth, max_depth, out, limit):
    for c in children:
        if len(out) >= limit:
            return
        if c.get("kind") != "t1":
            continue
        d = c["data"]
        body = (d.get("body") or "").strip()
        if body and body not in ("[deleted]", "[removed]"):
            out.append((depth, d.get("author"), d.get("score"), body))
        replies = d.get("replies")
        if depth < max_depth and isinstance(replies, dict):
            walk_comments(replies["data"]["children"], depth + 1, max_depth, out, limit)


def do_reddit(url: str, args) -> Result:
    res = Result(url=url, platform="reddit")
    data = reddit_get_json(url)
    post = data[0]["data"]["children"][0]["data"]
    res.title = post.get("title", "")
    res.meta = {
        "Subreddit": f"r/{post.get('subreddit')}",
        "Author": f"u/{post.get('author')}",
        "Posted": fmt_date(post.get("created_utc")),
        "Score": fmt_num(post.get("score")),
        "Upvote ratio": post.get("upvote_ratio"),
        "Comments": fmt_num(post.get("num_comments")),
        "Link in post": post.get("url") if post.get("url") and "reddit.com" not in post.get("url", "") else None,
    }
    parts = []
    if post.get("selftext"):
        parts.append("## Post text\n\n" + post["selftext"].strip())
    comments: list = []
    walk_comments(data[1]["data"]["children"], 0, args.reddit_depth, comments, args.max_comments)
    if comments:
        lines = [f"## Top comments ({len(comments)} shown)\n"]
        for depth, author, score, body in comments:
            indent = "  " * depth
            body_one = body.replace("\n", f"\n{indent}  ")
            lines.append(f"{indent}- **u/{author}** ({fmt_num(score)} pts): {body_one}")
        parts.append("\n".join(lines))
    res.body_md = "\n\n".join(parts)
    res.source = "Reddit public JSON"
    res.ok = True
    # if the post is a video, transcribe it too
    is_video = post.get("is_video") or "v.redd.it" in (post.get("url") or "")
    if is_video and not args.no_reddit_video:
        try:
            log("   post has a video; transcribing it")
            permalink = "https://www.reddit.com" + post.get("permalink", "")
            vid = media_to_result(permalink, "reddit", args)
            res.segments, res.language = vid.segments, vid.language
            res.source += f" + {vid.source}"
        except Exception as e:
            res.body_md = f"_Video in the post could not be transcribed: {short_err(e)}_\n\n" + res.body_md
    return res


# --------------------------------------------------------------------------------------
# Output
# --------------------------------------------------------------------------------------


def short_err(e: Exception) -> str:
    msg = str(e).replace("\n", " ")
    msg = re.sub(r"\x1b\[[0-9;]*m", "", msg)
    msg = re.sub(r"^ERROR:\s*", "", msg)
    msg = re.split(r";\s*please report this issue|\s*\(caused by ", msg)[0]
    return msg[:300]


def hint_for(platform: str, err: str) -> str:
    e = err.lower()
    if any(k in e for k in ("login", "sign in", "cookies", "not a bot", "rate-limit", "private", "requestblocked", "ipblocked", "403")):
        if platform in ("instagram", "facebook"):
            return "This platform usually needs cookies. Export a cookies.txt from a spare account and pass --cookies."
        if platform == "youtube":
            return "YouTube blocks many cloud servers (Colab included). Run from your own PC, or pass --cookies."
        if platform == "reddit":
            return "Reddit blocks many cloud servers. Run from your own PC."
        return "Try --cookies with a cookies.txt from a spare account, or run from your own PC."
    return ""


def result_to_md(i: int, r: Result, timestamps: bool) -> str:
    out = [f"# {i:02d}. {r.title or r.url}", "", f"- **Platform:** {r.platform}", f"- **Link:** {r.url}"]
    for k, v in (r.meta or {}).items():
        if v in (None, "", "n/a") or k == "Description":
            continue
        out.append(f"- **{k}:** {v}")
    if r.ok:
        out.append(f"- **Transcript source:** {r.source}" + (f" (language: {r.language})" if r.language else ""))
    desc = (r.meta or {}).get("Description")
    if desc:
        out += ["", "## Caption / description", "", desc]
    if not r.ok:
        out += ["", f"**Failed:** {r.error}"]
        hint = hint_for(r.platform, r.error)
        if hint:
            out.append(f"\n_Tip: {hint}_")
    if r.scenes:
        out_dir = Path(r.contact_sheet or r.scenes[0][1]).parent.parent.parent
        rel = lambda p: Path(p).relative_to(out_dir).as_posix()  # noqa: E731
        out += ["", f"## Scenes ({len(r.scenes)} shots, frame = start of each shot)", ""]
        if r.contact_sheet:
            out += [f"![contact sheet]({rel(r.contact_sheet)})", ""]
        out += ["| # | Time | Frame | Said during this shot |", "|---|---|---|---|"]
        for k, (t, p) in enumerate(r.scenes):
            end = r.scenes[k + 1][0] if k + 1 < len(r.scenes) else None
            said = said_between(r.segments, t, end).replace("|", "/") or "(no speech)"
            out.append(f"| {k + 1} | {fmt_ts(t)}.{int(t * 10) % 10} | [{Path(p).name}]({rel(p)}) | {said} |")
    elif r.frames_note:
        out += ["", f"_{r.frames_note}_"]
    if r.segments:
        out += ["", "## Transcript", ""]
        if timestamps:
            out += [f"[{fmt_ts(s.start)}] {s.text}" for s in r.segments]
        else:
            out.append(" ".join(s.text for s in r.segments))
    if r.body_md:
        out += ["", r.body_md]
    return "\n".join(out).strip() + "\n"


def read_links(args) -> list[str]:
    links = list(args.links)
    if args.file:
        for line in Path(args.file).read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#"):
                links.append(line)
    seen, clean = set(), []
    for l in links:
        if (l.startswith("http") or os.path.isfile(l)) and l not in seen:
            seen.add(l)
            clean.append(l)
    return clean


def run(args) -> list[Result]:
    links = read_links(args)
    if not links:
        log("No links given. Pass links as arguments or with -f links.txt")
        return []
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    results: list[Result] = []
    for i, url in enumerate(links, 1):
        platform = detect_platform(url)
        args._frames_name = f"{i:02d}_{platform}"
        log(f"[{i}/{len(links)}] {platform}: {url}")
        try:
            if platform == "youtube":
                r = do_youtube(url, args)
            elif platform == "reddit":
                r = do_reddit(url, args)
            elif platform == "file":
                r = do_local_file(url, args)
            else:
                r = media_to_result(url, platform, args)
            log(f"   ok - {r.source}")
        except Exception as e:
            r = getattr(e, "partial", None) or Result(url=url, platform=platform)
            r.ok, r.error = False, short_err(e)
            log(f"   FAILED - {r.error}")
            hint = hint_for(platform, r.error)
            if hint:
                log(f"   tip: {hint}")
        results.append(r)
        md = result_to_md(i, r, not args.no_timestamps)
        name = f"{i:02d}_{platform}_{slugify(r.title or url)}.md"
        (out / name).write_text(md, encoding="utf-8")
        if i < len(links):
            time.sleep(args.pause)

    ok = sum(r.ok for r in results)
    header = [
        "# Transcripts",
        "",
        f"Collected {datetime.now().strftime('%Y-%m-%d %H:%M')} - {ok} of {len(results)} links worked.",
        "",
        "| # | Platform | Title | Status |",
        "|---|---|---|---|",
    ]
    for i, r in enumerate(results, 1):
        title = (r.title or r.url).replace("|", "/")[:70]
        header.append(f"| {i} | {r.platform} | {title} | {'ok' if r.ok else 'failed'} |")
    body = [result_to_md(i, r, not args.no_timestamps) for i, r in enumerate(results, 1)]
    (out / "ALL_TRANSCRIPTS.md").write_text("\n".join(header) + "\n\n---\n\n" + "\n---\n\n".join(body), encoding="utf-8")
    log(f"\nDone: {ok}/{len(results)} worked. Files are in {out.resolve()}")
    log(f"Upload {out / 'ALL_TRANSCRIPTS.md'} to Claude.")
    return results


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Turn video and Reddit links into transcript files.")
    p.add_argument("links", nargs="*", help="links to process")
    p.add_argument("-f", "--file", help="text file with one link per line")
    p.add_argument("-o", "--out", default="transcripts", help="output folder (default: transcripts)")
    p.add_argument("--cookies", help="cookies.txt (Netscape format) from a spare account; optional")
    p.add_argument("--model", default="auto",
                   help="Whisper model: auto (large-v3-turbo on GPU, small on CPU), tiny, base, small, medium, large-v3-turbo")
    p.add_argument("--langs", default="en,fr,ar",
                   help="preferred caption languages for YouTube, in order (default: en,fr,ar)")
    p.add_argument("--whisper-lang", default=None,
                   help="force the spoken language for Whisper, e.g. en or fr (default: auto-detect)")
    p.add_argument("--groq-key", default=os.environ.get("GROQ_API_KEY"),
                   help="optional Groq API key (free tier) to transcribe in the cloud instead of locally; "
                        "or set the GROQ_API_KEY environment variable")
    p.add_argument("--force-whisper", action="store_true", help="skip YouTube captions and always transcribe the audio")
    p.add_argument("--no-timestamps", action="store_true", help="write the transcript as one paragraph")
    p.add_argument("--max-comments", type=int, default=40, help="Reddit comments to keep (default 40)")
    p.add_argument("--reddit-depth", type=int, default=2, help="Reddit reply depth to keep (default 2)")
    p.add_argument("--no-reddit-video", action="store_true", help="don't transcribe videos inside Reddit posts")
    p.add_argument("--no-frames", dest="frames", action="store_false",
                   help="don't download the video or save scene frames (faster, text only)")
    p.add_argument("--max-frames", type=int, default=40, help="most frames per video (default 40)")
    p.add_argument("--scene-threshold", type=float, default=0.3,
                   help="how big a picture change counts as a new scene, 0.1 (many) to 0.6 (few); default 0.3")
    p.add_argument("--min-scene-gap", type=float, default=0.8, help="seconds between two kept frames (default 0.8)")
    p.add_argument("--keep-audio", action="store_true", help="keep the downloaded audio files in <out>/audio")
    p.add_argument("--pause", type=float, default=2.0, help="seconds to wait between links (default 2)")
    return p


def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    args.langs = [l.strip() for l in args.langs.split(",") if l.strip()]
    if args.cookies and not os.path.exists(args.cookies):
        log(f"Cookies file not found: {args.cookies}")
        return 2
    results = run(args)
    return 0 if results and all(r.ok for r in results) else 1


if __name__ == "__main__":
    sys.exit(main())
