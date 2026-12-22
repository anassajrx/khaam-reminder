#!/usr/bin/env bash
# bash segs.sh <workers> : renders 60 fps in 18 resumable parts (out/seg/NN.mp4), then joins them
mkdir -p out/seg; D=88.31; one() { i=$1; o=out/seg/$(printf %02d $i).mp4; [ -f $o ] && exit 0; a=$((i*5)); b=$((a+5)); [ $i = 17 ] && b=99; node render.mjs --from $a --to $b --out out/seg/tmp$i.mp4 > out/seg/$i.log 2>&1 && grep -q DONE out/seg/$i.log && mv out/seg/tmp$i.mp4 $o; }; export -f one
seq 0 17 | xargs -P $1 -I{} bash -c 'one {}'; ls out/seg/[0-9][0-9].mp4 | wc -l; for f in out/seg/[0-9][0-9].mp4; do echo "file '$PWD/$f'"; done > out/seg/list.txt; ffmpeg -v error -y -f concat -safe 0 -i out/seg/list.txt -c copy out/silent.mp4 && echo FINISHED
