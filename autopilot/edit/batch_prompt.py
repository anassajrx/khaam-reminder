"""The one editing prompt for every engine. Its text is in web/lib/batch-prompt.json, which the dashboard reads too."""
import json
import os

T = json.load(open(os.path.join(os.path.dirname(__file__), "..", "web", "lib", "batch-prompt.json"), encoding="utf8"))


def fill(t, **kw):
    for k, v in kw.items():
        t = t.replace("{" + k + "}", str(v))
    return t


def build(jobs, lessons="", engine="A", repo="{REPO}"):
    out = [fill(T["intro"], COUNT="un reel" if len(jobs) == 1 else f"{len(jobs)} reels, l'un après l'autre")]
    for j in jobs:
        out.append(fill(T["reel"], ID=j["id"], PROJECT=j["project"], VOICE=j.get("voice_path", "{VOICE}"), KEYWORD=j.get("keyword") or "celui du script",
                        NOTES=j.get("notes") or "aucune", IDEA=j.get("idea") or "à toi de proposer", SCRIPT=j["script"]))
    out.append(fill(T["lessons"], LESSONS=lessons.strip() or "Aucune pour le moment."))
    out += [fill(T["deliver"], REPO=repo, ENGINE=engine, ID=j["id"]) for j in jobs]
    return "\n\n".join(out)
