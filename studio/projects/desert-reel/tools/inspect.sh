#!/usr/bin/env bash
# Probes, contact sheets and a music analysis into $OUT (uploaded as a short-lived artifact, never committed).
set -u
D=$1; RAW=$2; OUT=$3; mkdir -p "$OUT/frames" "$OUT/photos"
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
for f in "$RAW"/src/*.MOV; do b=$(basename "$f" .MOV)
  ffprobe -v error -show_entries format=duration:stream=codec_name,codec_type,width,height,r_frame_rate,avg_frame_rate,color_transfer:stream_tags=rotate:stream_side_data=rotation -of json "$f" > "$OUT/$b.probe.json"
  ffmpeg -nostdin -v error -y -i "$f" -vf "fps=4,scale=-2:320,drawtext=fontfile=$FONT:text='$b %{pts\:hms}':x=6:y=6:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=10x4" -q:v 4 "$OUT/sheet-$b-%02d.jpg"
  ffmpeg -nostdin -v error -y -i "$f" -vf "fps=1,scale=-2:720" -q:v 3 "$OUT/frames/$b-%03d.jpg"
done
for f in "$RAW"/img/*.jpg; do b=$(basename "$f" .jpg)
  ffprobe -v error -show_entries stream=width,height -of csv=p=0 "$f" | sed "s/^/$b,/" >> "$OUT/photos.csv"
  ffmpeg -nostdin -v error -y -i "$f" -vf "scale=-2:900" -q:v 3 "$OUT/photos/$b.jpg"
  ffmpeg -nostdin -v error -y -i "$f" -vf "scale=300:400:force_original_aspect_ratio=decrease,pad=300:420:(ow-iw)/2:0:black,drawtext=fontfile=$FONT:text='$b':x=6:y=402:fontsize=15:fontcolor=white" -q:v 4 "/tmp/t-$b.jpg"
done
ffmpeg -nostdin -v error -y -pattern_type glob -i '/tmp/t-*.jpg' -vf "tile=6x4" -q:v 4 "$OUT/photo-sheet.jpg"
python3 "$D/tools/music_analysis.py" "$RAW/music" "$OUT"
