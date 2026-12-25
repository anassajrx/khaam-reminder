"""One queue for the three editing engines: A = Create Shorts, B = a new Claude Code session, C = Claude in GitHub Actions.

  python -m autopilot.edit.jobs next|renew|heartbeat|release --engine A [--id X] [--out DIR]
"next" reserves one reel and writes the bundle (job.json, voice, prompt.md) in DIR. The bundle also holds one-use upload
addresses for Drive, so the engine itself never needs a secret. The public log only says whether there is work.
"""
import argparse
import datetime as dt
import json
import os
import re
import secrets
import time

from autopilot.common import config as C
from autopilot.common.ctx import Ctx, iso, now, output, parse, run_main

from .batch_prompt import build
from .inputs.readers import READERS, from_notion

WAIT = float(os.environ.get("AUTOPILOT_CLAIM_WAIT", 10))
HAND_OVER = dt.timedelta(hours=2)


def project(code):
    """A name the engine accepts (a-z, 0-9, -), always the same for one reel."""
    return "ap-" + re.sub(r"[^a-z0-9]+", "-", code.lower()).strip("-")


def live(r, t):
    return bool(r.get("Réservé par")) and bool(r.get("Réservé jusqu'à")) and parse(r["Réservé jusqu'à"]) > t


class Jobs:
    def __init__(self, c, clock=now):
        self.c, self.clock, self.eng = c, clock, c.state.engines()

    def note(self, engine, result, **kw):
        """state/engines-status/<engine>.json: last wake-up, shown in the dashboard."""
        old = self.c.state.read(f"{engine}.json", {}, "state/engines-status")
        self.c.state.write(f"{engine}.json", {**old, "at": iso(self.clock()), "result": result, **kw}, "state/engines-status")

    def intake(self):
        """Every ready reel gets a Notion page (that is where reservations live), once, whatever its source."""
        known = {r.get("ID Instagram"): r for r in self.c.notion.query()}
        for src in self.eng["source_order"]:
            if src == "Notion":
                continue
            for j in READERS[src](self.c, known):
                if j["id"] in known:
                    continue
                known[j["id"]] = self.c.notion.create(
                    {"Titre": j["title"] or j["id"], "ID Instagram": j["id"], "Statut": C.VOICED, "Source": src, "Voix": j["voice_id"], "Notes de montage": j["notes"],
                     "Mot-clé CTA": j["keyword"], "Légende": j.get("caption", ""), "Hashtags": " ".join(j.get("hashtags", [])), "Prêt depuis": iso(self.clock())},
                    {C.S_SCRIPT: j["script"], C.S_IDEA: j["idea"]})

    def delivered(self, r):
        """True if a video is already waiting for quality control under this reservation."""
        d = self.c.state.read("done.json", None, f"jobs/{r['ID Instagram']}")
        return bool(d) and d.get("claim") == r.get("Réservé par")

    def may_take(self, r, engine, t):
        want = r.get("Moteur montage") or self.eng["default"]
        passed = set((r.get("Moteurs passés") or "").split(","))
        if engine in passed:
            return False
        if want == engine:
            return bool(self.eng["enabled"].get(engine)) or r.get("Moteur montage") == engine
        if not self.eng["enabled"].get(engine):
            return False
        order = self.eng["order"]
        if want not in order or engine not in order:
            return False
        # the engines before this one had their chance: they gave up, or are off, or the reel has waited 2 h
        before = order[order.index(want):order.index(engine)] if order.index(engine) > order.index(want) else order[order.index(want):] + order[:order.index(engine)]
        waited = t - parse(r["Prêt depuis"]) if r.get("Prêt depuis") else dt.timedelta(0)
        need = sum((HAND_OVER for e in before if e not in passed and (self.eng["enabled"].get(e) or e == want)), dt.timedelta(0))
        return waited >= need

    def take(self, engine):
        """-> (reel, reason). Reserves one reel, or says why there is none."""
        self.intake()
        t = self.clock()
        reels = self.c.notion.query(C.VOICED, C.EDITING)
        busy = [r for r in reels if r["Statut"] == C.EDITING and live(r, t)]
        if any((r["Réservé par"] or "").startswith(engine + "-") for r in busy):
            return None, "déjà un montage en cours"
        other = {"B": "C", "C": "B"}.get(engine)
        if other and any((r["Réservé par"] or "").startswith(other + "-") for r in busy):
            return None, f"le moteur {other} travaille déjà"
        for r in reels:
            if live(r, t) or not r.get("ID Instagram"):
                continue
            if r["Statut"] == C.EDITING:  # abandoned: no news since the end of the reservation
                if self.delivered(r):
                    continue
                lost = (r.get("Réservé par") or "")[:1]
                passed = [x for x in (r.get("Moteurs passés") or "").split(",") if x]
                r = self.c.notion.update(r["page"], {"Statut": C.VOICED, "Réservé par": "", "Réservé jusqu'à": "", "Prêt depuis": r.get("Prêt depuis") or iso(t),
                                                     "Moteurs passés": ",".join(dict.fromkeys(passed + ([lost] if lost else [])))})
            if not r.get("Prêt depuis"):
                r = self.c.notion.update(r["page"], {"Prêt depuis": iso(t)})
            if set(self.on()) <= set((r.get("Moteurs passés") or "").split(",")):  # every engine had a turn: start again
                r = self.c.notion.update(r["page"], {"Moteurs passés": ""})
            if not self.may_take(r, engine, t):
                continue
            me = f"{engine}-{secrets.token_hex(6)}"
            self.c.notion.update(r["page"], {"Réservé par": me, "Réservé jusqu'à": self.until()})
            time.sleep(WAIT)
            r = self.c.notion.get(r["page"])
            if r.get("Réservé par") != me:
                continue  # someone else wrote after us
            return self.c.notion.update(r["page"], {"Statut": C.EDITING}), "ok"
        return None, "rien à faire"

    def on(self):
        return [e for e in self.eng["order"] if self.eng["enabled"].get(e)] or [self.eng["default"]]

    def until(self):
        return iso(self.clock() + dt.timedelta(hours=self.eng["reserve_hours"]))

    def bundle(self, r, engine, out):
        j = next(iter(from_notion(self.c, [r])), None)
        if not j:
            self.c.notion.update(r["page"], {"Statut": C.FAILED, "Erreur": "voix ou script manquant", "Réservé par": "", "Réservé jusqu'à": ""})
            self.c.alert(f"input-{r['ID Instagram']}-{iso(self.clock())[:10]}", "Montage impossible", f"{r.get('Titre')} : voix ou script manquant.", "error")
            return False
        os.makedirs(out, exist_ok=True)
        ext = os.path.splitext(self.c.drive.meta(j["voice_id"])["name"])[1].lower()
        voice = "voice" + (ext if ext in (".mp3", ".wav", ".m4a") else ".mp3")
        self.c.drive.download(j["voice_id"], os.path.join(out, voice))
        code, claim, rd = j["id"], r["Réservé par"], self.c.state.dir(f"renders/{j['id']}")
        names = {"video": f"{claim}.mp4", "cover": f"{claim}.jpg", "storyboard": f"{claim}-storyboard.jpg"}
        mime = {"video": "video/mp4", "cover": "image/jpeg", "storyboard": "image/jpeg"}
        job = {"id": code, "source": j["source"], "engine": engine, "claim": claim, "project": project(code), "title": j["title"], "script": j["script"],
               "voice": voice, "voice_id": j["voice_id"], "notes": j["notes"], "idea": j["idea"], "keyword": j["keyword"], "caption": r.get("Légende") or "",
               "hashtags": (r.get("Hashtags") or "").split(), "poll": [r.get(f"Poll {x}") for x in "ABCD"] if r.get("Poll") else None,
               "slot": r.get("Créneau") or None, "started_at": iso(self.clock()), "files": names}
        folder = self.c.state.dir(f"jobs/{code}")
        old = self.c.drive.find("done.json", folder)
        if old:
            self.c.drive.trash(old)  # a delivery from an earlier montage of the same reel
        self.c.state.write("job.json", job, f"jobs/{code}")
        ups = {k: self.c.drive.upload_url(n, rd, mime[k]) for k, n in names.items()}
        ups["done"] = self.c.drive.upload_url("done.json", folder, "application/json")
        with open(os.path.join(out, "job.json"), "w", encoding="utf8") as f:
            json.dump({**job, "uploads": ups}, f, ensure_ascii=False, indent=1)
        with open(os.path.join(out, "prompt.md"), "w", encoding="utf8") as f:
            f.write(build([job], self.c.state.read_text("lessons.md"), engine))
        return True

    def mine(self, code, engine):
        r = self.c.notion.by_id(code)
        return r if r and r["Statut"] == C.EDITING and (r.get("Réservé par") or "").startswith(engine + "-") else None

    def heartbeat(self, code, engine):
        r = self.mine(code, engine)
        if r:
            self.c.notion.update(r["page"], {"Réservé jusqu'à": self.until()})
        return bool(r)

    def release(self, code, engine, reason, reset=""):
        r = self.mine(code, engine)
        if not r:
            return False
        passed = [x for x in (r.get("Moteurs passés") or "").split(",") if x]
        self.c.notion.update(r["page"], {"Statut": C.VOICED, "Réservé par": "", "Réservé jusqu'à": "", "Erreur": f"Moteur {engine} : {reason}"[:500],
                                         "Moteurs passés": ",".join(dict.fromkeys(passed + [engine]))})
        self.note(engine, "abandonné", reason=reason[:300], reset=reset)
        self.c.alert(f"release-{code}-{r['Réservé par']}", f"Moteur {engine} arrêté", f"{r.get('Titre')} : {reason}" + (f" Reprise vers {reset}." if reset else ""), "warn")
        return True


