"""The whole chain without any account: Drive and Notion on disk, Meta played by a fake."""
import datetime as dt
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from unittest import mock

from autopilot.collect import collect
from autopilot.collect.export_parser import FormatChanged, fix, parse_collection
from autopilot.common import config as C
from autopilot.common.ctx import Ctx, clean, iso
from autopilot.edit import jobs, qa
from autopilot.post import captions, post, slots
from autopilot.post.meta import MetaError
from autopilot.scripts import tts

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
UTC = dt.timezone.utc
CFG = {**C.CONFIG, "live": True, "fixed_hashtags": ["#AI", "#darija"]}


def bad(s):
    return s.encode("utf-8").decode("latin-1")


def item(code, caption):
    return {"title": "", "dict": [{"label": "URL", "value": f"https://www.instagram.com/reel/{code}/", "href": f"https://www.instagram.com/reel/{code}/"},
                                  {"label": "Caption", "value": bad(caption)}, {"label": "Title", "value": ""},
                                  {"title": "Hashtags", "dict": [{"title": "", "dict": [{"label": "Name", "value": "ai"}]}]},
                                  {"title": "Owner", "dict": [{"title": "", "dict": [{"label": "Username", "value": "someone"}]}]}]}


def export(*cols):
    return json.dumps([{"timestamp": 1, "media": [], "label_values": [{"label": "Name", "value": bad(n)}, {"title": "Media", "dict": items}]} for n, items in cols])


class FakeMeta:
    def __init__(self):
        self.published, self.pages, self.fail, self.fb_fail, self.state = [], [], None, False, "FINISHED"

    def container(self, video, cover, caption, trial, poll, **kw):
        if self.fail == "container":
            raise MetaError("container ERROR", 1)
        self.caption, self.trial, self.poll = caption, trial, poll
        return "c1"

    def publish(self, cid):
        if self.fail == "silent":
            raise MetaError("no answer")
        if self.fail == "refused":
            raise MetaError("9007: no", 9007)
        self.published.append(self.caption)
        return {"id": f"m{len(self.published)}", "caption_add_on_attachment_status": "POLL_CREATION_FAILURE" if self.fail == "poll" else "OK"}

    def get(self, path, **kw):
        return {"permalink": "https://www.instagram.com/reel/x/"}

    def recent(self, limit=50):
        return [{"id": f"m{i + 1}", "caption": c, "permalink": "p"} for i, c in enumerate(self.published)]

    def container_state(self, cid):
        return self.state

    def page_reel(self, video, text):
        if self.fb_fail:
            raise MetaError("page down", 2)
        self.pages.append(text)
        return "fb1"


class Base(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.dir)
        p = mock.patch.dict(os.environ, {"AUTOPILOT_FAKE": self.dir, "AUTOPILOT_WORK": os.path.join(self.dir, "work"), "AUTOPILOT_CLAIM_WAIT": "0"})
        p.start()
        self.addCleanup(p.stop)
        jobs.WAIT = 0
        self.c = Ctx()
        self.c.state.write("config.json", {"live": True, "fixed_hashtags": ["#AI", "#darija"]})

    def reel(self, code, status=C.VOICED, **kw):
        voice = self.c.drive.write_text(f"{code}.mp3", self.c.state.dir("inbox"), "x")
        return self.c.notion.create({"Titre": f"Reel {code}", "ID Instagram": code, "Statut": status, "Voix": voice, "Légende": f"شوف هاد الحاجة {code}", "Hashtags": "#Claude #tools", **kw},
                                    {C.S_SCRIPT: "[energetic] سطر واحد", C.S_IDEA: "Scène 1"})


class TestCollect(Base):
    def add(self, name, *cols):
        d = os.path.join(self.dir, "drive", name, "instagram-x-2026-12-24-abc", "your_instagram_activity", "saved")
        os.makedirs(d)
        open(os.path.join(d, "saved_collections.json"), "w").write(export(*cols))

    def test_new_reels_once(self):
        self.add("meta-2026-Dec-24-15-41-38", ("autres", [item("AAA", "x")]), (" AUTOPILOT ", [item("BBB", "مرحبا é"), item("CCC", "y"), item("BBB", "z")]))
        collect.main()
        got = self.c.notion.query(C.TO_ANALYSE)
        self.assertEqual({r["ID Instagram"] for r in got}, {"BBB", "CCC"})
        self.assertIn("مرحبا é", self.c.notion.sections(got[0]["page"])[C.S_SOURCE])
        collect.main()
        self.add("meta-2026-Dec-25-15-41-38", ("Autopilot", [item("BBB", "x"), item("DDD", "x")]))
        collect.main()
        self.assertEqual(sorted(r["ID Instagram"] for r in self.c.notion.query()), ["BBB", "CCC", "DDD"])

    def test_absent_collection_and_new_format(self):
        self.add("meta-2026-Dec-24-15-41-38", ("autres", [item("AAA", "x")]))
        collect.main()
        self.assertEqual(self.c.notion.query(), [])
        self.assertEqual(self.c.state.read("exports.json")["meta-2026-Dec-24-15-41-38"]["result"], "collection absente")
        with self.assertRaises(FormatChanged):
            parse_collection('{"saved": []}', "Autopilot")
        with self.assertRaises(FormatChanged):
            parse_collection('[{"label_values": [{"label": "Nom", "value": "Autopilot"}]}]', "Autopilot")

    def test_encoding(self):
        self.assertEqual(fix(bad("عربي 🤖")), "عربي 🤖")
        self.assertEqual(fix("déjà bon عربي"), "déjà bon عربي")


