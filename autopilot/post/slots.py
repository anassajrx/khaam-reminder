"""Slots and the plan: which reel leaves when. The dashboard has the same logic in web/lib/plan.ts (same test cases)."""
import datetime as dt
from zoneinfo import ZoneInfo

from autopilot.common.ctx import parse


def slot_times(cfg, start, days):
    """[(slot id, UTC time)] for the local days around `start`."""
    tz, out = ZoneInfo(cfg["tz"]), []
    day = start.astimezone(tz).date() - dt.timedelta(days=1)
    for i in range(days + 2):
        d = day + dt.timedelta(days=i)
        for hm in sorted(cfg["slots"]):
            h, m = map(int, hm.split(":"))
            out.append((f"{d}T{hm}", dt.datetime(d.year, d.month, d.day, h, m, tzinfo=tz).astimezone(dt.timezone.utc)))
    return out


def merged(queue, overrides, log):
    """The queue as ANASS sees it: his edits applied; published, uncertain and withdrawn reels out."""
    gone = {e["id"] for e in log if e["status"] in ("published", "publishing")}
    out = []
    for q in queue:
        o = overrides.get(q["id"], {})
        if q["id"] in gone or (o.get("removed_at") and o["removed_at"] >= q["added_at"]):
            continue
        out.append({**q, **{k: v for k, v in o.items() if k in ("priority", "at", "caption", "hashtags", "poll", "cover_id", "trial")}})
    return out


def pick(items, slot_id):
    """A reel fixed on this slot first, then priority, then the oldest. A reel fixed on a later slot waits; one whose slot was missed is free."""
    fixed = [q for q in items if q.get("at") == slot_id]
    free = [q for q in items if not q.get("at") or q["at"] < slot_id]
    order = sorted(fixed, key=lambda q: q["added_at"]) + sorted(free, key=lambda q: (-(q.get("priority") or 0), q["added_at"]))
    return order


def used_slots(log):
    return {e["slot"] for e in log if e["status"] in ("published", "publishing") and e.get("slot")}


def current_slot(cfg, log, now):
    """The slot to serve now: started less than catchup_hours ago and not served yet."""
    used = used_slots(log)
    due = [s for s, t in slot_times(cfg, now, 1) if t <= now < t + dt.timedelta(hours=cfg["catchup_hours"]) and s not in used]
    return due[-1] if due else None


def gap_ok(cfg, log, now):
    last = max((parse(e["at"]) for e in log if e["status"] in ("published", "publishing")), default=None)
    return last is None or now - last >= dt.timedelta(minutes=max(60, cfg["min_gap_minutes"]))


def plan(cfg, queue, overrides, log, now, days=7):
    items, used, out = merged(queue, overrides, log), used_slots(log), []
    for sid, t in slot_times(cfg, now, days):
        if sid in used or t + dt.timedelta(hours=cfg["catchup_hours"]) <= now:
            continue
        got = pick(items, sid)
        if got:
            items.remove(got[0])
        out.append({"slot": sid, "at": t, "id": got[0]["id"] if got else None})
    return out
