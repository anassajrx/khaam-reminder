#!/usr/bin/env bash
# waits for segs.sh, then mixes → out/one-percent-myth-v1.mp4
until grep -q FINISHED out/segs.log; do pgrep -f segs.sh >/dev/null || { echo "error: render stopped"; exit 1; }; sleep 10; done
MUSIC_VOL=${MUSIC_VOL:-0.7} bash mix.sh out/silent.mp4 out/ev.json voice.wav out/one-percent-myth-v1.mp4 && echo MIXED
