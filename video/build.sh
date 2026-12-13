#!/usr/bin/env bash
# build.sh: monteaza filmul de pitch (1920x1080, 30 fps, ~2:05) din materialul brut din video/mac si video/cloud.
# Rulare din radacina repo:   bash video/build.sh
# Cu muzica (Suno, mai tarziu): MUSIC=video/muzica.mp3 bash video/build.sh   (sau pune video/muzica.* si ruleaza simplu)
# Scrie: video/pitch.mp4 (alt nume: PITCH=cale), video/pitch-poster.png, video/out/qa-sheet.jpg (un cadru la 5 s, pentru verificare).
#
# Surse (prima gasita castiga):
#   raw aplicatie: video/mac/raw/raw-film.mp4 (inregistrare Mac)  ->  video/cloud/raw-cloud.mp4 (randare headless)
#   clipuri AI:    video/mac/ai/A1..A6.*  ->  video/cloud/ai/A1..A6.*   (lipsa = rezerva din raw, fara eticheta AI)
#   carduri text:  video/cloud/cards/*.png (refa cu: python3 video/cloud/cards/gen.py)
# Offset raw: secunda din raw la care film.html arata t=0 (bara de progres goala). In video/mac/raw/timecodes.txt: "offset 2.5".
set -euo pipefail
cd "$(dirname "$0")"

