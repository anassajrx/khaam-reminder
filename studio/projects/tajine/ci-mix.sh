#!/usr/bin/env bash
# Mix: voice up front (compressed), music and SFX low and ducked under the voice. MUSIC_VOL / SFX_VOL override; COPYV=1 keeps the input picture as is.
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
  -filter_complex "[0:a]atempo=$SPEED,aresample=48000,acompressor=threshold=0.1:ratio=3:attack=10:release=200:makeup=2,apad,asplit=3[v][vk][vk2];\
[1:a]volume=${MUSIC_VOL:-0.28}[m];[m][vk]sidechaincompress=threshold=0.015:ratio=12:attack=15:release=400:makeup=1[md];\
[2:a]volume=${SFX_VOL:-0.3}[s];[s][vk2]sidechaincompress=threshold=0.015:ratio=6:attack=10:release=300:makeup=1[sd];[v][md][sd]amix=inputs=3:duration=first:normalize=0[a]" -map '[a]' -t $D -ar 48000 .sync/premix.wav
I=$(ffmpeg -i .sync/premix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14-($I),2))")
ffmpeg -v error -y -i "$VID" -i .sync/premix.wav \
  -filter_complex "[1:a]volume=${G}dB,alimiter=limit=0.84:level=false[a]" \
  -map 0:v -map '[a]' -t $D $( [ "$COPYV" = 1 ] && echo '-c:v copy' || echo '-c:v libx264 -preset slow -crf 20 -maxrate 7M -bufsize 14M -pix_fmt yuv420p' ) -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ls -la "$OUT"
