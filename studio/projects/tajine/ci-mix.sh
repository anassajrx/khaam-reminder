#!/usr/bin/env bash
# Same mix as mix.sh (video capped at 7 Mb/s so the MP4 stays under GitHub's 100 MB file limit), but from an already joined silent video (used by the GitHub render):
#   bash ci-mix.sh <video.mp4> <events.json> <out.mp4>
set -e
cd "$(dirname "$0")"
VID=$1; EV=$2; OUT=$3
SPEED=$(node -e "import('./config.js').then(m=>console.log(m.VOICE.speed))")
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VID")
mkdir -p .sync
node audio.mjs "$EV" $D .sync/music.wav .sync/sfx.wav
ffmpeg -v error -y -i voice.mp3 -i .sync/music.wav -i .sync/sfx.wav \
  -filter_complex "[0:a]atempo=$SPEED,aresample=48000,apad,asplit=2[v][vk];\
[1:a]volume=0.55[m];[m][vk]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=350:makeup=1[md];\
[2:a]volume=0.8[s];[v][md][s]amix=inputs=3:duration=first:normalize=0[a]" -map '[a]' -t $D -ar 48000 .sync/premix.wav
I=$(ffmpeg -i .sync/premix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14-($I),2))")
ffmpeg -v error -y -i "$VID" -i .sync/premix.wav \
  -filter_complex "[1:a]volume=${G}dB,alimiter=limit=0.84:level=false[a]" \
  -map 0:v -map '[a]' -t $D -c:v libx264 -preset slow -crf 20 -maxrate 7M -bufsize 14M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ls -la "$OUT"