class TestJobs(Base):
    def at(self, h):
        return jobs.Jobs(self.c, clock=lambda: dt.datetime(2026, 12, 25, 8, tzinfo=UTC) + dt.timedelta(hours=h))

    def test_reservation_and_hand_over(self):
        self.reel("AAA")
        r, _ = self.at(0).take("A")
        self.assertEqual(r["Statut"], C.EDITING)
        self.assertEqual(self.at(.1).take("A")[1], "déjà un montage en cours")
        self.c.state.write("engines.json", {"enabled": {"B": True, "C": True}})
        self.assertIsNone(self.at(1).take("B")[0])
        self.assertTrue(self.at(1).heartbeat("AAA", "A"))
        self.assertIsNone(self.at(2.5).take("B")[0])          # the heartbeat pushed the end to 3 h
        self.assertIsNone(self.at(3.1).take("A")[0])          # abandoned by A: it goes to the next engine
        r, _ = self.at(3.2).take("B")
        self.assertTrue(r["Réservé par"].startswith("B-"))
        self.reel("BBB", **{"Moteur montage": "C"})
        self.assertIn("B travaille", self.at(3.3).take("C")[1])

    def test_disabled_engines_never_take(self):
        self.reel("AAA")
        self.assertIsNone(self.at(0).take("B")[0])
        self.assertIsNone(self.at(9).take("C")[0])

    def test_b_waits_two_hours_for_a(self):
        self.c.state.write("engines.json", {"enabled": {"B": True}})
        self.reel("AAA")
        self.assertIsNone(self.at(0).take("B")[0])
        self.assertIsNone(self.at(1.9).take("B")[0])
        self.assertIsNotNone(self.at(2.1).take("B")[0])

    def test_limit_goes_to_next_engine_at_once(self):
        self.c.state.write("engines.json", {"enabled": {"B": True}})
        self.reel("AAA")
        self.at(0).take("A")
        self.at(.1).release("AAA", "A", "limite", "18:00")
        self.assertIsNotNone(self.at(.2).take("B")[0])

    def test_lost_race(self):
        self.reel("AAA")
        j, real = self.at(0), self.c.notion.get

        def get(page):
            return {**real(page), "Réservé par": "B-other"}
        with mock.patch.object(self.c.notion, "get", get):
            self.assertIsNone(j.take("A")[0])

    def test_three_sources(self):
        self.reel("AAA")
        box = self.c.state.dir("inbox/from drive")
        for n, t in (("voice.wav", "x"), ("script.txt", "سطر"), ("notes.txt", "note")):
            self.c.drive.write_text(n, box, t)
        v = self.c.drive.write_text("voice.mp3", self.c.state.dir("jobs/web-1"), "x")
        self.c.state.write("job.json", {"source": "dashboard", "ready": True, "voice_id": v, "script": "سطر"}, "jobs/web-1")
        got = []
        for h in range(3):
            r, _ = self.at(h * 3).take("A")
            self.assertTrue(self.at(h * 3).bundle(r, "A", os.path.join(self.dir, "b", str(h))))
            got.append((r["ID Instagram"], r.get("Source")))
            self.c.notion.update(r["page"], {"Statut": C.QUEUED})
        self.assertEqual(sorted(x[0] for x in got), ["AAA", "from-drive", "web-1"])
        self.assertIsNone(self.at(10).take("A")[0])


