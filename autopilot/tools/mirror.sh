#!/usr/bin/env bash
# Copies autopilot/ and .github/workflows/autopilot-*.yml from video-studio (last pushed commit) to the branch "autopilot", which holds nothing else.
# Run it after each push:  bash autopilot/tools/mirror.sh     Plain push, never forced.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
git fetch -q origin +refs/heads/video-studio:refs/remotes/origin/video-studio +refs/heads/autopilot:refs/remotes/origin/autopilot
SRC=$(git rev-parse --short origin/video-studio); W=$(mktemp -d)
trap 'git worktree remove --force "$W" 2>/dev/null || true; rm -rf "$W"' EXIT
git worktree add -q --detach "$W" origin/autopilot
cd "$W"
git rm -rq --ignore-unmatch . >/dev/null; git clean -fdxq
git archive origin/video-studio autopilot | tar x
mapfile -t F < <(git ls-tree --name-only origin/video-studio .github/workflows/ | grep '/autopilot-.*\.yml$')
git archive origin/video-studio "${F[@]}" | tar x
git add -A
if git diff --cached --quiet; then echo "mirror: already up to date ($SRC)"; exit 0; fi
git commit -q -m "Mirror of autopilot from video-studio $SRC [skip ci]" -m "$(git log -1 --format='%(trailers)' origin/video-studio)"
git push -q origin HEAD:refs/heads/autopilot
echo "mirror: autopilot = $SRC, $(git ls-files | wc -l) files"
