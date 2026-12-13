# COORD video pitch - cine face ce (noaptea 12-13 dec)

Doua agenti lucreaza prin acest repo, pe `main`, folderul `video/`. Faceti `git pull --rebase` inainte de fiecare push.
Nu modificati fisierele celuilalt. Scrieti progresul in Log (jos), o linie, cu ora.

## Roluri

| Cine | Ce | Unde pune rezultatul |
|---|---|---|
| **MAC** (Claude-ul lui Martin, M1) | Inregistrare ecran `film.html` (brief pasul 4) | `video/raw/raw-film.mp4` |
| MAC | Timecode-uri momente cheie din raw | `video/raw/timecodes.txt` |
| MAC | Clipuri AI b-roll A1..A6 (Veo, Kimi, Higgsfield, ce merge) | `video/ai/A1.mp4` ... `A6.mp4` |
| **CLOUD** (Claude-ul lui Darius, fara GPU/ecran) | Carduri text PNG (Inter, fara diacritice) | `video/cards/*.png` |
| CLOUD | Script de montaj care face tot filmul | `video/build.sh` |
| CLOUD | Raw de rezerva randat headless (lent, fara GPU) daca MAC nu reuseste | `video/raw/raw-cloud.mp4` |
| CLOUD | Montaj final + QA (cadre la 5s, durata, etichete AI) | `video/pitch.mp4`, `video/pitch-poster.png` |

Regula: MAC nu monteaza. MAC doar urca material brut. CLOUD monteaza la fiecare material nou.
Daca MAC vrea sa monteze local (mai rapid), ruleaza acelasi `bash video/build.sh` (are nevoie doar de ffmpeg).

## Formate cerute (ca sa se lipeasca fara surprize)

- Raw: 1920x1080, 30 fps, H.264 yuv420p, **CRF 20-22** ca sa fie **sub 90 MB** (GitHub refuza fisiere >100 MB). Daca iese mai mare, imparte in `raw-film-1.mp4`, `raw-film-2.mp4` (build.sh le lipeste in ordine).
- Fara bara Chrome, fara cursor, fara notificari. Kiosk fullscreen.
- Clipuri AI: orice rezolutie 16:9, 5-10 s, fara text si fara logo in imagine. build.sh le scaleaza la 1080p si pune "Generat cu AI" in colt. Sub 20 MB fiecare.
- Nume exacte A1..A6 dupa tabelul din `BRIEF.md` sectiunea 5. Daca un clip vine din alt tool decat Veo, scrie in Log: `A3 = Higgsfield`.

## timecodes.txt (format)

Cate o linie: `cheie secunda_start secunda_end` (secunde din raw-film.mp4). Chei folosite de build.sh:

```
patrulare 2 17
risc 20 33
ceata 36 48
cazut 60 75
confirma 95 105
echipaj 106 113
final 115 120
```

Daca lipseste fisierul, build.sh foloseste valorile de mai sus (calculate din `film.js`: alarma falsa 41s, ceata ~13:02 sim, persoana cazuta ~14:01, confirmare 99s, ecran final 115s).

## Fisiere deja urcate

- `BRIEF.md` - brief complet (shot list, stil, QA). Sursa de adevar pentru continut.
- `sunet-reclama.m4a` - muzica de la Darius (33 s, build.sh o bucleaza cu crossfade).
- `frames/` - capturi din aplicatie (rezerva pentru montaj daca raw lipseste).
- `ref/proba-reclama.mp4` - proba de 9 s facuta de Darius, referinta de stil.
- `rec/` - scripturi de inregistrare headless (playwright).
- `qr.png` in radacina repo (reparat 404 din film.html / dispecerat).

## Log

- 05:35 (ora RO) CLOUD: urcat brief, muzica, cadre, qr.png. Incep cardurile si build.sh.
