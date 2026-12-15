#!/usr/bin/env bash
# Download the voice-over from the OneDrive share link in ci.json → voice.<ext>, checked with ffprobe.
set -u
D="$(cd "$(dirname "$0")" && pwd)"; L=$(jq -r .link "$D/ci.json"); mkdir -p "$D/dl"; cd "$D/dl"
ok() { ffprobe -v error -show_entries format=duration:stream=codec_name -of json "$1" > probe.json 2>/dev/null && [ "$(jq -r '.format.duration // 0' probe.json | cut -d. -f1)" -gt 30 ]; }
try() { echo "== $1"; curl -sSL -A 'Mozilla/5.0' -o f.bin -w '%{http_code} %{content_type} %{size_download}\n' "$1"; file f.bin; if ok f.bin; then echo "AUDIO OK"; return 0; fi; return 1; }
sep='?'; [[ "$L" == *\?* ]] && sep='&'
try "$L${sep}download=1" && exit 0
B=$(printf '%s' "$L" | base64 -w0 | tr '+/' '-_' | tr -d '=')
try "https://api.onedrive.com/v1.0/shares/u!$B/root/content" && exit 0
# follow the redirect, then ask the new-style link for a download
R=$(curl -sSL -A 'Mozilla/5.0' -o page.html -w '%{url_effective}' "$L"); echo "redirect: $R"
for u in "$(echo "$R" | sed 's#/redir?#/download?#')" "$R&download=1"; do try "$u" && exit 0; done
grep -oE 'https://[^"]*download[^"]*' page.html | head -5
exit 1
