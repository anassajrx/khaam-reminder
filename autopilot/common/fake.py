"""Drive and Notion on disk, for tests and dry runs without any account (AUTOPILOT_FAKE=<folder>)."""
import json
import os
import shutil
import uuid

from .drive import FOLDER


class FakeDrive:
    """File ids are paths relative to the fake Drive."""

    def __init__(self, base):
        self.base = os.path.join(base, "drive")
        os.makedirs(self.base, exist_ok=True)

    def p(self, fid):
        return os.path.join(self.base, fid)

    def root(self):
        return "."

    def _f(self, fid):
        p = self.p(fid)
        d = os.path.isdir(p)
        return {"id": fid, "name": os.path.basename(p), "mimeType": FOLDER if d else "application/octet-stream",
                "size": str(0 if d else os.path.getsize(p)), "parents": [os.path.dirname(fid) or "."], "createdTime": ""}

    def meta(self, fid, fields=""):
        return self._f(fid)

    def find(self, name, parent, folder=None):
        fid = os.path.normpath(os.path.join(parent, name))
        return fid if os.path.exists(self.p(fid)) else None

    def folder(self, name, parent):
        fid = os.path.normpath(os.path.join(parent, name))
        os.makedirs(self.p(fid), exist_ok=True)
        return fid

    def children(self, parent):
        return [self._f(os.path.normpath(os.path.join(parent, n))) for n in sorted(os.listdir(self.p(parent)))]

    def exports(self):
        return [f for f in self.children(".") if f["name"].startswith("meta-") and f["mimeType"] == FOLDER]

    def download(self, fid, dest, on_progress=None):
        shutil.copyfile(self.p(fid), dest)
        return dest

    def upload(self, path, parent, name=None, mime="", on_progress=None):
        fid = os.path.normpath(os.path.join(parent, name or os.path.basename(path)))
        shutil.copyfile(path, self.p(fid))
        return fid

    def write_text(self, name, parent, text, mime="", fid=None):
        fid = fid or os.path.normpath(os.path.join(parent, name))
        with open(self.p(fid), "w", encoding="utf8") as f:
            f.write(text)
        return fid

    def read_text(self, fid):
        with open(self.p(fid), encoding="utf8") as f:
            return f.read()

    def copy(self, fid, parent, name):
        return self.upload(self.p(fid), parent, name)

    def move(self, fid, parent):
        shutil.copyfile(self.p(fid), self.p(os.path.join(parent, os.path.basename(fid))))  # in Drive a moved file keeps its id, so the old path stays

    def trash(self, fid):
        p = self.p(fid)
        shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)

    def upload_url(self, name, parent, mime=""):
        return "file://" + os.path.abspath(self.p(os.path.join(parent, name)))


class FakeNotion:
    def __init__(self, base):
        self.f = os.path.join(base, "notion.json")

    def _load(self):
        return json.load(open(self.f, encoding="utf8")) if os.path.exists(self.f) else {}

    def _save(self, d):
        json.dump(d, open(self.f, "w", encoding="utf8"), ensure_ascii=False, indent=1)

    def query(self, *statuses):
        return [{"page": k, **v["props"]} for k, v in self._load().items() if not statuses or v["props"].get("Statut") in statuses]

    def get(self, page):
        return {"page": page, **self._load()[page]["props"]}

    def by_id(self, code):
        return next((r for r in self.query() if r.get("ID Instagram") == code), None)

    def create(self, props, sections=None):
        d, k = self._load(), uuid.uuid4().hex
        d[k] = {"props": dict(props), "sections": dict(sections or {})}
        self._save(d)
        return self.get(k)

    def update(self, page, props):
        d = self._load()
        d[page]["props"].update(props)
        self._save(d)
        return self.get(page)

    def sections(self, page):
        return self._load()[page]["sections"]

    def set_section(self, page, name, text, fresh=False):
        d = self._load()
        d[page]["sections"][name] = text
        self._save(d)
