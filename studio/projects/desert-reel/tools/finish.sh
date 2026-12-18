#!/usr/bin/env bash
# Final deliverables: iPhone copy under 15 MB, then checks (decode, duration, sizes, black frames, cut frames).
set -u
OUT=$1; T=$2; M=$OUT/desert-reel-master.mp4; I=$OUT/desert-reel-iphone.mp4
for br in 3800 3200 2600; do
  ffmpeg -nostdin -v error -y -i $M -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -crf 21 -maxrate ${br}k -bufsize $((br*2))k -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -movflags +faststart $I
  [ $(stat -c %s $I) -lt 15000000 ] && break
done
R=$OUT/report.txt; : > $R
for f in $M $I; do
  echo "== $(basename $f)  $(stat -c %s $f) bytes" >> $R
  ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate,pix_fmt -of compact $f >> $R
  ffmpeg -nostdin -v error -i $f -f null - 2>> $R && echo "decode: ok" >> $R
done
ffmpeg -nostdin -i $M -vf blackdetect=d=0.05:pix_th=0.06 -an -f null - 2>&1 | grep blackdetect >> $R || echo "no black runs" >> $R
ffmpeg -nostdin -i $M -af volumedetect -vn -f null - 2>&1 | grep -E "mean_volume|max_volume" >> $R
# frames on both sides of every cut
python3 - "$T" "$M" "$OUT" <<'PY'
import json,sys,subprocess
T=json.load(open(sys.argv[1])); M=sys.argv[2]; O=sys.argv[3]; b=T['beats']
ts=[b[s['b']] for s in T['shots'][1:]]
args=[]
for i,t in enumerate(ts):
  for d in (-1/30, 1/30):
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',f'{max(0,t+d):.3f}','-i',M,'-frames:v','1','-vf','scale=180:320',f'/tmp/c{i:02d}{"a" if d<0 else "b"}.png'])
subprocess.run(f"ffmpeg -nostdin -v error -y -pattern_type glob -i '/tmp/c*.png' -vf tile=12x4:padding=4 -frames:v 1 {O}/cut-frames.jpg",shell=True)
PY
cat $R
