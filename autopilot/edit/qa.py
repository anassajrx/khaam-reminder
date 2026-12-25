"""Quality control: a finished video enters the publishing queue only if every check passes. The only writer of queue.json.

  python -m autopilot.edit.qa            looks at every delivered video that is not settled yet
  python -m autopilot.edit.qa --file X   checks one local video file and prints the result
"""
import argparse
import json
import os
import re
import tempfile

from autopilot.common import config as C
from autopilot.common.ctx import Ctx, Missing, clean, iso, now, parse, run_main, sh
from autopilot.post.captions import build, poll_of, problems, tags
from autopilot.post.meta import Meta


def probe(path):
    return json.loads(sh(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path]))


def video_problems(path):
    """Technical checks on the real file. -> (problems, measures)"""
    p, bad = probe(path), []
    v = next((s for s in p["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in p["streams"] if s["codec_type"] == "audio"), None)
    if not v or not a:
        return ["pas d'image ou pas de son"], {}
    num, den = map(int, v["avg_frame_rate"].split("/"))
    fps, dur = num / (den or 1), float(p["format"]["duration"])
    rate = int(p["format"]["size"]) * 8 / dur / 1e6
    rot = [d.get("rotation") for d in v.get("side_data_list", []) if d.get("rotation")] or v.get("tags", {}).get("rotate")
    tests = [
        ((v["width"], v["height"]) == (1080, 1920), f"taille {v['width']}×{v['height']} au lieu de 1080×1920"),
        (abs(fps - 30) < .05 or abs(fps - 60) < .05, f"{fps:.2f} images par seconde au lieu de 30"),
        (3 <= dur <= 90, f"durée {dur:.1f} s, il faut 3 à 90 s"),
        (rate <= 25, f"débit {rate:.1f} Mbps, maximum 25"),
        (not rot, "la vidéo contient une rotation"),
        (not any(s["codec_type"] == "data" or s.get("codec_tag_string") == "tmcd" for s in p["streams"]), "piste timecode ou données en trop"),
        (v["codec_name"] in ("h264", "hevc") and v.get("pix_fmt") == "yuv420p", f"format {v['codec_name']} {v.get('pix_fmt')}"),
        (a["codec_name"] == "aac", f"son en {a['codec_name']} au lieu de aac"),
        (abs(float(a.get("duration", dur)) - float(v.get("duration", dur))) < .5, "le son et l'image n'ont pas la même durée"),
    ]
    bad += [m for ok, m in tests if not ok]
    out = sh(["ffmpeg", "-hide_banner", "-nostats", "-nostdin", "-i", path, "-vf",
              "scale=270:-2,blackdetect=d=0.1,freezedetect=n=0.0005:d=0.5", "-af", "ebur128=peak=true", "-f", "null", "-"])
    black, frozen = re.findall(r"black_start:\s*([\d.]+)", out), re.findall(r"freeze_start:\s*([\d.]+)", out)
    lufs = float(re.findall(r"\n\s+I:\s+(-?[\d.]+|-inf|nan) LUFS", out)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+|-inf|nan) dBFS", out)[-1])
    if black:
        bad.append(f"image noire à {black[0]} s")
    if frozen:
        bad.append(f"image figée à {frozen[0]} s")
    if not -15.5 <= lufs <= -12.5:
        bad.append(f"volume {lufs} LUFS au lieu d'environ -14")
    if not peak < 0:
        bad.append(f"pic à {peak} dBFS, il doit rester sous 0")
    return bad, {"duration": round(dur, 2), "fps": round(fps, 2), "mbps": round(rate, 1), "lufs": lufs, "peak": peak}


ENGINE_CHECKS = {"layout_clean": "mise en page pas « clean »", "sheet_reviewed": "planche d'images pas vérifiée",
                 "scene_sounds": "son des changements de scène pas vérifié", "safe_zone": "zone de sécurité pas vérifiée"}


def settle(c, job_id, folder, meta):
    """Checks one delivered reel. -> True if it entered the queue"""
    done = c.state.read("done.json", None, f"jobs/{folder}")
    r = c.notion.by_id(job_id)
    if not done or not r or r["Statut"] not in (C.EDITING, C.QA):
        return None
    if done.get("job_id") != job_id or done.get("claim") != r.get("Réservé par"):
        return None  # an older delivery: the reel was given to someone else since
    c.notion.update(r["page"], {"Statut": C.QA})
    renders = c.state.dir(f"renders/{job_id}")
    names = done["files"]
    vid = c.drive.find(names["video"], renders)
    cover = c.drive.find(names["cover"], renders) if names.get("cover") else None
    cfg, queue = c.state.config(), c.state.read("queue.json", [])
    log = c.state.read("log.json", [])
    poll = [r.get(f"Poll {x}") or "" for x in "ABCD"] if r.get("Poll") else None
    item = {"id": job_id, "title": r.get("Titre") or job_id, "caption": r.get("Légende") or "", "hashtags": tags(r.get("Hashtags")), "poll": poll}
    bad, m, probe_note = [], {}, "non fait"
    if any(e["id"] == job_id and e["status"] in ("published", "publishing") for e in log):
        bad.append("ce reel est déjà publié")
    if not vid:
        bad.append("vidéo absente du Drive")
    else:
        with tempfile.TemporaryDirectory() as w:
            f = c.drive.download(vid, os.path.join(w, "v.mp4"))
            cf = c.drive.download(cover, os.path.join(w, "c.jpg")) if cover else None
            b, m = video_problems(f)
            bad += b
            bad += [msg for k, msg in ENGINE_CHECKS.items() if done.get("checks", {}).get(k) is not True]
            online = [x.get("caption") for x in meta.recent()] if meta else []
            others = [q["caption"] for q in queue if q["id"] != job_id] + [e.get("caption") for e in log if e["id"] != job_id] + online
            # captions online end with hashtags; norm() inside problems() ignores them
            bad += problems(item, cfg["fixed_hashtags"], [o for o in others if o])
            if meta and not bad:  # Meta itself must accept the file: a container is made and never published
                try:
                    meta.container(f, cf, build(item["caption"], item["hashtags"], cfg["fixed_hashtags"]), cfg["trial"], poll_of(item))
                    probe_note = "accepté par Meta"
                except Exception as e:  # noqa: BLE001
                    bad.append("Meta refuse le fichier : " + clean(e)[:200])
    report = {"ok": not bad, "problems": bad, "measures": m, "meta": probe_note, "engine": done.get("engine"), "at": iso(now()),
              "minutes": round((parse(done["finished_at"]) - parse(done["started_at"])).total_seconds() / 60) if done.get("finished_at") and done.get("started_at") else None}
    c.state.write("qa.json", report, f"jobs/{folder}")
    if bad:
        c.notion.update(r["page"], {"Statut": C.FAILED, "Erreur": " ; ".join(bad)[:1500], "Réservé par": "", "Réservé jusqu'à": ""})
        c.alert(f"qa-{job_id}-{done['claim']}", "Contrôle qualité refusé", f"{item['title']} : {' ; '.join(bad)}", "error")
        return False
    q_dir = c.state.dir("queue")
    item.update(file_id=c.drive.copy(vid, q_dir, f"{job_id}.mp4"), cover_id=c.drive.copy(cover, q_dir, f"{job_id}.jpg") if cover else None,
                duration=m["duration"], engine=done.get("engine"), added_at=iso(now()), priority=0, at=r.get("Créneau") or None)
    published = {e["id"] for e in log if e["status"] == "published"}
    c.state.write("queue.json", [q for q in queue if q["id"] != job_id and q["id"] not in published] + [item])
    c.notion.update(r["page"], {"Statut": C.QUEUED, "Vidéo": vid, "Cover": cover or "", "Erreur": "", "Réservé par": "", "Réservé jusqu'à": ""})
    c.alert(f"queued-{job_id}-{done['claim']}", "Reel prêt", f"{item['title']} est dans la file.", "ok")
    return True


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--file")
    a = a.parse_args()
    if a.file:
        bad, m = video_problems(a.file)
        print(json.dumps({"ok": not bad, "problems": bad, "measures": m}, ensure_ascii=False, indent=1))
        return 1 if bad else 0
    c = Ctx()
    try:
        meta = Meta()
    except Missing:
        meta = None
    n = {True: 0, False: 0}
    todo = {r["ID Instagram"] for r in c.notion.query(C.EDITING, C.QA)}
    for f in c.drive.children(c.state.dir("jobs")):
        if f["name"] in todo:
            r = settle(c, f["name"], f["name"], meta)
            if r is not None:
                n[r] += 1
    print(f"quality control: {n[True]} accepted, {n[False]} refused")
    return 0


if __name__ == "__main__":
    run_main("autopilot-qa", main)
