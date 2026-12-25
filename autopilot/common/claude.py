"""claude -p on a runner, for text work. Its output never reaches the public log.

No tools are given: the text it reads (other people's reels) can then never make it run anything.
"""
import json
import os
import re
import subprocess

from .ctx import Missing


class ClaudeLimit(RuntimeError):
    pass


def limited(text):
    return bool(re.search(r"usage limit|limit reached|hit your .*limit|5-hour|weekly limit", text or "", re.I))


def ask(prompt, timeout=1800):
    if not os.environ.get("CLAUDE_CODE_OAUTH_TOKEN"):
        raise Missing("CLAUDE_CODE_OAUTH_TOKEN")
    env = {k: v for k, v in os.environ.items() if k in ("PATH", "HOME", "LANG", "TMPDIR", "CLAUDE_CODE_OAUTH_TOKEN")}
    r = subprocess.run(["claude", "-p", "--tools", "", "--strict-mcp-config", "--output-format", "json"], input=prompt, capture_output=True, text=True, timeout=timeout,
                       env=env, cwd="/tmp")
    try:
        j = json.loads(r.stdout)
    except ValueError:
        j = {"is_error": True, "result": r.stdout + r.stderr}
    if j.get("is_error"):
        if limited(j.get("result")):
            raise ClaudeLimit(str(j["result"])[:200])
        raise RuntimeError("claude: " + str(j.get("result"))[:200])
    return j["result"]


def ask_json(prompt, **kw):
    t = ask(prompt, **kw)
    m = re.search(r"```(?:json)?\s*(.*?)```", t, re.S)
    return json.loads(m[1] if m else t[min(i for i in (t.find("["), t.find("{")) if i >= 0):])