def main():
    a = argparse.ArgumentParser()
    a.add_argument("action", choices=["next", "renew", "heartbeat", "release"])
    a.add_argument("--engine", choices=["A", "B", "C"], required=True)
    a.add_argument("--id", default="")
    a.add_argument("--reason", default="")
    a.add_argument("--reset", default="")
    a.add_argument("--out", default="work")
    a = a.parse_args()
    j = Jobs(Ctx())
    if a.action == "heartbeat":
        ok = j.heartbeat(a.id, a.engine)
    elif a.action == "release":
        ok = j.release(a.id, a.engine, a.reason or "sans raison", a.reset)
    elif a.action == "renew":
        r = j.mine(a.id, a.engine)
        ok = bool(r) and j.heartbeat(a.id, a.engine) and j.bundle(r, a.engine, a.out)
    else:
        r, why = j.take(a.engine)
        ok = bool(r) and j.bundle(r, a.engine, a.out)
        j.note(a.engine, "montage commencé" if ok else why, id=r["ID Instagram"] if ok else None)
        if not ok:
            os.makedirs(a.out, exist_ok=True)
            json.dump({"nothing": True, "why": why}, open(os.path.join(a.out, "job.json"), "w"), ensure_ascii=False)
    output(work="true" if ok else "false")
    print(f"jobs {a.action}: {'done' if ok else 'nothing'}")
    return 0


if __name__ == "__main__":
    run_main("autopilot-jobs", main)
