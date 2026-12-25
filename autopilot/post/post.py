"""Publishes the next reel: Instagram trial reel first, then the Facebook Page, in the same run.

  python -m autopilot.post.post                 dry run: says what would leave, touches nothing
  python -m autopilot.post.post --real          publishes, only if "live" is on, "paused" is off and a slot is due
  python -m autopilot.post.post --facebook ID   sends a reel that is already on Instagram to the Page again
A reel is never published twice: log.json gets a "publishing" line BEFORE Meta is asked to publish. If a run dies after that,
the next run asks Meta what happened and never guesses.
"""
import argparse
import os
import tempfile

from autopilot.common import config as C
from autopilot.common.ctx import Ctx, Missing, clean, dispatch, iso, now, run_main

from . import slots
from .captions import build, norm, poll_of, problems
from .meta import Meta, MetaError


class Poster:
    def __init__(self, ctx, meta=None, clock=now):
        self.c, self.s, self.clock = ctx, ctx.state, clock
        self.meta = meta
        self.cfg = self.s.config()
        self.log = self.s.read("log.json", [])

    def save(self):
        self.s.write("log.json", self.log)

    def fiche(self, code, props):
        """Notion only shows the result: a Notion problem must not look like a failed publication."""
        try:
            r = self.c.notion.by_id(code)
            if r:
                self.c.notion.update(r["page"], props)
        except Exception as e:  # noqa: BLE001
            self.c.alert(f"notion-{code}-{iso(now())[:13]}", "Notion pas à jour", f"{code} : {clean(e)}", "warn", push=False)

    def recover(self):
        """Settles reels left in "publishing" by a run that died. Unknown stays blocked, and ANASS is told."""
        for e in [e for e in self.log if e["status"] == "publishing"]:
            state = self.meta.container_state(e["container"])
            online = next((m for m in self.meta.recent() if norm(m.get("caption")) == e["caption_key"]), None)
            if online or state == "PUBLISHED":
                e.update(status="published", media_id=(online or {}).get("id"), permalink=(online or {}).get("permalink"))
                self.fiche(e["id"], {"Statut": C.PUBLISHED, "Media id IG": e["media_id"] or "", "Permalink": e["permalink"]})
            elif state in ("ERROR", "EXPIRED"):
                e.update(status="failed", error="publication interrompue, rien n'est parti")
            else:
                self.c.alert(f"uncertain-{e['id']}", "Publication à vérifier", f"{e['id']} : regarde dans l'app Instagram s'il est en ligne.", "error")
            self.save()

    def choose(self, slot):
        q = slots.merged(self.s.read("queue.json", []), self.s.read("overrides.json", {}), self.log)
        return slots.pick(q, slot)

    def run(self, real):
        t = self.clock()
        if real and not self.cfg["live"]:
            print("live is off: nothing is published")
            return 0
        if real and self.cfg["paused"]:
            print("publication is paused")
            return 0
        slot = slots.current_slot(self.cfg, self.log, t)
        if not real:
            nxt = slot or next((s for s, at in slots.slot_times(self.cfg, t, 2) if at > t and s not in slots.used_slots(self.log)), None)
            todo = self.choose(nxt)
            print(f"DRY RUN  slot due now: {'yes' if slot else 'no'}, reels waiting: {len(todo)}, next slot has a reel: {'yes' if todo else 'no'}")
            if todo:
                bad = problems(todo[0], self.cfg["fixed_hashtags"], self.used_captions(todo[0]["id"]))
                print(f"DRY RUN  caption check: {'ok' if not bad else str(len(bad)) + ' problem(s)'}")
            return 0
        if any(e["status"] == "publishing" for e in self.log):
            self.recover()
            slot = slots.current_slot(self.cfg, self.log, t)
        if not slot:
            print("no slot due")
            return 0
        if not slots.gap_ok(self.cfg, self.log, t):
            print("the last post is too recent")
            return 0
        tried = {e["id"] for e in self.log if e["status"] == "failed" and e.get("slot") == slot}
        todo = [q for q in self.choose(slot) if q["id"] not in tried or len(tried) < 2]
        if not todo:
            self.c.alert(f"empty-{slot}", "File vide", f"Aucun reel prêt pour le créneau {slot.replace('T', ' ')}.", "warn")
            print("queue is empty")
            return 0
        # a reel that just failed goes behind the others, so one bad file cannot block the slot
        todo.sort(key=lambda q: q["id"] in tried)
        for item in todo[:2]:
            if self.publish(item, slot):
                return 0
        return 1

    def used_captions(self, but=None):
        return [e["caption"] for e in self.log if e["status"] in ("published", "publishing") and e["id"] != but]

    def fail(self, item, slot, why):
        self.log.append({"id": item["id"], "slot": slot, "status": "failed", "at": iso(self.clock()), "error": why[:500]})
        self.save()
        self.fiche(item["id"], {"Erreur": why[:500]})
        self.c.alert(f"post-{item['id']}-{slot}", "Publication échouée", f"{item['title']} : {why}. Il reste dans la file.", "error")
        print("publication failed, the reel stays in the queue (details in the dashboard)")
        return False

    def publish(self, item, slot):
        bad = problems(item, self.cfg["fixed_hashtags"], self.used_captions())
        if not bad and norm(item["caption"]) in {norm(m.get("caption")) for m in self.meta.recent()}:
            bad = ["cette légende est déjà en ligne sur le compte"]
        if bad:
            return self.fail(item, slot, " ; ".join(bad))
        text, poll = build(item["caption"], item["hashtags"], self.cfg["fixed_hashtags"]), poll_of(item)
        with tempfile.TemporaryDirectory() as w:
            video = self.c.drive.download(item["file_id"], os.path.join(w, "v.mp4"))
            cover = self.c.drive.download(item["cover_id"], os.path.join(w, "c.jpg")) if item.get("cover_id") else None
            try:
                cid = self.meta.container(video, cover, text, item.get("trial") or self.cfg["trial"], poll)
            except (MetaError, RuntimeError) as e:
                return self.fail(item, slot, clean(e))
            e = {"id": item["id"], "title": item["title"], "slot": slot, "status": "publishing", "at": iso(self.clock()), "container": cid,
                 "caption": item["caption"], "caption_key": norm(text), "file_id": item["file_id"], "duration": item.get("duration"),
                 "trial": item.get("trial") or self.cfg["trial"], "poll": bool(poll), "fb": {"ok": None}}
            self.log.append(e)
            self.save()
            try:
                r = self.meta.publish(cid)
            except MetaError as x:
                if x.code in (None, 1, 2):  # no clear answer: it may be online, so it stays "publishing" and recover() settles it next time
                    self.c.alert(f"uncertain-{item['id']}", "Publication à vérifier", f"{item['title']} : Meta n'a pas répondu.", "error")
                    return True
                self.log.remove(e)
                return self.fail(item, slot, str(x))
            e.update(status="published", media_id=r["id"])
            self.save()  # before anything else can fail
            try:
                e["permalink"] = self.meta.get(r["id"], fields="permalink").get("permalink")
            except MetaError:
                e["permalink"] = None
            if poll and "FAIL" in str(r.get("caption_add_on_attachment_status", "")):
                e["poll_failed"] = True
                self.c.alert(f"poll-{item['id']}", "Poll non attaché", f"{item['title']} est publié, mais sans son poll.", "warn", e["permalink"] or "")
            if self.cfg["facebook"]:
                self.facebook(e, video, text)
            self.save()
        self.fiche(item["id"], {"Statut": C.PUBLISHED, "Media id IG": e["media_id"], "Permalink": e["permalink"], "Créneau": slot,
                                "Video id FB": e["fb"].get("video_id") or "", "Erreur": ""})
        self.archive(item)
        self.c.alert(f"done-{item['id']}", "Reel publié (trial)", f"{item['title']}. Cache les likes dans l'app Instagram.", "ok", e["permalink"] or "")
        dispatch("autopilot-insights.yml")
        print("published")
        return True

    def facebook(self, e, video, text):
        try:
            e["fb"] = {"ok": True, "video_id": self.meta.page_reel(video, text), "at": iso(self.clock())}
        except Exception as x:  # noqa: BLE001  Instagram is already online: this must never look like a failed post
            e["fb"] = {"ok": False, "error": clean(x)[:300]}
            self.c.alert(f"fb-{e['id']}-{iso(now())[:13]}", "Facebook a échoué", f"{e['title']} est sur Instagram. « Réessayer Facebook » dans Publiés.", "warn")

    def retry_facebook(self, code):
        e = next((e for e in self.log if e["id"] == code and e["status"] == "published"), None)
        if not e or e["fb"].get("ok"):
            print("nothing to retry")
            return 0
        with tempfile.TemporaryDirectory() as w:
            video = self.c.drive.download(e["file_id"], os.path.join(w, "v.mp4"))
            text = next((m.get("caption") for m in self.meta.recent() if m["id"] == e["media_id"]), None) or e["caption"]
            self.facebook(e, video, text)
        self.save()
        if e["fb"]["ok"]:
            self.fiche(code, {"Video id FB": e["fb"]["video_id"]})
        print("facebook:", "ok" if e["fb"]["ok"] else "failed again")
        return 0 if e["fb"]["ok"] else 1

    def archive(self, item):
        try:
            for f in (item["file_id"], item.get("cover_id")):
                if f:
                    self.c.drive.move(f, self.s.dir("published"))
        except Exception as e:  # noqa: BLE001  tidying up only
            self.c.alert(f"archive-{item['id']}", "Archivage raté", clean(e)[:200], "warn", push=False)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--real", action="store_true")
    a.add_argument("--facebook", metavar="ID")
    a = a.parse_args()
    c = Ctx()
    try:
        meta = Meta()
    except Missing:
        if a.real or a.facebook:
            raise
        meta = None  # a dry run needs no Meta account
    p = Poster(c, meta)
    return p.retry_facebook(a.facebook) if a.facebook else p.run(a.real)


if __name__ == "__main__":
    run_main("autopilot-post", main)
