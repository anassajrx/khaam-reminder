#!/usr/bin/env bash
# Everything after Whisper: split the voice-over into 10 reels, render them locally (3 at a time), mix, copy to the project files.
#   bash make-all.sh [reel numbers…]      (default 1..10)
set -e
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D"
OUT=${OUT:-/mnt/project-files/virus-series}; mkdir -p out "$OUT"
[ -f reels/01/timing.json ] && [ -z "$RESPLIT" ] || python3 -I split.py
LIST=${*:-1 2 3 4 5 6 7 8 9 10}
one() { n=$1; NN=$(printf %02d $n); slug=$(node -e "import('./series/scripts.js').then(m=>console.log(m.REELS.find(r=>r.n===$n).slug))")
  node series/render.mjs $n reels/$NN out/r$NN-silent.mp4 > out/r$NN.log 2>&1
  bash series/mix.sh out/r$NN-silent.mp4 out/r$NN-silent-events.json reels/$NN/voice.wav out/reel-$NN-$slug.mp4 $n >> out/r$NN.log 2>&1
  cp out/reel-$NN-$slug.mp4 "$OUT/"; echo "reel $NN done: $(tail -1 out/r$NN.log)"; }
export -f one; printf '%s\n' $LIST | xargs -P 3 -I{} bash -c 'one {}'
ls -la "$OUT"
