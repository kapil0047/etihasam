#!/usr/bin/env bash
# Image sequence for the 360° viewer (src/components/home/Maharana360Viewer.tsx),
# from the client's turntable of Maharana Pratap on Chetak (192 frames, one turn).
# The crop keeps the whole horse, rider and flag and leaves out the generator's
# watermark at the lower right. 96 frames (every second one).
set -euo pipefail
SRC=assets/wheel-of-history/originals/client-maharana-chetak-360.mp4
OUT=public/media/maharana-360
ffmpeg -loglevel error -y -i "$SRC" -vf "select='not(mod(n\,2))',crop=880:720:200:0,scale=640:-2:flags=lanczos" -fps_mode passthrough -c:v libwebp -quality 74 -start_number 0 "$OUT/d/%02d.webp"
ffmpeg -loglevel error -y -i "$SRC" -vf "select='not(mod(n\,2))',crop=880:720:200:0,scale=420:-2:flags=lanczos" -fps_mode passthrough -c:v libwebp -quality 70 -start_number 0 "$OUT/m/%02d.webp"
ls "$OUT/d" | wc -l
