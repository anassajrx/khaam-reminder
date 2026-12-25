"""What every workflow step needs: Drive, Notion, state, alerts, and logs that stay clean because this repository is public."""
import datetime as dt
import hashlib
import json
import os
import re
import subprocess
import sys
import traceback

import requests

from .drive import Drive
from .drive_state import State
from .fake import FakeDrive, FakeNotion
from .notion import Notion


class Missing(Exception):
    """A secret is not there yet: the workflow stops quietly, it is not a failure."""


class Ctx:
    def __init__(self, need=("drive", "notion")):
        fake = os.environ.get("AUTOPILOT_FAKE")
        self.fake = bool(fake)
        if fake:
            self.drive, self.notion = FakeDrive(fake), FakeNotion(fake)
        else:
            want = {"drive": ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN"], "notion": ["NOTION_TOKEN", "NOTION_REELS_DB"]}
            gone = [k for n in need for k in want[n] if not os.environ.get(k)]
            if gone:
                raise Missing(", ".join(gone))
            self.drive = Drive.from_env() if "drive" in need else None
            self.notion = Notion(os.environ["NOTION_TOKEN"], os.environ["NOTION_REELS_DB"]) if "notion" in need else None
        self.state = State(self.drive) if self.drive else None

    def alert(self, key, title, text="", level="info", url="", push=True):
        """One file per alert. The same key is written and pushed only once."""
        name = hashlib.sha256(key.encode()).hexdigest()[:20] + ".json"
        if self.drive.find(name, self.state.dir("alerts")):
            return False
        self.state.write(name, {"key": key, "title": title, "text": text, "level": level, "url": url, "at": iso(now())}, "alerts")
        if push and not self.fake:
            self.push(title, text, url)
        return True

    def clear_alert(self, key):
        fid = self.drive.find(hashlib.sha256(key.encode()).hexdigest()[:20] + ".json", self.state.dir("alerts"))
        if fid:
            self.drive.trash(fid)

    def push(self, title, text="", url=""):
        sent = 0
        key = os.environ.get("VAPID_PRIVATE_KEY")
        if key:
            from pywebpush import WebPushException, webpush
            for sub in self.state.read("push.json", []):
                try:
                    webpush(sub, json.dumps({"title": title, "body": text[:180], "url": url or "/"}), vapid_private_key=key,
                            vapid_claims={"sub": "https://github.com/anassajrx/khaam-reminder"}, ttl=86400, timeout=20)
                    sent += 1
                except (WebPushException, requests.RequestException):
                    pass  # an old phone subscription must never stop a publication
        topic = os.environ.get("NTFY_TOPIC")
        if topic and self.state.config()["ntfy"]:
            try:
                requests.post("https://ntfy.sh/", json={"topic": topic, "title": title, "message": text[:180] or title}, timeout=20)
                sent += 1
            except requests.RequestException:
                pass
        return sent


def now():
    return dt.datetime.now(dt.timezone.utc)


def iso(t):
    return t.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse(s):
    t = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    return t if t.tzinfo else t.replace(tzinfo=dt.timezone.utc)


def clean(text):
    """Takes every secret value and token-looking string out of a message."""
    text = str(text)
    for k, v in os.environ.items():
        if v and len(v) > 7 and re.search(r"TOKEN|SECRET|KEY|PASSWORD|TOPIC|_ID$|_DB$", k):
            text = text.replace(v, "***")
    text = re.sub(r"(access_token=|Bearer |OAuth )[\w.\-|%]+", r"\1***", text)
    return re.sub(r"https://[\w-]+\.trycloudflare\.com\S*", "https://***", text)


def mask(value):
    if os.environ.get("GITHUB_ACTIONS"):
        print(f"::add-mask::{value}", flush=True)


def output(**kw):
    f = os.environ.get("GITHUB_OUTPUT")
    if f:
        with open(f, "a") as h:
            h.writelines(f"{k}={v}\n" for k, v in kw.items())


def dispatch(workflow, **inputs):
    """Starts another autopilot workflow. Does nothing in fake mode or outside Actions."""
    if os.environ.get("AUTOPILOT_FAKE") or not os.environ.get("GITHUB_TOKEN"):
        return False
    r = requests.post(f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/actions/workflows/{workflow}/dispatches", timeout=30,
                      headers={"Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}", "Accept": "application/vnd.github+json"},
                      json={"ref": "video-studio", "inputs": inputs})
    return r.status_code in (200, 204)


def sh(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        raise RuntimeError(f"{cmd[0]}: {r.stderr[-400:]}")
    return r.stdout + r.stderr


def run_main(name, fn):
    """Runs one step. The public log gets the error type and line only; the details go to a private alert in Drive."""
    try:
        code = fn()
    except Missing as e:
        print(f"{name}: not configured yet, missing {e}. See autopilot/MANUAL_STEPS.md")
        sys.exit(0)
    except Exception as e:  # noqa: BLE001
        at = traceback.extract_tb(e.__traceback__)[-1]
        msg = clean(e)
        print(f"{name}: FAILED {type(e).__name__} at {os.path.basename(at.filename)}:{at.lineno} (details in the dashboard)")
        if not os.environ.get("GITHUB_ACTIONS"):
            print(msg)
        try:
            Ctx(need=("drive",)).alert(f"{name}-{type(e).__name__}-{at.lineno}-{iso(now())[:10]}", f"Erreur : {name}", msg[:800], "error")
        except Exception:  # noqa: BLE001, S110
            pass
        sys.exit(1)
    sys.exit(code or 0)
