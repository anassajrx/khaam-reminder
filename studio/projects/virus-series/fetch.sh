#!/usr/bin/env bash
# Take the voice-over that ANASS uploaded into this folder (or into voice-in/) → dl/f.bin, checked with ffprobe.
set -u
D="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$D/dl"
F=$(find "$D" "$D/voice-in" -maxdepth 1 -type f \( -iname '*.mp3' -o -iname '*.wav' -o -iname '*.m4a' -o -iname '*.aac' -o -iname '*.ogg' -o -iname '*.opus' -o -iname '*.flac' -o -iname '*.webm' -o -iname '*.mp4' \) 2>/dev/null | head -1)
[ -z "$F" ] && { echo "no audio file uploaded yet"; exit 1; }
echo "using $F"; cp "$F" "$D/dl/f.bin"
ffprobe -v error -show_entries format=duration:stream=codec_name -of json "$D/dl/f.bin" > "$D/dl/probe.json" && cat "$D/dl/probe.json"
[ "$(jq -r '.format.duration // 0' "$D/dl/probe.json" | cut -d. -f1)" -gt 30 ] || { echo "too short"; exit 1; }
