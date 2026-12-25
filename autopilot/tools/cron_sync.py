"""Makes the cron-job.org jobs match the slots in config.json: each slot at minute +0 and +20, in the slots' time zone.
Morocco is on GMT all year since 20 September 2026: UTC is sent for it, so an older time zone list at cron-job.org cannot move the posts by an hour."""
import json
import os
import time

import requests

from autopilot.common.ctx import Ctx, Missing, run_main

API, PREFIX = "https://api.cron-job.org", "reel-autopilot "


def wanted(cfg, repo, token):
    out = {}
    for hm in cfg["slots"]:
        h, m = map(int, hm.split(":"))
        for extra in (0, 20):
            hh, mm = (h + (m + extra) // 60) % 24, (m + extra) % 60
            title = f"{PREFIX}{hm} +{extra}"
            out[title] = {"title": title, "enabled": True, "saveResponses": False, "requestMethod": 1,
                          "url": f"https://api.github.com/repos/{repo}/actions/workflows/autopilot-post.yml/dispatches",
                          "schedule": {"timezone": "UTC" if cfg["tz"] == "Africa/Casablanca" else cfg["tz"], "expiresAt": 0, "hours": [hh], "minutes": [mm], "mdays": [-1], "months": [-1], "wdays": [-1]},
                          "extendedData": {"headers": {"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json", "Content-Type": "application/json",
                                                       "User-Agent": "cron-job"},
                                           "body": json.dumps({"ref": "video-studio", "inputs": {"dry_run": "false"}})}}
    return out


def main():
    gone = [k for k in ("CRONJOB_API_KEY", "CRONJOB_GITHUB_TOKEN") if not os.environ.get(k)]
    if gone:
        raise Missing(", ".join(gone))
    cfg = Ctx(need=("drive",)).state.config()

    def call(method, path, body=None):
        time.sleep(13)  # their limit for new jobs is 5 a minute
        r = requests.request(method, API + path, json=body, timeout=30, headers={"Authorization": f"Bearer {os.environ['CRONJOB_API_KEY']}"})
        if not r.ok:
            raise RuntimeError(f"cron-job.org {method} -> {r.status_code}")
        return r.json() if r.text else {}
    want = wanted(cfg, os.environ["GITHUB_REPOSITORY"], os.environ["CRONJOB_GITHUB_TOKEN"])
    have = {j["title"]: j["jobId"] for j in call("GET", "/jobs")["jobs"] if j["title"].startswith(PREFIX)}
    for title, job in want.items():
        call("PATCH", f"/jobs/{have[title]}", {"job": job}) if title in have else call("PUT", "/jobs", {"job": job})
    for title, jid in have.items():  # only jobs this tool made, for slots that no longer exist
        if title not in want:
            call("DELETE", f"/jobs/{jid}")
    print(f"cron-job.org: {len(want)} jobs ready")
    return 0


if __name__ == "__main__":
    run_main("autopilot-cron-sync", main)