class TestPost(Base):
    noon = dt.datetime(2026, 12, 25, 12, 5, tzinfo=UTC)  # 12:05 in Casablanca

    def queue(self, *codes, **kw):
        q = []
        for i, code in enumerate(codes):
            self.reel(code, C.QUEUED)
            f = self.c.drive.write_text(f"{code}.mp4", self.c.state.dir("queue"), "video")
            q.append({"id": code, "title": code, "caption": f"شوف {code}", "hashtags": ["#Claude", "#tools"], "poll": None, "file_id": f, "cover_id": None,
                      "added_at": f"2026-12-2{i}T00:00:00Z", "priority": 0, "at": None, **kw})
        self.c.state.write("queue.json", q)

    def go(self, meta, t=None, real=True):
        return post.Poster(self.c, meta, clock=lambda: t or self.noon).run(real)

    def test_publishes_once_per_slot(self):
        self.queue("AAA", "BBB")
        m = FakeMeta()
        self.go(m)
        self.go(m)
        self.go(m, self.noon + dt.timedelta(hours=2))
        self.assertEqual(len(m.published), 1)
        self.assertIn("#AI #darija #Claude #tools", m.published[0])
        self.assertEqual((m.trial, len(m.pages)), ("MANUAL", 1))
        self.go(m, self.noon + dt.timedelta(hours=8))
        self.go(m, self.noon + dt.timedelta(hours=24))
        self.assertEqual(len(m.published), 2)
        self.assertEqual(self.c.notion.by_id("AAA")["Statut"], C.PUBLISHED)

    def test_off_paused_dry_and_late(self):
        self.queue("AAA")
        m = FakeMeta()
        self.go(m, real=False)
        self.go(m, self.noon + dt.timedelta(hours=3))
        self.c.state.write("config.json", {**CFG, "paused": True})
        self.go(m)
        self.c.state.write("config.json", {**CFG, "live": False})
        self.go(m)
        self.assertEqual((m.published, self.c.state.read("log.json", [])), ([], []))

    def test_no_answer_is_never_posted_twice(self):
        self.queue("AAA")
        m = FakeMeta()
        m.fail = "silent"
        self.go(m)
        m.fail = None
        self.go(m)                                            # unknown: blocked
        self.assertEqual(m.published, [])
        m.state = "PUBLISHED"
        self.go(m, self.noon + dt.timedelta(hours=8))
        self.assertEqual(m.published, [])
        self.assertEqual(self.c.state.read("log.json")[0]["status"], "published")

    def test_failure_keeps_reel_and_slot(self):
        self.queue("AAA")
        m = FakeMeta()
        m.fail = "refused"
        self.assertEqual(self.go(m), 1)
        m.fail = None
        self.go(m, self.noon + dt.timedelta(minutes=20))
        self.assertEqual(len(m.published), 1)

    def test_facebook_failure_and_retry(self):
        self.queue("AAA")
        m = FakeMeta()
        m.fb_fail = True
        self.assertEqual(self.go(m), 0)
        self.assertEqual(self.c.state.read("log.json")[0]["fb"]["ok"], False)
        m.fb_fail = False
        self.assertEqual(post.Poster(self.c, m).retry_facebook("AAA"), 0)
        self.assertEqual((len(m.published), len(m.pages)), (1, 1))

    def test_poll(self):
        self.queue("AAA", poll=["Claude", "ChatGPT", "", ""])
        m = FakeMeta()
        m.fail = "poll"
        self.go(m)
        self.assertEqual(m.poll, {"option_a": "Claude", "option_b": "ChatGPT"})
        self.assertTrue(self.c.state.read("log.json")[0]["poll_failed"])

    def test_duplicate_caption_online(self):
        self.queue("AAA")
        m = FakeMeta()
        m.published = ["شوف  AAA #autre"]
        self.go(m)
        self.assertEqual(len(m.published), 1)


