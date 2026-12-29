#!/usr/bin/env bash
# Usage : [SON=musique.flac] bash build.sh [images=2820] ; 2 processus de rendu en parallele
set -euo pipefail
cd "$(dirname "$0")"; N=${1:-2820}; M=$((N/2)); mkdir -p out
SON=${SON:-musique-groove.flac}
[ -f "$SON" ] || SON=musique.flac
[ -f "$SON" ] || { SON=composition.flac; [ -f "$SON" ] || python3 composition.py; }
echo "Musique : $SON"
node render.cjs r 0 $M out/a.mp4 & A=$!
node render.cjs r $M $N out/b.mp4 & B=$!
wait $A; wait $B
printf "file a.mp4\nfile b.mp4\n" > out/liste.txt
ffmpeg -v error -y -f concat -safe 0 -i out/liste.txt -i "$SON" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/parade.mp4
echo "OK : out/parade.mp4"
