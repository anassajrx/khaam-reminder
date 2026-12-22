#!/usr/bin/env bash
# bash sheet.sh out.jpg cols width  → labelled contact sheet of stills/
rm -rf .sh; mkdir .sh; i=0; for f in stills/t*.jpg; do t=$(basename $f .jpg | sed 's/^t0*//;s/^\./0./'); ffmpeg -nostdin -v error -y -i $f -vf "scale=$3:-1,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='$t':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@.6:boxborderw=4" .sh/$(printf %03d $i).png; i=$((i+1)); done
ffmpeg -v error -y -framerate 1 -i .sh/%03d.png -vf "tile=$2x$(( (i+$2-1)/$2 )):padding=4:color=white" -frames:v 1 -q:v 3 $1; rm -rf .sh