W=1920; H=1080; FPS=30; FADE=0.3
OUT=out; mkdir -p "$OUT/seg"; rm -f "$OUT"/seg/*.mp4
CARDS=cloud/cards
PITCH=${PITCH:-pitch.mp4}
ENC=(-c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r $FPS -an)

RAW=""; OFFSET=0
for f in mac/raw/raw-film.mp4 cloud/raw-cloud.mp4; do [ -f "$f" ] && { RAW=$f; break; }; done
[ -n "$RAW" ] || { echo "Lipseste raw (mac/raw/raw-film.mp4 sau cloud/raw-cloud.mp4)"; exit 1; }
[ "$RAW" = mac/raw/raw-film.mp4 ] && [ -f mac/raw/timecodes.txt ] && OFFSET=$(awk '$1=="offset"{print $2}' mac/raw/timecodes.txt)
OFFSET=${OFFSET:-0}
echo "raw: $RAW (offset ${OFFSET}s)"

n=0
next() { n=$((n+1)); SEG=$(printf "%s/seg/%02d.mp4" "$OUT" $n); }
fit="scale=$W:$H:force_original_aspect_ratio=increase,crop=$W:$H,fps=$FPS,setsar=1"

# raw <start> <end> [overlay]: bucata din filmul aplicatiei (secunde din film.html), taiere seaca.
raw() {
  next; local s e; s=$(echo "$1 + $OFFSET" | bc); e=$(echo "$2 - $1" | bc)
  if [ -n "${3:-}" ]; then
    ffmpeg -loglevel error -y -ss "$s" -i "$RAW" -loop 1 -i "$CARDS/$3.png" -t "$e" \
      -filter_complex "[0:v]$fit[v];[1:v]format=rgba,fade=in:st=0.4:d=$FADE:alpha=1[t];[v][t]overlay=0:0:shortest=1" "${ENC[@]}" "$SEG"
  else
    ffmpeg -loglevel error -y -ss "$s" -i "$RAW" -t "$e" -vf "$fit" "${ENC[@]}" "$SEG"
  fi
}

# ai <A?> <durata> <overlay> <rezerva: "raw s e" | "fundal s" | "sari">: clip AI cu text + eticheta "Generat cu AI".
ai() {
  local clip; clip=$(ls mac/ai/$1.* cloud/ai/$1.* 2>/dev/null | head -1 || true)
  if [ -z "$clip" ]; then
    echo "  $1 lipseste -> rezerva: $4"
    case "$4" in
      sari) ;;                                   # fara rezerva: filmul se scurteaza
      fundal*) card_pe_fundal "$3" "$2" ${4#fundal } ;;
      raw*) raw ${4#raw } ;;                     # bucata din aplicatie, are deja subtitrarea ei
    esac
    return
  fi
  next
  ffmpeg -loglevel error -y -i "$clip" -loop 1 -i "$CARDS/ov_ai.png" -loop 1 -i "$CARDS/$3.png" -t "$2" -filter_complex \
    "[0:v]$fit,fade=in:d=$FADE,fade=out:st=$(echo "$2-$FADE" | bc):d=$FADE[v];[1:v]format=rgba[e];[v][e]overlay=0:0[v2];[2:v]format=rgba,fade=in:st=0.6:d=$FADE:alpha=1[t];[v2][t]overlay=0:0" \
    "${ENC[@]}" "$SEG"
}

# Text peste aplicatia estompata (blur + intunecat) cand nu avem clip AI de deschidere.
card_pe_fundal() {
  next; local s; s=$(echo "$3 + $OFFSET" | bc)
  ffmpeg -loglevel error -y -ss "$s" -i "$RAW" -loop 1 -i "$CARDS/$1.png" -t "$2" -filter_complex \
    "[0:v]$fit,gblur=sigma=18,eq=brightness=-0.12:saturation=0.8,fade=in:d=$FADE,fade=out:st=$(echo "$2-$FADE" | bc):d=$FADE[v];[1:v]format=rgba,fade=in:st=0.4:d=$FADE:alpha=1[t];[v][t]overlay=0:0" \
    "${ENC[@]}" "$SEG"
}

# full <card> <durata>: cadru complet (logo, cifre), fade 0,3 s.
full() {
  next
  ffmpeg -loglevel error -y -loop 1 -i "$CARDS/$1.png" -t "$2" \
    -vf "fps=$FPS,format=yuv420p,fade=in:d=$FADE,fade=out:st=$(echo "$2-$FADE" | bc):d=$FADE" "${ENC[@]}" "$SEG"
}

# ---- Shot list (timpi raw = secunde din film.html, vezi film.js SCENARIU) ----
# Fara clipuri AI: ~1:57. Cu toate A1..A6: ~2:05.
ai A1 7 ov_intro    "fundal 13"         # festival noaptea + "99 lesinuri. 20 spitalizati."
ai A4 4 ov_multime  "fundal 47"         # termic de sus
full full_logo 4
raw 1 11                                # flota decoleaza, vedere de ansamblu
raw 13 23                               # D1 urmarita, strat termic
raw 29 42                               # alarma falsa: Investigheaza, operatorul respinge
ai A3 4 ov_ceata    "raw 43 47"         # turn de ceata (AI) / revenire la patrula
raw 47 57                               # turn de ceata porneste in aplicatie
raw 61 69                               # culoar langa scena, fara apa
raw 75 81                               # schimb baterie in doc
raw 86 99                               # persoana cazuta, verificare live
ai A2 5 ov_far      "raw 99 104"        # drona cu far (AI) / confirmare
raw 104 112                             # far + echipaj S1 la pacient
ai A5 4 ov_echipaj  sari                # paramedici spre far (AI)
ai A6 4 ov_doc      sari                # drona aterizeaza in doc (AI)
full full_cifre 4
full full_copil 4
full full_final 5

# ---- Lipire + audio ----
ls "$OUT"/seg/*.mp4 | sed "s#^$OUT/#file '#; s#\$#'#" > "$OUT/list.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$OUT/list.txt" -c copy "$OUT/video.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/video.mp4")
MUSIC=${MUSIC:-$(ls muzica.* 2>/dev/null | head -1 || true)}
FINAL="fade=in:d=0.8,fade=out:st=$(echo "$DUR-1.2" | bc):d=1.2"
if [ -n "$MUSIC" ]; then
  echo "muzica: $MUSIC"
  ffmpeg -loglevel error -y -i "$OUT/video.mp4" -stream_loop -1 -i "$MUSIC" -t "$DUR" -vf "$FINAL" \
    -af "loudnorm=I=-18:TP=-1.5,afade=in:d=2,afade=out:st=$(echo "$DUR-3" | bc):d=3" \
    -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$PITCH"
else
  echo "fara muzica (track mut; pune MUSIC=... cand e gata piesa de pe Suno)"
  ffmpeg -loglevel error -y -i "$OUT/video.mp4" -f lavfi -i anullsrc=r=48000:cl=stereo -t "$DUR" -vf "$FINAL" \
    -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$PITCH"
fi

# ---- Marime: sub 45 MB pentru GitHub / formularul de submit ----
if [ "$(du -m "$PITCH" | cut -f1)" -gt 45 ]; then
  echo "peste 45 MB -> recomprim CRF 23"
  ffmpeg -loglevel error -y -i "$PITCH" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "$OUT/mic.mp4"
  mv "$OUT/mic.mp4" "$PITCH"
fi

# ---- QA: poster + foaie de contact (un cadru la 5 s) ----
ffmpeg -loglevel error -y -ss 12.5 -i "$PITCH" -frames:v 1 "${PITCH%.mp4}-poster.png"
ffmpeg -loglevel error -y -i "$PITCH" -vf "fps=1/5,scale=384:216,tile=5x6" -frames:v 1 "$OUT/qa-sheet.jpg"
printf "%s: %.1f s, %s\n" "$PITCH" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$PITCH")" "$(du -h "$PITCH" | cut -f1)"
