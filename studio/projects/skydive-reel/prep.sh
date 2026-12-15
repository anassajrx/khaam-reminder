#!/usr/bin/env bash
# Cut the creator / gameplay moments into 30 fps JPG frames for the renderer: clips/<name>/f0001.jpg …  (clips/ is gitignored)
#   bash prep.sh            (sources: studio/clips/out/*, windows downloaded by the clip-cut workflow)
set -e; cd "$(dirname "$0")"; S=../../clips/out
cut() { rm -rf clips/$1; mkdir -p clips/$1; ffmpeg -nostdin -v error -ss $3 -t $4 -i $S/$2 -vf "fps=30,scale=1280:-2" -q:v 3 clips/$1/f%04d.jpg; echo "$1 $(ls clips/$1 | wc -l) frames"; }
cut talk    skydive-peter/w1-0m52.mp4   0.0  4.2    # 0:52 – Peter talking to ChatGPT / Skydive (face cam + screen)
cut xnav    skydive-peter2/w2-7m38.mp4  13.8 1.8    # 7:52 – Skydive opens the menu and goes to X analytics (it sees the screen)
cut paint   skydive-peter/w4-7m12.mp4   4.0  2.6    # 7:16 – Skydive moves the cursor and paints in JS Paint, live
cut ask     skydive-peter/w1-0m52.mp4   11.0 6.0    # 1:03 – he asks it to open StarCraft (search + launcher)
cut marines skydive-peter/w2-3m30.mp4   13.2 5.4    # 3:43 – "send all the marines": whole army selected, then moves
cut win     skydive-peter2/w1-4m50.mp4  3.3  5.0    # 4:52 – VICTORY without touching keyboard or mouse
cut charts  skydive-peter2/w2-7m38.mp4  15.6 3.4    # 7:54 – 14 days of tweet stats
cut gdoc    skydive-peter2/w2-7m38.mp4  40.6 3.6    # 8:19 – the numbers land in a Google Doc table
cut fifa1   fifa/w1-0m10.mp4            0.0  6.0    # console match, normal play (hook)
cut goal1   fifa/w2-2m30.mp4            10.4 4.0    # goal 1 goes in at 1.6 s, celebration
cut goal2   fifa/w3-10m02.mp4           12.3 7.0    # goal 2 goes in at 0.6 s, celebration
