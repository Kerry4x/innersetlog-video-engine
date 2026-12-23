#!/bin/bash
# tools/sheet.sh OUT.jpg W COLS file1.png file2.png ...   (tile frames into a contact sheet)
OUT=$1; W=$2; COLS=$3; shift 3; N=$#; ROWS=$(( (N + COLS - 1) / COLS ))
ffmpeg -v error -y $(for f in "$@"; do echo -n "-i $f "; done) -filter_complex "$(i=0; for f in "$@"; do echo -n "[$i:v]scale=$W:-2[s$i];"; i=$((i+1)); done)$(for i in $(seq 0 $((N-1))); do echo -n "[s$i]"; done)xstack=inputs=$N:layout=$(for i in $(seq 0 $((N-1))); do c=$((i % COLS)); r=$((i / COLS)); if [ $c -eq 0 ]; then x=0; else x=$(for k in $(seq 1 $c); do echo -n "w$((k-1))+"; done | sed 's/+$//'); fi; if [ $r -eq 0 ]; then y=0; else y=$(for k in $(seq 1 $r); do echo -n "h$(( (k-1)*COLS ))+"; done | sed 's/+$//'); fi; echo -n "${x}_${y}|"; done | sed 's/|$//'):fill=black" -q:v 3 -frames:v 1 $OUT
