"""Checks every account and permission without publishing anything. Result in state/selftest.json, shown in the dashboard."""
import os
import subprocess
import tempfile

import requests

from autopilot.common.config import FIELDS
from autopilot.common.ctx import Ctx, clean, iso, now, run_main
from autopilot.post.meta import Meta
from autopilot.post.slots import slot_times


def env(*names):
    gone = [n for n in names if not os.environ.get(n)]
    if gone:
        raise RuntimeError("secret manquant : " + ", ".join(gone))


def github(token, path):
    return requests.get("https://api.github.com/" + path, timeout=30, headers={"Authorization": f"Bearer {token}"})


def drive(c):
    c.state.write_text("selftest.txt", iso(now()))
    return "lecture et écriture"


def notion(_):
    env("NOTION_TOKEN", "NOTION_REELS_DB")
    n = Ctx(need=("notion",)).notion
    gone = [k for k in FIELDS if k not in n.req("GET", f"/databases/{n.db}")["properties"]]
    if gone:
        raise RuntimeError("champs manquants : " + ", ".join(gone))
    return "base Reels complète"


def meta_token(_):
    env("META_PAGE_TOKEN", "IG_USER_ID", "FB_PAGE_ID")
    m = Meta()
    linked = m.get(m.page, fields="instagram_business_account").get("instagram_business_account", {}).get("id")
    if linked != m.ig:
        raise RuntimeError("IG_USER_ID n'est pas le compte relié à cette Page")
    d = m.get("debug_token", input_token=m.tok)["data"]
    need = {"instagram_basic", "instagram_content_publish", "instagram_manage_insights", "pages_show_list", "pages_read_engagement", "pages_manage_posts"}
    gone = need - set(d.get("scopes", []))
    if gone:
        raise RuntimeError("permissions manquantes : " + ", ".join(sorted(gone)))
    if d.get("expires_at"):
        raise RuntimeError("ce token expire : refais l'étape 4")
    return "token permanent, permissions complètes"


def meta_probe(_):
    """A real trial container with a 4 s test picture. It is never published and Meta deletes it after 24 h."""
    env("META_PAGE_TOKEN", "IG_USER_ID", "FB_PAGE_ID")
    with tempfile.TemporaryDirectory() as w:
        f = os.path.join(w, "t.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "testsrc2=s=1080x1920:r=30:d=4", "-f", "lavfi", "-i", "sine=440:d=4", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-shortest", "-movflags", "+faststart", f], check=True)
        Meta().container(f, None, "test", "MANUAL", None)
    return "trial accepté par le tunnel, rien n'est publié"


def content_os(_):
    env("CONTENT_OS_TOKEN")
    r = github(os.environ["CONTENT_OS_TOKEN"], "repos/anassajrx/content-os")
    if not r.ok or not r.json().get("permissions", {}).get("push"):
        raise RuntimeError(f"accès en écriture refusé ({r.status_code})")
    return "lecture et écriture"


def claude(_):
    env("CLAUDE_CODE_OAUTH_TOKEN")
    from autopilot.common.claude import ask
    ask("Reply with exactly: OK", timeout=120)
    return "répond"


def cron(_):
    env("CRONJOB_API_KEY", "CRONJOB_GITHUB_TOKEN")
    r = requests.get("https://api.cron-job.org/jobs", timeout=30, headers={"Authorization": f"Bearer {os.environ['CRONJOB_API_KEY']}"})
    if not r.ok:
        raise RuntimeError(f"clé refusée ({r.status_code})")
    if not github(os.environ["CRONJOB_GITHUB_TOKEN"], "repos/anassajrx/khaam-reminder/actions/workflows").ok:
        raise RuntimeError("CRONJOB_GITHUB_TOKEN refusé")
    n = sum(j["title"].startswith("reel-autopilot ") and j["enabled"] for j in r.json()["jobs"])
    if not n:
        raise RuntimeError("aucun job : lance autopilot-cron-sync")
    c = Ctx(need=("drive",))
    ok = {int(t.timestamp()) + x for _, t in slot_times(c.state.config(), now(), 2) for x in (0, 1200)}
    if any(j.get("nextExecution") and j["nextExecution"] // 60 * 60 not in ok for j in r.json()["jobs"] if j["title"].startswith("reel-autopilot ") and j["enabled"]):
        raise RuntimeError("cron-job.org ne vise pas tes créneaux : lance autopilot-cron-sync, puis vérifie le fuseau du Maroc (GMT)")
    return f"{n} jobs actifs, à la bonne heure"


def notify(c):
    env("VAPID_PRIVATE_KEY")
    if not c.state.read("push.json", []):
        raise RuntimeError("aucun téléphone inscrit : ouvre le dashboard et autorise les notifications")
    if not c.push("Test Reel Autopilot", "Les notifications marchent."):
        raise RuntimeError("envoi refusé")
    return "notification envoyée"


def settings(c):
    if not c.state.config()["fixed_hashtags"]:
        raise RuntimeError("tape tes hashtags fixes dans Réglages")
    return "hashtags fixes réglés"


TESTS = [("Google Drive", drive), ("Notion", notion), ("Token Meta et permissions", meta_token), ("Trial Instagram (probe)", meta_probe), ("content-os", content_os),
         ("Claude", claude), ("cron-job.org", cron), ("Notifications", notify), ("Réglages", settings)]


def main():
    c, out = Ctx(need=("drive",)), []
    for name, f in TESTS:
        try:
            out.append({"name": name, "ok": True, "text": f(c)})
        except Exception as e:  # noqa: BLE001
            out.append({"name": name, "ok": False, "text": clean(e)[:300]})
        print(("OK    " if out[-1]["ok"] else "RED   ") + name)
    c.state.write("selftest.json", {"at": iso(now()), "tests": out})
    return 0 if all(x["ok"] for x in out) else 1


if __name__ == "__main__":
    run_main("autopilot-selftest", main)
