"""Numbers of every published reel, hourly. Metric by metric: one that Meta removes never hides the others."""
import datetime as dt
import statistics
from zoneinfo import ZoneInfo

from autopilot.common import config as C
from autopilot.common.ctx import Ctx, iso, now, parse, run_main
from autopilot.post.meta import Meta, MetaError

import json

METRICS = ["views", "reach", "likes", "comments", "shares", "saved", "total_interactions", "ig_reels_avg_watch_time", "ig_reels_video_view_total_time",
           "reels_skip_rate", "reposts"]


def val(m):
    return m["values"][0]["value"] if m.get("values") else m.get("total_value", {}).get("value")


def metrics(meta, media, dead):
    names = [m for m in METRICS if m not in dead]
    try:
        return {m["name"]: val(m) for m in meta.get(f"{media}/insights", metric=",".join(names))["data"]}
    except MetaError:
        out = {}
        for n in names:
            try:
                out.update({m["name"]: val(m) for m in meta.get(f"{media}/insights", metric=n)["data"]})
            except MetaError as e:
                if e.code == 100:
                    dead.add(n)
        return out


def growth(history, media, t, views):
    """% of new views in the last 24 h, or None if it is not known yet."""
    old = [h for h in history if h["media"] == media and 23 <= (t - parse(h["at"])).total_seconds() / 3600 <= 30 and h.get("views")]
    return round((views - old[-1]["views"]) / old[-1]["views"] * 100, 1) if old and views is not None else None


def thin(history, t):
    """Every hour for a week, then one line a day."""
    out, days = [], set()
    for h in reversed(history):
        k = (h["media"], h["at"][:10])
        if t - parse(h["at"]) < dt.timedelta(days=7) or k not in days:
            out.append(h)
        days.add(k)
    return out[::-1]


def main():
    c, meta, t = Ctx(), Meta(), now()
    s, cfg = c.state, c.state.config()
    log = [e for e in s.read("log.json", []) if e["status"] == "published" and e.get("media_id")]
    old = s.read("insights/latest.json", {"reels": {}})
    if old.get("at") and t - parse(old["at"]) < dt.timedelta(hours=cfg["insights_every_hours"], minutes=-10):
        print("insights: recent enough")
        return 0
    hist = [json.loads(x) for x in s.read_text("insights/history.jsonl").splitlines() if x.strip()]
    fiches = {r.get("ID Instagram"): r for r in c.notion.query(C.PUBLISHED, C.SHARED)}
    out, dead, errors = dict(old["reels"]), set(), 0
    for e in log:
        age = (t - parse(e["at"])).total_seconds() / 3600
        prev, r = out.get(e["id"], {}), fiches.get(e["id"], {})
        if age > 24 * 30 and prev.get("at") and t - parse(prev["at"]) < dt.timedelta(hours=23):
            continue
        try:
            m = metrics(meta, e["media_id"], dead)
            if not m:
                raise MetaError("no metric")
            try:
                shared = meta.get(e["media_id"], fields="is_shared_to_feed").get("is_shared_to_feed")
            except MetaError:
                shared = prev.get("is_shared_to_feed")
            poll = prev.get("poll")
            if e.get("poll") and not e.get("poll_failed"):
                try:
                    poll = meta.get(f"{e['media_id']}/poll_attachment")
                except MetaError:
                    pass
        except MetaError:
            errors += 1
            continue
        watch, dur = m.get("ig_reels_avg_watch_time"), e.get("duration")
        g = growth(hist, e["media_id"], t, m.get("views"))
        x = {"at": iso(t), "media_id": e["media_id"], "title": e["title"], "published_at": e["at"], "slot": e["slot"], "permalink": e.get("permalink"), "duration": dur, **m,
             "retention": round(watch / 1000 / dur * 100, 1) if watch and dur else None, "is_shared_to_feed": shared, "growth_24h_pct": g, "poll": poll,
             "release_ready": age >= 24 and g is not None and g < 5, "judged": age >= 48}
        fb = e.get("fb", {})
        if fb.get("ok"):
            try:
                x["facebook"] = {d["name"]: val(d) for d in meta.get(f"{fb['video_id']}/video_insights")["data"] if isinstance(val(d), (int, float))}
            except MetaError:
                x["facebook"] = prev.get("facebook")
        out[e["id"]] = x
        hist.append({"at": iso(t), "media": e["media_id"], **{k: m.get(k) for k in ("views", "reach", "likes", "shares", "saved")}})
        if r:
            new = {"Vues": m.get("views"), "Partages": m.get("shares"), "Enregistrements": m.get("saved"), "Rétention %": x["retention"]}
            if any(r.get(k) != v for k, v in new.items()):
                c.notion.update(r["page"], new)
            if r["Statut"] == C.PUBLISHED and (x["release_ready"] or age >= cfg["share_reminder_hours"]) and e.get("trial") == "MANUAL":
                why = "il ne grandit plus en trial" if x["release_ready"] else f"{int(age)} h en trial"
                c.alert(f"share-{e['id']}", "Partage ce reel à tout le monde", f"{e['title']} : {why}. Dans l'app Instagram.", "action", e.get("permalink") or "")
    judged = [x for x in out.values() if x.get("judged")]
    med = {k: statistics.median(v) for k in ("views", "shares", "saved", "retention") if (v := [x[k] for x in judged if x.get(k) is not None])}
    hours = {}
    for x in judged:
        if x.get("views") is not None:
            hours.setdefault(parse(x["published_at"]).astimezone(ZoneInfo(cfg["tz"])).strftime("%H:00"), []).append(x["views"])
    s.write("insights/latest.json", {"at": iso(t), "reels": out, "median": med, "best_hours": {h: statistics.median(v) for h, v in sorted(hours.items())}, "missing_metrics": sorted(dead)})
    s.write_text("insights/history.jsonl", "\n".join(json.dumps(h) for h in thin(hist, t)))
    s.write("labels.json", {e["media_id"]: {"id": e["id"], "title": e["title"], "hook": fiches.get(e["id"], {}).get("Hook n°")} for e in log})
    print(f"insights: {len(log)} reels, {errors} without an answer")
    return 1 if log and errors == len(log) else 0


if __name__ == "__main__":
    run_main("autopilot-insights", main)
