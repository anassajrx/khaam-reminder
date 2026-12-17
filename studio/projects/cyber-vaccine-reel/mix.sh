#!/usr/bin/env bash
# Final mix for one reel: voice on top (compressed), calm music and SFX ducked under the voice, loudness −14 LUFS, AAC 192k.
#   bash mix.sh <silent.mp4> <events.json> <voice.wav> <out.mp4> [seed]     (MUSIC_VOL / SFX_VOL override the defaults)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
VID=$1; EV=$2; VOICE=$3; OUT=$4; SEED=${5:-11}
MV=${MUSIC_VOL:-0.55}; SV=${SFX_VOL:-0.9}
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VID")
W=$(mktemp -d)
node "$HERE/audio.mjs" "$EV" $D $W/music.wav $W/sfx.wav $SEED
ffmpeg -v error -y -i "$VOICE" -i $W/music.wav -i $W/sfx.wav \
  -filter_complex "[0:a]aresample=48000,highpass=f=70,acompressor=threshold=0.08:ratio=3.5:attack=8:release=180:makeup=2.4,apad,asplit=3[v][vk][vk2];\
[1:a]volume=$MV[m];[m][vk]sidechaincompress=threshold=0.035:ratio=3.5:attack=25:release=450:makeup=1[md];\
[2:a]volume=$SV[s];[s][vk2]sidechaincompress=threshold=0.04:ratio=2:attack=10:release=300:makeup=1[sd];[v][md][sd]amix=inputs=3:duration=first:normalize=0[a]" -map '[a]' -t $D -ar 48000 $W/premix.wav
I=$(ffmpeg -i $W/premix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14-($I),2))")
ffmpeg -v error -y -i "$VID" -i $W/premix.wav -filter_complex "[1:a]volume=${G}dB,alimiter=limit=0.89:level=false[a]" \
  -map 0:v -map '[a]' -t $D -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
rm -rf $W
echo "$OUT $(ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1)"
