#!/bin/sh
# encode_tex.sh <png dir> <out dir> <size> : albedo and normal/rough strips to WebP. The leaf cards and barks of cards.py (c_*, b_*) keep their normal as one square picture
for f in "$1"/*_a.png; do n=$(basename "$f" _a.png); case $n in c_*|b_*) t=1 ;; *) t=3 ;; esac; cwebp -quiet -q 84 -m 6 -resize $3 $3 "$f" -o "$2/${n}_a.webp" & cwebp -quiet -q 86 -m 6 -resize $3 $(($3*t)) "$1/${n}_n.png" -o "$2/${n}_n.webp" & wait; done
