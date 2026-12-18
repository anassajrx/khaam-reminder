#!/usr/bin/env bash
# Download the Drive folder's files (public links) into $RAW, convert HEIC to JPG, fetch music candidates.
set -u
D=$1; RAW=$2; mkdir -p "$RAW/src" "$RAW/img" "$RAW/music"
while IFS=$'\t' read -r id name; do
  f="$RAW/src/$name"; [ -s "$f" ] && continue
  for t in 1 2 3; do
    curl -sSL --retry 3 -o "$f" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" && head -c 15 "$f" | grep -qv '<!DOC' && break
    sleep 3
  done
  echo "got $name $(stat -c %s "$f")"
done < "$D/media.tsv"
for f in "$RAW"/src/*.HEIC; do b=$(basename "$f" .HEIC); o="$RAW/img/$b.jpg"; [ -s "$o" ] && continue
  heif-convert -q 94 "$f" "$o" >/tmp/heif.log 2>&1 || heif-dec -q 94 "$f" -o "$o" >>/tmp/heif.log 2>&1 || { echo "HEIC FAIL $b"; tail -2 /tmp/heif.log; }
  rm -f "$RAW/img/$b"-*.jpg  # drop depth/aux images
done
for f in "$RAW"/src/*.png; do b=$(basename "$f" .png); [ -s "$RAW/img/$b.jpg" ] || ffmpeg -nostdin -v error -y -i "$f" -q:v 2 "$RAW/img/$b.jpg"; done
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
while IFS=$'\t' read -r name src url; do
  o="$RAW/music/$name.mp3"; [ -s "$o" ] && continue
  if [ "$src" = pixabay ]; then
    page=$(curl -sSL -A "$UA" -H 'Accept-Language: en' "$url" || true)
    mp3=$(printf '%s' "$page" | grep -oE 'https:\\?/\\?/cdn\.pixabay\.com\\?/(download\\?/)?audio\\?/[^"]+\.mp3' | head -1 | sed 's#\\/#/#g')
    echo "pixabay $name page=${#page}B mp3=${mp3:-none}"
    [ -n "$mp3" ] && curl -sSL -A "$UA" -e "$url" -o "$o" "$mp3"
  else curl -sSL -A "$UA" -o "$o" "$url"; fi
  [ -s "$o" ] && file "$o" | grep -qiE 'audio|mpeg|ID3' || { echo "music FAIL $name"; rm -f "$o"; }
done < "$D/music.tsv"
mkdir -p "$RAW/mj"; cp "$D"/mj/*.jpg "$RAW/mj/"
ls -la "$RAW/src" "$RAW/img" "$RAW/music"
