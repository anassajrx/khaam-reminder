"""Three places where a reel can be ready to edit. Each reader gives the same dict; jobs.py does not care where it came from.

id, source, script, voice_id, voice_name, notes, idea, keyword, title, page (if it already has a Notion page)
"""
import re

from autopilot.common import config as C
from autopilot.common.drive import FOLDER

AUDIO = (".mp3", ".wav", ".m4a")


def file_id(v):
    """Drive id from an id or a link."""
    m = re.search(r"/d/([\w-]{20,})|[?&]id=([\w-]{20,})", v or "")
    return (m[1] or m[2]) if m else (v or "").strip()


def from_notion(c, only=None):
    for r in only or c.notion.query(C.VOICED):
        s = c.notion.sections(r["page"])
        script, voice = s.get(C.S_SCRIPT, "").strip(), file_id(r.get("Voix"))
        if r.get("ID Instagram") and script and voice:
            yield {"id": r["ID Instagram"], "source": r.get("Source") or "Notion", "script": script, "voice_id": voice, "notes": r.get("Notes de montage") or "",
                   "idea": s.get(C.S_IDEA, ""), "keyword": r.get("Mot-clé CTA") or "", "title": r.get("Titre") or "", "page": r["page"]}


def from_drive(c, skip=()):
    """autopilot/inbox/<id>/ with voice.mp3|wav|m4a, script.txt and maybe notes.txt"""
    for f in c.drive.children(c.state.dir("inbox")):
        if f["mimeType"] != FOLDER or re.sub(r"[^\w-]", "-", f["name"]) in skip:
            continue
        files = {x["name"].lower(): x for x in c.drive.children(f["id"])}
        voice = next((x for n, x in files.items() if n.endswith(AUDIO)), None)
        if voice and "script.txt" in files:
            yield {"id": re.sub(r"[^\w-]", "-", f["name"]), "source": "Drive", "script": c.drive.read_text(files["script.txt"]["id"]).strip(), "voice_id": voice["id"],
                   "notes": c.drive.read_text(files["notes.txt"]["id"]).strip() if "notes.txt" in files else "", "idea": "", "keyword": "", "title": f["name"]}


def from_dashboard(c, skip=()):
    """autopilot/jobs/<id>/job.json written by the dashboard for a reel that has no source reel."""
    for f in c.drive.children(c.state.dir("jobs")):
        j = c.state.read("job.json", None, f"jobs/{f['name']}") if f["mimeType"] == FOLDER and f["name"] not in skip else None
        if j and j.get("source") == "dashboard" and j.get("ready") and j.get("voice_id") and j.get("script"):
            yield {"notes": "", "idea": "", "keyword": "", "title": f["name"], **j, "id": f["name"]}


READERS = {"Notion": from_notion, "Drive": from_drive, "dashboard": from_dashboard}
