#!/usr/bin/env bash
# Real sound effects from the SFX Kit (wyzowl/sfx-kit, CC0 1.0: free for any use, no credit needed) → assets/sfx/<event>.wav
# Each film event type is mapped to one kit sound; audio.mjs places it so its sync point lands on the event.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; KIT=${SFX_KIT:-/home/user/wyzowl/sfx-kit}
[ -d "$KIT/sounds" ] || GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/wyzowl/sfx-kit "$KIT"
mkdir -p "$HERE/assets/sfx"
#   event     kit sound                    sync(s)  gain
MAP="whoosh   whoosh-medium-soft           0.229    0.42
pop       pop-small-in                 0.010    0.6
boom      boom-hit-medium              0.038    0.6
rise      riser-1s-soft                0.000    0.45
sparkle   shimmer-short-soft           0.012    0.5
count     data-countup-short           0.000    0.5
thud      impact-medium-soft           0.013    0.8
ding      notification-success-chime   0.000    0.45
type      keyboard-typing-steady-short 0.000    0.9
tick      data-tick                    0.000    0.35
button    click-button-firm            0.000    0.9
click     click-button-firm            0.000    0.8
tap       foley-wood-touch             0.000    1.0"
rm -f "$HERE"/assets/sfx/*.wav; echo "{" > "$HERE/assets/sfx/map.json"; first=1
while read -r ev id sync gain; do f=$(find "$KIT/sounds" -name "$id.wav" | head -1); [ -n "$f" ] || { echo "missing $id"; exit 1; }
  ffmpeg -nostdin -v error -y -i "$f" -ac 1 -ar 48000 -c:a pcm_s16le "$HERE/assets/sfx/$ev.wav"
  [ $first = 1 ] || echo "," >> "$HERE/assets/sfx/map.json"; first=0; printf '"%s": {"sync": %s, "gain": %s, "src": "%s"}' "$ev" "$sync" "$gain" "$id" >> "$HERE/assets/sfx/map.json"
done <<< "$MAP"
echo "}" >> "$HERE/assets/sfx/map.json"; echo "sfx: $(ls "$HERE/assets/sfx" | wc -l) files"
