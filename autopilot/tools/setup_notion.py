"""Creates the base "Reels" in the first Notion page shared with the integration, or adds missing fields to an existing base."""
import os

from autopilot.common.ctx import Missing, run_main
from autopilot.common.notion import Notion, schema


def main():
    if not os.environ.get("NOTION_TOKEN"):
        raise Missing("NOTION_TOKEN")
    n = Notion(os.environ["NOTION_TOKEN"], os.environ.get("NOTION_REELS_DB", ""))
    dbs = [d for d in n.req("POST", "/search", {"filter": {"property": "object", "value": "database"}})["results"]
           if "".join(t["plain_text"] for t in d["title"]) == "Reels" and "ID Instagram" in d["properties"]]
    if dbs:
        db = dbs[0]
        add = {k: v for k, v in schema().items() if k not in db["properties"]}
        if add:
            n.req("PATCH", f"/databases/{db['id']}", {"properties": add})
    else:
        pages = [p for p in n.req("POST", "/search", {"filter": {"property": "object", "value": "page"}})["results"] if p["parent"]["type"] != "database_id"]
        if not pages:
            print("Share one Notion page with the integration first (step 6).")
            return 1
        db = n.req("POST", "/databases", {"parent": {"type": "page_id", "page_id": pages[0]["id"]}, "title": [{"type": "text", "text": {"content": "Reels"}}],
                                          "properties": schema()})
    # only an address: without the integration's token it opens nothing
    print(f"NOTION_REELS_DB = {db['id'].replace('-', '')}")
    return 0


if __name__ == "__main__":
    run_main("autopilot-setup-notion", main)
