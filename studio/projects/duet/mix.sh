#!/usr/bin/env bash
# Final mix: voice up front (sped up, compressed, loud), music and SFX low; music sidechain-ducked about −12 dB under the voice → −14 LUFS MP4.
#   bash mix.sh <silent-video.mp4> <events.json> <out.mp4>      (MUSIC_VOL / SFX_VOL override config.js MIX; COPYV=1 keeps the picture as is)
set -e
cd "$(dirname "$0")"
VID=$1; EV=$2; OUT=$3
SPEED=$(node -e "import('./config.js').then(m=>console.log(m.VOICE.speed))")
MV=${MUSIC_VOL:-$(node -e "import('./config.js').then(m=>console.log(m.MIX.music))")}
SV=${SFX_VOL:-$(node -e "import('./config.js').then(m=>console.log(m.MIX.sfx))")}
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VID")
mkdir -p .sync
node audio.mjs "$EV" $D .sync/music.wav .sync/sfx.wav
ffmpeg -v error -y -i voice.mp3 -i .sync/music.wav -i .sync/sfx.wav \
  -filter_complex "[0:a]atempo=$SPEED,aresample=48000,highpass=f=70,acompressor=threshold=0.08:ratio=3.5:attack=8:release=180:makeup=2.4,apad,asplit=3[v][vk][vk2];\
[1:a]volume=$MV[m];[m][vk]sidechaincompress=threshold=0.035:ratio=3.5:attack=25:release=450:makeup=1[md];\
[2:a]volume=$SV[s];[s][vk2]sidechaincompress=threshold=0.04:ratio=2:attack=10:release=300:makeup=1[sd];[v][md][sd]amix=inputs=3:duration=first:normalize=0[a]" -map '[a]' -t $D -ar 48000 .sync/premix.wav
I=$(ffmpeg -i .sync/premix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14-($I),2))")
ffmpeg -v error -y -i "$VID" -i .sync/premix.wav \
  -filter_complex "[1:a]volume=${G}dB,alimiter=limit=0.89:level=false[a]" \
  -map 0:v -map '[a]' -t $D $( [ "$COPYV" = 1 ] && echo '-c:v copy' || echo '-c:v libx264 -preset slow -crf 19 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -r 30' ) -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ls -la "$OUT"
