#!/usr/bin/env bash
# Final mix for «الطاجين تحت البحر»: frames + voice (sped up) + underscore ducked −12 dB under the voice + SFX → −14 LUFS MP4.
#   bash mix.sh <frames-dir> <from-s> <to-s> <out.mp4>
set -e
cd "$(dirname "$0")"
FR=$1; FROM=$2; TO=$3; OUT=$4
SPEED=$(node -e "import('./config.js').then(m=>console.log(m.VOICE.speed))")
D=$(python3 -c "print($TO-$FROM)")
mkdir -p .sync
node -e "const e=require('./$FR/events.json');require('fs').writeFileSync('.sync/ev.json',JSON.stringify(e))"
node audio.mjs .sync/ev.json $D .sync/music.wav .sync/sfx.wav
VS=$(python3 -c "print($FROM*$SPEED)")
ffmpeg -v error -y -ss $VS -i voice.mp3 -i .sync/music.wav -i .sync/sfx.wav \
  -filter_complex "[0:a]atempo=$SPEED,aresample=48000,apad,asplit=2[v][vk];\
[1:a]volume=0.55[m];[m][vk]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=350:makeup=1[md];\
[2:a]volume=0.8[s];[v][md][s]amix=inputs=3:duration=first:normalize=0[a]" -map '[a]' -t $D -ar 48000 .sync/premix.wav
I=$(ffmpeg -i .sync/premix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14-($I),2))")
ffmpeg -v error -y -framerate 30 -i $FR/f%05d.jpg -i .sync/premix.wav \
  -filter_complex "[1:a]volume=${G}dB,alimiter=limit=0.84:level=false[a]" \
  -map 0:v -map '[a]' -t $D -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ls -la "$OUT"
