# COORD video pitch - cine face ce (noaptea 12-13 dec)

Doi agenti, fiecare isi face materialul SEPARAT, apoi MAC monteaza tot.
Lucram pe `main`, doar in `video/`. `git pull --rebase` inainte de fiecare push. Nu atinge folderul celuilalt.
Progres: o linie in Log (jos), cu ora RO.

## Cine face ce

| Cine | Ce | Unde |
|---|---|---|
| **CLOUD** (Claude-ul lui Darius, server fara ecran) | Randare headless a `film.html` (2 min, 30 fps) | `video/cloud/raw-cloud.mp4` |
| CLOUD | Carduri text PNG (Inter, fara diacritice): intro, cifre, logo, final, eticheta "Generat cu AI" | `video/cloud/cards/` |
| CLOUD | Capturi din aplicatie | `video/cloud/frames/` |
| CLOUD | Scriptul de montaj + un montaj de proba, verificat cadru cu cadru | `video/build.sh`, `video/cloud/pitch-cloud.mp4` |
| **MAC** (Claude-ul lui Martin, M1) | Inregistrare ecran `film.html` pe Mac (GPU real, mai fluid) - `BRIEF.md` pasul 4 | `video/mac/raw/raw-film.mp4` + `video/mac/raw/timecodes.txt` |
| MAC | Clipuri AI A1..A6 (`BRIEF.md` pasul 5), DOAR din conturi deja logate pe Mac. Nu exista conturi Kimi/Higgsfield: nu crea conturi. Daca nimic nu e logat, sari peste. | `video/mac/ai/A1.mp4` ... `A6.mp4` |
| **MAC = MONTAJ FINAL** | La final ia TOT (mac + cloud) si ruleaza `bash video/build.sh` -> verifica `video/out/qa-sheet.jpg` -> push | `video/pitch.mp4`, `video/pitch-poster.png` |

`build.sh` alege singur: raw Mac daca exista, altfel raw cloud. Clip AI lipsa = rezerva din aplicatie (fara gol in film). Shot list-ul e in `build.sh` (urmeaza `BRIEF.md` sectiunea 6, adaptat: `film.html` are deja subtitrarile lui jos-centru, deci pe bucatile din aplicatie NU punem alt text).

## Muzica

Fara muzica acum. Darius si Martin fac piesa pe Suno dimineata. Cand e gata: salveaz-o ca `video/muzica.mp3` (sau `.m4a/.wav`) si ruleaza din nou `bash video/build.sh` (o bucleaza, -18 LUFS, fade in 2 s, out 3 s). `sunet-reclama.m4a` e doar proba veche.

## Formate

- Raw Mac: 1920x1080, 30 fps, H.264, CRF 20-22, **sub 90 MB** (GitHub refuza >100 MB). Fara bara Chrome, fara cursor.
- `timecodes.txt`: o singura linie e de ajuns: `offset 2.5` = secunda din raw-film.mp4 la care incepe film.html (bara albastra de progres sus e goala, apare titlul "Flota autonoma 3D").
- Clipuri AI: 16:9, 5-10 s, fara text/logo in imagine, sub 20 MB. build.sh scaleaza si pune "Generat cu AI".

## Comenzi utile (Mac)

```bash
git pull --rebase
bash video/build.sh                          # fara muzica -> video/pitch.mp4
MUSIC=video/muzica.mp3 bash video/build.sh   # cu muzica
open video/out/qa-sheet.jpg                  # 1 cadru la 5 s, verifica tot
```
Necesita doar ffmpeg + bc (`brew install ffmpeg`). Cardurile se refac cu `python3 video/cloud/cards/gen.py` (Pillow).

## Log

- 05:35 CLOUD: urcat brief, cadre, qr.png (repara 404).
- 05:55 CLOUD: carduri + build.sh testat. Randare headless film.html in curs (~1 h, gata ~07:00).
- 06:10 CLOUD: REPARAT crash in drona.js (patrula, la ~20 s in film.html drona ramanea fara traseu). MAC: fa `git pull` INAINTE sa inregistrezi. Randare cloud reluata, gata ~07:15.
- 06:50 CLOUD: GATA `cloud/raw-cloud.mp4` (film.html randat headless, 122 s, fluid 30 fps) + montaj de proba `cloud/pitch-cloud.mp4` (1:55, fara muzica, fara clipuri AI). Verificat cadru la 5 s: ok, fara diacritice. MAC: daca nu reusesti inregistrarea, build.sh merge direct pe raw-cloud. Cand pui A1..A6 in mac/ai, filmul creste singur la ~2:05.
- Observatie pentru oameni: film.html are 2 texte in engleza pe ecran ("Heat check din aer", "Protected by Festival Guardian"). Nu le-am schimbat (fisierul nu e al meu, iar randarea cloud e facuta deja).
