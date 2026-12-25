"""Reads Meta's "saved_collections.json" and returns the reels of one collection. No guessing: an unknown shape raises."""
import datetime as dt
import json
import re

CODE = re.compile(r"instagram\.com/(?:[\w.]+/)?(?:reel|reels|p|tv)/([\w-]+)")


class FormatChanged(RuntimeError):
    pass


def fix(s):
    """Meta writes UTF-8 text as if it were latin-1."""
    if not isinstance(s, str):
        return ""
    try:
        return s.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return s


def value(rows, label):
    r = next((x for x in rows if x.get("label") == label), {})
    return fix(r.get("href") or r.get("value") or "")


def section(rows, title):
    return next((x.get("dict", []) for x in rows if x.get("title") == title), [])


def reel(row):
    rows = row["dict"]
    m = CODE.search(value(rows, "URL"))
    if not m:
        return None
    owner = next((o["dict"] for o in section(rows, "Owner")), [])
    ts = row.get("timestamp") or next((x["timestamp_value"] for x in rows if x.get("timestamp_value")), None)
    return {"code": m[1], "url": f"https://www.instagram.com/reel/{m[1]}/", "caption": value(rows, "Caption"), "title": value(rows, "Title"),
            "owner": value(owner, "Username") or value(owner, "Name"),
            "hashtags": [value(h["dict"], "Name") for h in section(rows, "Hashtags")],
            "saved_at": dt.datetime.fromtimestamp(ts, dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ") if ts else None}


def parse_collection(text, name, posts_text=None):
    """-> list of reels, or None if the export has no collection with that name."""
    try:
        cols, saved = json.loads(text), {}
        if not isinstance(cols, list):
            raise TypeError("not a list")
        for p in json.loads(posts_text) if posts_text else []:  # when each post was saved
            m = CODE.search(value(p["label_values"], "URL"))
            if m and p.get("timestamp"):
                saved[m[1]] = dt.datetime.fromtimestamp(p["timestamp"], dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        if cols and not any(value(c["label_values"], "Name") for c in cols):
            raise KeyError("Name")
        for c in cols:
            if value(c["label_values"], "Name").strip().casefold() == name.strip().casefold():
                rows = [reel(x) for x in section(c["label_values"], "Media")]
                out = {}
                for r in rows:
                    if r:
                        r["saved_at"] = saved.get(r["code"]) or r["saved_at"]
                        out.setdefault(r["code"], r)
                if rows and not out:
                    raise KeyError("URL")
                return list(out.values())
        return None
    except (KeyError, TypeError, AttributeError, ValueError) as e:
        raise FormatChanged(f"{type(e).__name__}: {e}") from None
