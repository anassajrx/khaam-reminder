#!/usr/bin/env bash
# Voice-over for the Claude watermark reel → voice.mp3 (checked with ffprobe).
#   1) a file uploaded into voice-in/   2) the OneDrive link with download=1 (curl -L)   3) the OneDrive shares API
set -u
D="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$D/dl"; F="$D/dl/f.bin"; rm -f "$F"
ok() { [ -s "$F" ] && ffprobe -v error -show_entries format=duration -of csv=p=0 "$F" 2>/dev/null | grep -q '^[0-9]'; }
U=$(find "$D/voice-in" -maxdepth 1 -type f ! -name '.gitkeep' 2>/dev/null | head -1)
if [ -n "$U" ]; then cp "$U" "$F"; ok && echo "uploaded file: $U"; fi
L=$(jq -r .onedrive "$D/ci.json")
if ! ok; then curl -sSL -m 120 -o "$F" -w 'download=1: %{http_code} %{content_type}\n' "${L%%\?*}?download=1" || true; fi
if ! ok; then B=$(printf %s "$L" | base64 -w0 | tr '+/' '-_' | tr -d '=')
  curl -sSL -m 120 -o "$F" -w 'shares API: %{http_code} %{content_type}\n' "https://api.onedrive.com/v1.0/shares/u!$B/root/content" || true; fi
if ! ok; then echo "VOICE DOWNLOAD FAILED"; head -c 300 "$F" 2>/dev/null; echo; exit 1; fi
ffprobe -v error -show_entries format=duration:stream=codec_name,sample_rate,channels -of json "$F" | tee "$D/dl/probe.json"
ffmpeg -v error -y -i "$F" -ac 1 -ar 44100 -c:a libmp3lame -q:a 2 "$D/voice.mp3"
