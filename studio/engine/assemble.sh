#!/usr/bin/env bash
# Join segment renders (frames-a, frames-b, …) into one MP4 with voice + procedural SFX + music bed.
#   bash engine/assemble.sh <project> <voice.mp3> <music.wav|none> <out.mp4> a:0 b:14.8 c:29.6 d:44.4
# Each "x:offset" = segment tag and the time (s) it started at (the --from you passed to render.js).
# Levels: voice 1.0, sfx 0.4, music 0.22 (override with MUSIC_VOL=0.3).
set -e
P=$1; VOICE=$2; MUSIC=$3; OUT=$4; shift 4
cd "$(dirname "$0")/../projects/$P"
rm -rf frames-all; mkdir frames-all; n=0; OFF=""
for s in "$@"; do x=${s%%:*}; o=${s#*:}; OFF="$OFF\"$x\":$o,"
  for f in frames-$x/f*.jpg; do ln -s ../$f frames-all/f$(printf %05d $n).jpg; n=$((n+1)); done; done
echo "frames $n"
node -e '
const fs=require("fs");const off={'"${OFF%,}"'};let all=[];const seen=new Set();
for(const [x,o] of Object.entries(off)){for(const e of JSON.parse(fs.readFileSync(`frames-${x}/events.json`))){const t=+(e.t+o).toFixed(3);const k=e.type+t;if(!seen.has(k)){seen.add(k);all.push({t,type:e.type});}}}
fs.writeFileSync("frames-all/events.json",JSON.stringify(all.sort((a,b)=>a.t-b.t)));'
D=$(python3 -c "print($n/30)")
node ../../engine/sfx.mjs frames-all/events.json $D frames-all/sfx.wav
MV=${MUSIC_VOL:-0.22}
if [ "$MUSIC" = none ]; then
  ffmpeg -v error -y -framerate 30 -i frames-all/f%05d.jpg -i frames-all/sfx.wav -i "$VOICE" -filter_complex '[2:a]volume=1.0,apad[v];[1:a]volume=0.4[s];[v][s]amix=inputs=2:duration=first:normalize=0[a]' -map 0:v -map '[a]' -c:a aac -b:a 192k -t $D -c:v libx264 -preset slow -crf 23 -maxrate 7M -bufsize 14M -pix_fmt yuv420p -movflags +faststart "$OUT"
else
  ffmpeg -v error -y -framerate 30 -i frames-all/f%05d.jpg -i frames-all/sfx.wav -i "$VOICE" -i "$MUSIC" -filter_complex "[2:a]volume=1.0,apad[v];[1:a]volume=0.4[s];[3:a]volume=$MV[m];[v][s][m]amix=inputs=3:duration=first:normalize=0[a]" -map 0:v -map '[a]' -c:a aac -b:a 192k -t $D -c:v libx264 -preset slow -crf 23 -maxrate 7M -bufsize 14M -pix_fmt yuv420p -movflags +faststart "$OUT"
fi
ls -la "$OUT"
