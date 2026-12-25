"""Meta export in Drive -> one Notion page "À analyser" per new reel of the chosen collection. Code only, no AI."""
import datetime as dt

from autopilot.common import config as C
from autopilot.common.ctx import Ctx, dispatch, iso, now, output, run_main
from autopilot.common.drive import FOLDER

from .export_parser import FormatChanged, parse_collection


def files_of(d, folder, depth=0):
    """Finds the two JSON files inside one delivery. The media folder is never opened."""
    out = {}
    for f in d.children(folder):
        if f["name"] in ("saved_collections.json", "saved_posts.json"):
            out[f["name"]] = f["id"]
        elif f["mimeType"] == FOLDER and f["name"] != "media" and depth < 5:
            out.update(files_of(d, f["id"], depth + 1))
    return out


def when(name):
    """meta-2026-Dec-24-15-41-38 -> date"""
    try:
        return dt.datetime.strptime(name[5:24].strip("-"), "%Y-%b-%d-%H-%M-%S")
    except ValueError:
        return dt.datetime.max


def main():
    c = Ctx()
    s, cfg = c.state, c.state.config()
    name, seen = cfg["collection_name"], s.read("exports.json", {})
    folders = c.drive.exports() if c.fake else c.drive.search(f"name contains 'meta-' and mimeType = '{FOLDER}' and trashed = false")
    folders = sorted((f for f in folders if f["name"].startswith("meta-2")), key=lambda f: when(f["name"]))
    known = {r["ID Instagram"] for r in c.notion.query() if r.get("ID Instagram")}
    made = 0
    for f in [f for f in folders if seen.get(f["id"], {}).get("collection") != name]:
        files, rec = files_of(c.drive, f["id"]), {"name": f["name"], "at": iso(now()), "collection": name}
        if "saved_collections.json" not in files:
            # Drive may still be receiving this delivery: look again next time, for two days
            if not c.fake and when(f["name"]) > dt.datetime.now() - dt.timedelta(days=2):
                continue
            rec["result"] = "fichier absent"
            c.alert(f"export-empty-{f['id']}", "Export Meta incomplet", f"{f['name']} ne contient pas saved_collections.json.", "warn")
        else:
            try:
                posts = c.drive.read_text(files["saved_posts.json"]) if "saved_posts.json" in files else None
                reels = parse_collection(c.drive.read_text(files["saved_collections.json"]), name, posts)
            except FormatChanged as e:
                c.alert(f"export-format-{f['id']}", "Le format de l'export Meta a changé", f"{f['name']} : {e}", "error")
                continue  # not marked as done: it is read again once the parser is fixed
            if reels is None:
                rec["result"] = "collection absente"
                if f is folders[-1]:  # one alert, for the newest export only
                    c.alert(f"no-collection-{f['id']}-{name}", f"Collection {name} absente", f"Collection {name} absente de l'export du {f['name'][5:16]}.", "warn")
            else:
                new = [r for r in reels if r["code"] not in known]
                for r in new:
                    c.notion.create({"Titre": (r["title"] or r["caption"] or r["code"]).split("\n")[0][:90], "ID Instagram": r["code"], "URL": r["url"],
                                     "Collection": name, "Date d'enregistrement": r["saved_at"], "Statut": C.TO_ANALYSE, "Source": "Drive"},
                                    {C.S_SOURCE: f"Compte : @{r['owner']}\nHashtags : {' '.join(r['hashtags'])}\n\n{r['caption']}"})
                    known.add(r["code"])
                made += len(new)
                rec.update(result="ok", reels=len(reels), new=len(new))
        seen[f["id"]] = rec
        s.write("exports.json", seen)  # after each export, so a crash never repeats finished work
    last = max((when(f["name"]) for f in folders), default=None)
    if last and last != dt.datetime.max and dt.datetime.now() - last > dt.timedelta(days=3):
        c.alert(f"export-late-{last:%Y-%m-%d}", "Export Meta pas arrivé", f"Le dernier export date du {last:%d/%m}.", "warn")
    s.write("links.json", [{"code": r["ID Instagram"], "url": r.get("URL"), "saved_at": r.get("Date d'enregistrement"), "status": r.get("Statut")}
                           for r in c.notion.query() if r.get("Collection") == name])
    output(new=made)
    dispatch("autopilot-transcribe.yml")
    print(f"collect: {len(folders)} exports known, {made} new reels")
    return 0


if __name__ == "__main__":
    run_main("autopilot-collect", main)
