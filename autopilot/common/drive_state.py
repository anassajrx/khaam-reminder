"""Folders and JSON state of Reel Autopilot in Google Drive (folder "autopilot").

Every state file has ONE writer, so two workflows can never overwrite each other's work:
  config.json engines.json overrides.json push.json   the dashboard
  exports.json links.json                             autopilot-collect
  queue.json                                          autopilot-qa
  log.json                                            autopilot-post
  labels.json insights/*                              autopilot-insights
  lessons.md lessons_proposal.md                      autopilot-lessons
Alerts are one small file each, in alerts/.
"""
import copy
import json

from .config import CONFIG, ENGINES


class State:
    def __init__(self, drive):
        self.d, self._dirs = drive, {}

    def dir(self, path=""):
        """Folder id of autopilot/<path>, made if missing."""
        if path not in self._dirs:
            if not path:
                self._dirs[path] = self.d.folder("autopilot", self.d.root())
            else:
                up, _, name = path.rpartition("/")
                self._dirs[path] = self.d.folder(name, self.dir(up))
        return self._dirs[path]

    def read_text(self, name, default="", folder="state"):
        up, _, base = name.rpartition("/")
        fid = self.d.find(base, self.dir(f"{folder}/{up}" if up else folder))
        return self.d.read_text(fid) if fid else default

    def write_text(self, name, text, folder="state", mime="text/plain"):
        up, _, base = name.rpartition("/")
        return self.d.write_text(base, self.dir(f"{folder}/{up}" if up else folder), text, mime)

    def read(self, name, default=None, folder="state"):
        """A damaged file raises: publishing on a guessed state could post twice."""
        t = self.read_text(name, None, folder)
        return default if t is None else json.loads(t)

    def write(self, name, data, folder="state"):
        return self.write_text(name, json.dumps(data, ensure_ascii=False, indent=1), folder, "application/json")

    def config(self):
        return {**copy.deepcopy(CONFIG), **self.read("config.json", {})}

    def engines(self):
        e = {**copy.deepcopy(ENGINES), **self.read("engines.json", {})}
        e["enabled"] = {**ENGINES["enabled"], **e["enabled"]}
        return e
