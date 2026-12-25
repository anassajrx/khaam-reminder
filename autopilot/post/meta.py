"""Meta Graph API: Instagram trial reels and Page reels, with one Page token that does not expire (Facebook Login path)."""
import json
import os
import time

import requests

from autopilot.common.ctx import Missing, clean

from .tunnel import Tunnel, TunnelError

TUNNEL_CODES = ("2207077", "2207076", "2207052", "2207003", " 530", "failed to fetch", "could not be fetched", "download")


class MetaError(RuntimeError):
    def __init__(self, msg, code=None, sub=None):
        super().__init__(clean(msg))
        self.code, self.sub = code, sub


class Meta:
    def __init__(self):
        gone = [k for k in ("META_PAGE_TOKEN", "IG_USER_ID", "FB_PAGE_ID") if not os.environ.get(k)]
        if gone:
            raise Missing(", ".join(gone))
        self.tok, self.ig, self.page = (os.environ[k] for k in ("META_PAGE_TOKEN", "IG_USER_ID", "FB_PAGE_ID"))
        # without a version Meta uses the one that was newest when the app was made; META_GRAPH_VERSION (like v25.0) overrides it
        v = os.environ.get("META_GRAPH_VERSION", "").strip("/")
        self.base = "https://graph.facebook.com" + (f"/{v}" if v else "")

    def call(self, method, path, tries=1, **params):
        for k in range(tries):
            try:
                r = requests.request(method, f"{self.base}/{path}", headers={"Authorization": f"Bearer {self.tok}"}, timeout=90,
                                     **({"params": params} if method == "GET" else {"data": params}))
                j = r.json()
            except (requests.RequestException, ValueError) as e:
                if k == tries - 1:
                    raise MetaError(f"no answer from Meta ({type(e).__name__})") from None
                time.sleep(3 * (k + 1))
                continue
            if r.ok and "error" not in j:
                return j
            e = j.get("error", {})
            if e.get("is_transient") and k < tries - 1:
                time.sleep(5 * (k + 1))
                continue
            raise MetaError(f"{e.get('code')}/{e.get('error_subcode')}: {e.get('error_user_msg') or e.get('message')}", e.get("code"), e.get("error_subcode"))

    def get(self, path, **params):
        return self.call("GET", path, 3, **params)

    # ---------- Instagram ----------
    def container(self, video, cover, caption, trial="MANUAL", poll=None, tries=6, log=print):
        """Uploads through a tunnel and waits until Meta has accepted the file. Nothing is public yet. -> container id"""
        last = None
        for n in range(1, tries + 1):
            try:
                with Tunnel({"video": video, "cover": cover}) as url:
                    p = {"media_type": "REELS", "caption": caption, "video_url": url["video"],
                         "trial_params": json.dumps({"graduation_strategy": trial})}
                    if cover:
                        p["cover_url"] = url["cover"]
                    if poll:
                        p["poll_attachment"] = json.dumps(poll, ensure_ascii=False)
                    cid = self.call("POST", f"{self.ig}/media", **p)["id"]
                    for _ in range(90):
                        s = self.get(cid, fields="status_code,status")
                        if s["status_code"] == "FINISHED":
                            return cid
                        if s["status_code"] in ("ERROR", "EXPIRED"):
                            raise MetaError(f"container {s['status_code']}: {s.get('status', '')}")
                        time.sleep(10)
                    raise MetaError("container still in progress after 15 minutes")
            except (TunnelError, MetaError) as e:
                last = e
                text = str(e).lower()
                if isinstance(e, MetaError) and not any(c in text for c in TUNNEL_CODES):
                    raise
                log(f"try {n}/{tries}: tunnel problem, new tunnel")
                time.sleep(5)
        raise last

    def publish(self, cid):
        return self.call("POST", f"{self.ig}/media_publish", creation_id=cid)

    def container_state(self, cid):
        return self.get(cid, fields="status_code").get("status_code")

    def recent(self, limit=50):
        return self.get(f"{self.ig}/media", fields="id,caption,permalink,timestamp", limit=limit).get("data", [])

    # ---------- Facebook Page ----------
    def page_reel(self, video, description):
        s = self.call("POST", f"{self.page}/video_reels", upload_phase="start")
        vid = s["video_id"]
        with open(video, "rb") as f:
            r = requests.post(s.get("upload_url") or f"https://rupload.facebook.com/video-upload/{vid}", data=f, timeout=900, headers={
                "Authorization": f"OAuth {self.tok}", "Content-Type": "application/octet-stream", "offset": "0", "file_size": str(os.path.getsize(video))})
        if not r.ok:
            raise MetaError(f"Page upload {r.status_code}: {r.text[:200]}")
        self.call("POST", f"{self.page}/video_reels", video_id=vid, upload_phase="finish", video_state="PUBLISHED", description=description)
        return vid

    def page_reel_status(self, vid):
        return self.get(vid, fields="status").get("status", {})
