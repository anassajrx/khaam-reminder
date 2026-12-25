"""The Notion base "Reels". A reel is a flat dict: {"page": id, "Titre": ..., "Statut": ..., ...}; its page body is a dict of sections."""
import re
import time

import requests

from .config import FIELDS, OPTIONS

API = "https://api.notion.com/v1"


def chunks(text, n=1900):
    return [text[i:i + n] for i in range(0, len(text), n)] or [""]


def rich(text):
    return [{"type": "text", "text": {"content": c}} for c in chunks(text) if c][:100]


def to_prop(name, v):
    t = FIELDS[name]
    if t in ("title", "rich_text"):
        return {t: rich(str(v or ""))}
    if t == "select":
        return {t: {"name": v} if v else None}
    if t == "date":
        return {t: {"start": v} if v else None}
    if t == "checkbox":
        return {t: bool(v)}
    return {t: v if v not in ("", None) else None}


def from_prop(p):
    t = p["type"]
    v = p[t]
    if t in ("title", "rich_text"):
        return "".join(x["plain_text"] for x in v)
    if t == "select":
        return v["name"] if v else ""
    if t == "date":
        return v["start"] if v else ""
    return v


class Notion:
    def __init__(self, token, db):
        self.token, self.db = token, db

    def req(self, method, path, body=None):
        for k in range(6):
            try:
                r = requests.request(method, API + path, json=body, timeout=60, headers={
                    "Authorization": f"Bearer {self.token}", "Notion-Version": "2022-06-28"})
            except requests.RequestException:
                # a create that timed out may have worked: never send it twice
                if k == 5 or (method == "POST" and not path.endswith("/query")):
                    raise RuntimeError("Notion: no answer") from None
                time.sleep(2 ** k)
                continue
            if r.status_code < 300:
                return r.json()
            if (r.status_code == 429 or (r.status_code >= 500 and method != "POST")) and k < 5:
                time.sleep(float(r.headers.get("Retry-After", 2 ** k)))
                continue
            raise RuntimeError(f"Notion {method} {path.split('/')[1]} -> {r.status_code} {r.json().get('code', '') if 'json' in r.headers.get('content-type', '') else ''}")

    # ---------- reels ----------
    def flat(self, page):
        out = {"page": page["id"], "edited": page.get("last_edited_time", "")}
        out.update({k: from_prop(v) for k, v in page["properties"].items() if k in FIELDS})
        return out

    def query(self, *statuses):
        body = {"page_size": 100, "sorts": [{"timestamp": "created_time", "direction": "ascending"}]}
        if statuses:
            body["filter"] = {"or": [{"property": "Statut", "select": {"equals": s}} for s in statuses]}
        out = []
        while True:
            r = self.req("POST", f"/databases/{self.db}/query", body)
            out += [self.flat(p) for p in r["results"]]
            if not r.get("has_more"):
                return out
            body["start_cursor"] = r["next_cursor"]

    def get(self, page):
        return self.flat(self.req("GET", f"/pages/{page}"))

    def by_id(self, code):
        return next((r for r in self.query() if r.get("ID Instagram") == code), None)

    def create(self, props, sections=None):
        page = self.req("POST", "/pages", {"parent": {"database_id": self.db}, "properties": {k: to_prop(k, v) for k, v in props.items()}})
        for name, text in (sections or {}).items():
            self.set_section(page["id"], name, text, fresh=True)
        return self.flat(page)

    def update(self, page, props):
        return self.flat(self.req("PATCH", f"/pages/{page}", {"properties": {k: to_prop(k, v) for k, v in props.items()}}))

    # ---------- page body ----------
    def blocks(self, page):
        out, cur = [], ""
        while True:
            r = self.req("GET", f"/blocks/{page}/children?page_size=100" + (f"&start_cursor={cur}" if cur else ""))
            out += r["results"]
            if not r.get("has_more"):
                return out
            cur = r["next_cursor"]

    def sections(self, page):
        return split_sections(self.blocks(page))

    def set_section(self, page, name, text, fresh=False):
        """Replace the text under one heading (added at the end if the heading is missing)."""
        after = None
        if not fresh:
            inside = False
            for b in self.blocks(page):
                if b["type"].startswith("heading_"):
                    if inside:
                        break
                    if block_text(b).strip().lower() == name.lower():
                        inside, after = True, b["id"]
                elif inside:
                    self.req("DELETE", f"/blocks/{b['id']}")
        new = [{"type": "paragraph", "paragraph": {"rich_text": rich(p)}} for p in paragraphs(text)]
        if not after:
            new.insert(0, {"type": "heading_2", "heading_2": {"rich_text": rich(name)}})
        for i in range(0, len(new), 90):
            r = self.req("PATCH", f"/blocks/{page}/children", {"children": new[i:i + 90], **({"after": after} if after else {})})
            if after:
                after = r["results"][len(new[i:i + 90]) - 1]["id"]


def paragraphs(text):
    """One Notion paragraph per blank-line group, so line breaks inside a group stay as they are."""
    return [p for p in re.split(r"\n\s*\n", text.strip()) if p.strip()]


def block_text(b):
    return "".join(x["plain_text"] for x in b.get(b["type"], {}).get("rich_text", []))


def split_sections(blocks):
    out, cur = {}, None
    for b in blocks:
        t = block_text(b)
        if b["type"].startswith("heading_"):
            cur = t.strip()
            out.setdefault(cur, [])
        elif cur is not None and t:
            out[cur].append(("- " if b["type"].endswith("list_item") else "") + t)
    return {k: "\n\n".join(v) for k, v in out.items()}


def schema():
    kind = {"title": {"title": {}}, "rich_text": {"rich_text": {}}, "url": {"url": {}}, "date": {"date": {}}, "checkbox": {"checkbox": {}},
            "number": {"number": {}}}
    return {k: {"select": {"options": [{"name": o} for o in OPTIONS[k]]}} if t == "select" else kind[t] for k, t in FIELDS.items()}
