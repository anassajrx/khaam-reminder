"""Transcribes the reels "À analyser" with the existing tool studio/transcribe/tool/transcribe_links.py (used as it is).

SHARD / SHARDS split the list between machines. Both Whisper models are used. Nothing is printed or committed: the text goes to
Notion, the pictures to Drive autopilot/ideas/<code>/.
"""
import glob
import os
import re
import subprocess
import sys
import tempfile

from autopilot.common import config as C
from autopilot.common.ctx import Ctx, run_main

TOOL = os.path.join(os.path.dirname(__file__), "..", "..", "studio", "transcribe", "tool", "transcribe_links.py")
MODELS = ("medium", "large-v3-turbo")


def run_tool(url, out, model):
    """-> (markdown or "", error)"""
    r = subprocess.run([sys.executable, TOOL, url, "-o", out, "--model", model], capture_output=True, text=True, timeout=2400)
    md = [f for f in glob.glob(os.path.join(out, "*.md")) if not f.endswith("ALL_TRANSCRIPTS.md")]
    text = open(md[0], encoding="utf8").read() if md else ""
    if "## Transcript" in text or "## Scenes" in text:
        return text, ""
    return "", (re.search(r"(?im)^.*(error|failed|private|not available|login).*$", text + r.stdout) or [""])[0][:300] or "téléchargement impossible"


def part(md, title):
    m = re.search(rf"(?ms)^## {title}[^\n]*\n(.*?)(?=^## |\Z)", md)
    return m[1].strip() if m else ""


def one(c, r):
    code = r["ID Instagram"]
    with tempfile.TemporaryDirectory() as w:
        res, err = {}, ""
        for m in MODELS:
            res[m], e = run_tool(r["URL"], os.path.join(w, m), m)
            err = err or e
        good = [m for m in MODELS if res[m]]
        if not good:
            gone = re.search(r"private|not available|unavailable|removed|deleted|not exist|404", err, re.I)
            if gone:
                c.notion.update(r["page"], {"Statut": C.REJECTED, "Erreur": f"Reel privé ou supprimé : {err}"[:500]})
                return "gone"
            # a block or a network problem is not a dead reel: it stays "À analyser" and is tried again next time
            c.notion.update(r["page"], {"Erreur": f"Transcription à refaire : {err}"[:500]})
            return "again"
        text = "\n\n".join(f"[{m}]\n{part(res[m], 'Transcript') or 'pas de parole'}" for m in good)
        scenes = re.sub(r"\]\(frames/[^)]*\)", "]", part(res[good[-1]], "Scenes"))
        folder, n = c.state.dir(f"ideas/{code}"), 0
        for f in sorted(glob.glob(os.path.join(w, good[-1], "frames", "*", "*.jpg"))):
            c.drive.upload(f, folder, mime="image/jpeg")
            n += 1
        c.notion.set_section(r["page"], C.S_TRANSCRIPT, text)
        c.notion.set_section(r["page"], C.S_IMAGES, f"{n} images dans Drive, dossier autopilot/ideas/{code}\nhttps://drive.google.com/drive/folders/{folder}\n\n{scenes}")
        c.notion.update(r["page"], {"Statut": C.TRANSCRIBED, "Erreur": ""})
        return "ok"


def main():
    c = Ctx()
    i, n = int(os.environ.get("SHARD", 0)), int(os.environ.get("SHARDS", 1))
    todo = sorted((r for r in c.notion.query(C.TO_ANALYSE) if r.get("URL")), key=lambda r: r["page"])[i::n]
    got = {"ok": 0, "gone": 0, "again": 0}
    for r in todo:
        try:
            got[one(c, r)] += 1
        except Exception:  # noqa: BLE001  one bad reel must not stop the others
            got["again"] += 1
    print(f"transcribe: {got['ok']} done, {got['gone']} private or deleted, {got['again']} to try again")
    return 1 if todo and got["again"] == len(todo) else 0


if __name__ == "__main__":
    run_main("autopilot-transcribe", main)
