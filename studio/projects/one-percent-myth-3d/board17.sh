#!/usr/bin/env bash
# bash board17.sh out.jpg → one storyboard image, one frame per beat (frames must be in stills/)
N=("1 Cold open: 1% stamps, 100 chests" "2 Chest Rush on the phone" "3 Chest 1, 10, 50: nothing" "4 Chest 100: grey" "5 Anass taps the board" "6 1% x 100 = 100%" "7 200%? impossible" "8 Start from losing: 99%" "9 x 0.99, 100 times" "10 Python: 0.3660" "11 1 - 0.366 = 63.4%" "12 50% is chest 69" "13 95% is chest 299" "14 1000 players: 49 left" "15 No memory: chest 101" "16 100 = average" "17 Comment LUCK")
rm -rf .sh; mkdir .sh; i=0; for f in stills/t*.jpg; do ffmpeg -nostdin -v error -y -i $f -vf "scale=360:-1,pad=360:690:0:0:white,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='${N[$i]//%/\\\\\\%}':x=6:y=652:fontsize=16:fontcolor=black" .sh/$(printf %03d $i).png; i=$((i+1)); done
ffmpeg -v error -y -framerate 1 -i .sh/%03d.png -vf "tile=6x3:padding=10:margin=10:color=white" -frames:v 1 -q:v 2 $1; rm -rf .sh