class TestPieces(unittest.TestCase):
    def test_plan(self):
        now = dt.datetime(2026, 12, 25, 9, tzinfo=UTC)
        q = [{"id": i, "added_at": f"2026-12-2{n}T00:00:00Z", "priority": 0} for n, i in enumerate("abcd")]
        o = {"b": {"priority": 5}, "c": {"at": "2026-12-26T12:00"}, "d": {"removed_at": "2026-12-25T00:00:00Z"}}
        p = [(x["slot"], x["id"]) for x in slots.plan(CFG, q, o, [], now, 2)]
        self.assertEqual(p[:4], [("2026-12-25T12:00", "b"), ("2026-12-25T20:00", "a"), ("2026-12-26T12:00", "c"), ("2026-12-26T20:00", None)])

    def test_missed_fixed_slot_is_not_lost(self):
        q = [{"id": "a", "added_at": "x", "priority": 0, "at": "2026-12-24T12:00"}]
        self.assertEqual(slots.pick(q, "2026-12-25T12:00")[0]["id"], "a")
        self.assertEqual(slots.pick(q, "2026-12-23T12:00"), [])

    def test_morocco_clock(self):  # UTC+1 until 20 September 2026, UTC+0 since
        for day, hour in (("2026-07-01", 11), ("2026-12-25", 12), ("2027-06-01", 12)):
            t = dict(slots.slot_times(CFG, dt.datetime.fromisoformat(day + "T00:00:00+00:00"), 1))[day + "T12:00"]
            self.assertEqual(t.hour, hour, day)

    def test_captions(self):
        ok = {"caption": "شوف Claude شنو كيدير\nكتب GUIDE فالـ comments", "hashtags": "#Claude #tools", "poll": None}
        self.assertEqual(captions.problems(ok, ["#AI"]), [])
        self.assertTrue(captions.problems({**ok, "caption": "Regarde cette vidéo avec Claude"}, ["#AI"]))
        self.assertTrue(captions.problems({**ok, "hashtags": "#one"}, ["#AI"]))
        self.assertTrue(captions.problems(ok, []))
        self.assertTrue(captions.problems({**ok, "poll": ["a", "x" * 26]}, ["#AI"]))
        self.assertTrue(captions.problems(ok, ["#AI"], [ok["caption"] + "\n\n#AI #Claude"]))

    def test_tts(self):
        self.assertEqual(tts.clean("[energetic] شوف: find-skills… \"خطيرة\" [whispers] بصح. 3.5 مليون؟"), "[energetic] شوف, find skills, خطيرة بصح, 3.5 مليون؟")

    def test_secrets_never_printed(self):
        with mock.patch.dict(os.environ, {"META_PAGE_TOKEN": "EAAB12345678"}):
            t = clean("x EAAB12345678 access_token=abc.def https://foo-bar.trycloudflare.com/k/v.mp4")
            self.assertNotRegex(t, "EAAB|abc|foo-bar")


@unittest.skipUnless(shutil.which("node") and shutil.which("ffmpeg"), "needs node and ffmpeg")
class TestDelivery(Base):
    def node(self, *a):
        r = subprocess.run(["node", *a], cwd=ROOT, capture_output=True, text=True, env={**os.environ, "GITHUB_ACTIONS": ""})
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        return r.stdout

    def video(self, extra=()):
        f = os.path.join(self.dir, "v.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=s=1080x1920:r=30:d=4", "-f", "lavfi", "-i", "sine=440:d=4", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000",
                        "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", *extra, f], check=True)
        return f

    def deliver(self, *flags):
        self.reel("AAA")
        out = self.node("autopilot/edit/next-job.mjs", "--engine", "A")
        self.assertIn("سطر واحد", out)
        self.assertNotIn("{", out.split("## Livrer")[1])
        self.node("autopilot/edit/deliver.mjs", "AAA", self.video(), *flags)
        qa.settle(self.c, "AAA", "AAA", None)
        return self.c.notion.by_id("AAA")

    def test_from_voice_to_dry_run(self):
        r = self.deliver("--layout-clean", "--sheet-reviewed", "--scene-sounds", "--safe-zone")
        self.assertEqual((r["Statut"], r.get("Erreur")), (C.QUEUED, ""))
        q = self.c.state.read("queue.json")
        self.assertEqual(q[0]["id"], "AAA")
        self.assertEqual(self.node("autopilot/edit/next-job.mjs", "--engine", "A").strip(), "rien à faire")
        self.assertEqual(post.Poster(self.c, None).run(False), 0)

    def test_video_added_by_hand(self):  # same done.json as the dashboard writes (web/app/api/action/route.ts, "video")
        self.reel("MMM", C.QA, **{"Réservé par": "M-1", "Réservé jusqu'à": "2099-01-01T00:00:00Z"})
        self.c.drive.upload(self.video(), self.c.state.dir("renders/MMM"), "M-1.mp4")
        self.c.state.write("done.json", {"job_id": "MMM", "claim": "M-1", "engine": "M", "files": {"video": "M-1.mp4"},
                                         "checks": dict.fromkeys(qa.ENGINE_CHECKS, True)}, "jobs/MMM")
        self.assertTrue(qa.settle(self.c, "MMM", "MMM", None))
        self.assertEqual(self.c.notion.by_id("MMM")["Statut"], C.QUEUED)

    def test_missing_check_is_refused(self):
        r = self.deliver("--layout-clean")
        self.assertEqual(r["Statut"], C.FAILED)
        self.assertEqual(self.c.state.read("queue.json", []), [])

    def test_bad_video(self):
        f = os.path.join(self.dir, "b.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=black:s=720x1280:r=25:d=2", "-f", "lavfi", "-i", "anullsrc=d=2", "-shortest", "-c:v", "libx264", "-c:a", "aac", f], check=True)
        text = " ".join(qa.video_problems(f)[0])
        for w in ("taille", "images par seconde", "durée", "noire", "figée", "LUFS"):
            self.assertIn(w, text)


if __name__ == "__main__":
    unittest.main()
