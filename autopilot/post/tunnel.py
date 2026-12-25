"""Gives Meta a public address for one file for a few minutes: a small web server on the runner + a Cloudflare quick tunnel."""
import http.server
import os
import re
import secrets
import shutil
import subprocess
import threading
import time
import urllib.request

import requests

from autopilot.common.ctx import mask

BIN = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64"


class TunnelError(RuntimeError):
    pass


def handler(files):
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def serve(self, body):
            path = files.get(self.path.split("?")[0])
            if not path:
                self.send_error(404)
                return
            size = os.path.getsize(path)
            a, b, m = 0, size - 1, re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
            if m and (m[1] or m[2]):
                a = int(m[1]) if m[1] else max(0, size - int(m[2]))
                b = min(int(m[2]), size - 1) if m[1] and m[2] else size - 1
                if a > b:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                self.send_response(206)
                self.send_header("Content-Range", f"bytes {a}-{b}/{size}")
            else:
                self.send_response(200)
            self.send_header("Content-Type", "image/jpeg" if path.endswith((".jpg", ".jpeg")) else "video/mp4")
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(b - a + 1))
            self.end_headers()
            if body:
                with open(path, "rb") as f:
                    f.seek(a)
                    left = b - a + 1
                    while left:
                        d = f.read(min(1 << 20, left))
                        if not d:
                            break
                        self.wfile.write(d)
                        left -= len(d)

        def do_GET(self):
            self.serve(True)

        def do_HEAD(self):
            self.serve(False)
    return H


class Tunnel:
    """with Tunnel({"video": path, "cover": path}) as urls: urls["video"]"""

    def __init__(self, files):
        self.files, self.proc, self.srv = {k: v for k, v in files.items() if v}, None, None

    def __enter__(self):
        key = secrets.token_urlsafe(32)
        mask(key)
        paths = {k: f"/{key}/{k}{os.path.splitext(v)[1]}" for k, v in self.files.items()}
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler({paths[k]: self.files[k] for k in paths}))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        try:
            base = self.open(self.srv.server_address[1])
            mask(base)
            urls = {k: base + p for k, p in paths.items()}
            time.sleep(10)
            for _ in range(20):
                try:
                    if all(requests.head(u, timeout=15).status_code == 200 for u in urls.values()):
                        return urls
                except requests.RequestException:
                    pass
                time.sleep(3)
            raise TunnelError("tunnel never answered")
        except BaseException:
            self.__exit__()
            raise

    def open(self, port):
        exe = shutil.which("cloudflared") or "/tmp/cloudflared"
        if not os.path.exists(exe):
            urllib.request.urlretrieve(BIN, exe + ".part")
            os.chmod(exe + ".part", 0o755)
            os.replace(exe + ".part", exe)
        self.proc = subprocess.Popen([exe, "tunnel", "--no-autoupdate", "--url", f"http://127.0.0.1:{port}"],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        found, ready = [], threading.Event()

        def read():  # keeps draining the pipe, or cloudflared would block
            for line in self.proc.stderr:
                m = re.search(r"https://(?!api\.)[\w-]+\.trycloudflare\.com", line)
                if m and not found:
                    found.append(m[0])
                    ready.set()
            ready.set()
        threading.Thread(target=read, daemon=True).start()
        ready.wait(45)
        if not found:
            raise TunnelError("no tunnel address")
        return found[0]

    def __exit__(self, *a):
        if self.proc:
            self.proc.terminate()
        if self.srv:
            self.srv.shutdown()
            self.srv.server_close()
