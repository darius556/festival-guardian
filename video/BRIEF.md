# BRIEF VIDEO PITCH - Festival Guardian (by DMT)

Esti regizor video (MAC). Citeste intai `video/COORD.md`: tu faci pasii 4 (raw) si 5 (clipuri AI, doar conturi deja logate), apoi MONTAJUL FINAL cu `bash video/build.sh` (nu mai monta manual cu pasul 6; shot list-ul e in build.sh). Muzica vine dimineata de pe Suno (vezi COORD). Pasii 3 si 8: fisierele merg in `video/mac/`.
Nu pune intrebari. Daca un pas se blocheaza: scrie motivul in `video/COORD.md` (sectiunea Log) si treci la urmatorul. La final livrezi ceva folosibil, chiar daca nu e perfect.

---

## 1. Context (citeste ca sa intelegi ce vinzi)

- Hackathon HACKSTAGE (Global Records, Beach, Please!, Selly). Juriu: CEO Beach, Please! (Andrei Selaru), Dan Oros (Google), Andrei Pitis (Genezio).
- Scor: Impact 30, Functionalitate 25, Originalitate 20, Aplicabilitate 15, Prezentare 10.
- Produs: flota autonoma de drone cu camera termala deasupra festivalului. Calculeaza riscul (caldura + densitate), porneste turnuri de ceata la sol in zonele fierbinti, detecteaza persoane cazute, trimite imaginea live operatorului SMURD care CONFIRMA sau RESPINGE (om in bucla), iar drona sta deasupra cu far intermitent pana ajunge echipajul. Dronele se intorc singure la docuri si se rotesc automat.
- Problema reala (verificat, sursa ISU/SAJ): Beach, Please! 2024 -> peste 1.500 interventii medicale, 99 lesinuri, 20 spitalizati. Varf 155.000 oameni simultan, ~21 ha.
- Cifre de business: 11 seturi dock + drona (9 active, 2 rezerva), ~207.000 EUR echipament, 0,24 EUR per intrare daca e folosit pe 9 festivaluri in 3 ani.
- Mesaj emotional: "Parintele unui pusti de 15 ani la Beach, Please! doarme linistit."

## 2. Reguli de stil (NEGOCIABIL = NU)

- Ton: sobru, cinematic, tip spot Apple / documentar de siguranta. ZERO kitsch: fara efecte de tranzitie stelute, fara text care sare, fara emoji, fara stock music epic-trailer.
- Text pe ecran: DOAR romana FARA diacritice (a, nu ă). Maxim 7 cuvinte pe card. Propozitii scurte.
- Tipografie: o singura familie, Inter sau SF Pro (sistem pe Mac: `/System/Library/Fonts/SFNS.ttf`). Titluri 64px semibold, subtitluri 36px regular. Alb (#FFFFFF) pe fundal intunecat, accent rosu-alerta #FF3B30 doar pentru cuvinte de pericol, accent cyan #32D7FF pentru "sistem".
- Pozitie text: lower-third stanga, margine 96px, cu umbra discreta (shadow 0 2 12 rgba(0,0,0,.6)). Niciodata centrat peste actiune.
- Tranzitii: doar cut sec sau fade 0,3s. Fade la negru doar inainte de final.
- Format: 1920x1080, 30 fps, H.264 (yuv420p, CRF 18), AAC 192k. Durata finala 1:50 - 2:05.
- Etichetare legala: orice clip generat de AI are in coltul dreapta-jos textul mic "Generat cu AI" (24px, alb 70% opacitate). Datele din app sunt fictive: la final card mic "Date simulate. Cifre de context: ISU/SAJ 2024."

## 3. Pregatire (pasul 0)

```bash
cd <repo festival-guardian> && git pull
caffeinate -dimsu &          # Mac-ul nu doarme
which ffmpeg || brew install ffmpeg
mkdir -p video/ai video/tmp
```
- `qr.png` e deja reparat (generat local, in radacina repo). Nu mai face nimic aici.

## 4. Inregistrarea aplicatiei (materialul principal)

1. Inchide notificarile (Do Not Disturb). Ascunde Dock-ul.
2. `open -a "Google Chrome" --args --kiosk --start-fullscreen "https://darius556.github.io/festival-guardian/film.html"` si asteapta 8s sa se incarce harta 3D.
3. Afla indexul ecranului: `ffmpeg -f avfoundation -list_devices true -i ""`.
4. Inregistreaza:
```bash
ffmpeg -y -f avfoundation -capture_cursor 0 -framerate 30 -i "<ECRAN>:none" -t 140 \
  -vf "scale=1920:1080:flags=lanczos" -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p video/mac/raw/raw-film.mp4
```
5. Daca ffmpeg nu are permisiune Screen Recording: scrie in `docs/video-status.md` "Martin: da permisiune Screen Recording la Terminal" si sari la pasul 5 (montezi doar cu clipuri AI + capturi existente din repo), apoi reia la 4 cand se poate.
6. Verificare: extrage un cadru la fiecare 10s (`ffmpeg -i video/mac/raw/raw-film.mp4 -vf fps=1/10 video/tmp/f%02d.png`) si UITA-TE la ele. Respinge daca: ecran negru, harta neincarcata, sacadat, bara Chrome vizibila. Max 3 incercari.
7. Noteaza timecode-urile momentelor cheie din raw (patrulare, harta risc, ceata, alerta persoana cazuta, Investigheaza, Confirma, far, echipaj, raport).

## 5. Clipuri AI (b-roll)

Deschide tab-uri separate in browserul tau: Gemini (Veo) si ChatGPT, pe conturile deja logate. Daca unul nu e logat sau a atins limita, sari peste el.

Genereaza (16:9, 1080p, 6-8s, realist cinematic, noapte, fara fete recognoscibile, fara logo-uri, fara text in imagine):

| # | Prompt Veo (engleza, merge mai bine) |
|---|---|
| A1 | Aerial night shot slowly descending over a huge outdoor music festival crowd, stage lights in the distance, warm humid summer air, cinematic, shallow haze, no text, no logos |
| A2 | Close-up of a matte black quadcopter drone hovering at night above a crowd, a red and white strobe beacon blinking under it, cinematic, shallow depth of field |
| A3 | Ground-level mist cannon tower spraying fine cooling mist over a festival crowd at night, backlit by stage lights, slow motion, cinematic |
| A4 | Thermal camera view from above of a dense festival crowd, white-hot bodies, one person lying still on the ground highlighted, ironbow palette, no text |
| A5 | Paramedics in reflective vests moving quickly through a festival crowd at night toward a blinking light above, handheld cinematic, faces not visible |
| A6 | Drone landing smoothly on a compact charging dock at the edge of a festival field at dawn, cinematic, quiet |

Descarca in `video/ai/A1.mp4 ... A6.mp4`. Daca Veo refuza ceva, reformuleaza o data; altfel renunta la clipul respectiv.

## 6. Scenariu si montaj (shot list exact)

| Timp | Imagine | Text pe ecran |
|---|---|---|
| 0:00-0:04 | negru, fade in A1 | - |
| 0:04-0:10 | A1 | "Beach, Please! 2024" / "99 lesinuri. 20 spitalizati." (cifrele cu rosu) |
| 0:10-0:15 | A4 | "Intr-o multime de 155.000, nimeni nu vede tot." |
| 0:15-0:20 | negru + logo | "Festival Guardian" + mic "by DMT" |
| 0:20-0:35 | raw: patrulare flota peste harta 3D | "Flota autonoma. Acopera tot festivalul." |
| 0:35-0:48 | raw: harta de risc | "Calculeaza riscul: caldura si densitate." |
| 0:48-0:53 | A3 | - |
| 0:53-1:05 | raw: turnul de ceata porneste, zona se raceste | "Raceste zona inainte sa lesine cineva." |
| 1:05-1:20 | raw: alerta persoana cazuta + Investigheaza | "Persoana cazuta. Imagine termala live." |
| 1:20-1:30 | raw: operatorul confirma | "Operatorul SMURD decide. Omul ramane in bucla." |
| 1:30-1:36 | A2 | "Drona sta deasupra. Far pentru echipaj." |
| 1:36-1:41 | A5 | - |
| 1:41-1:48 | raw: echipaj ajuns + raport | "Interventie inchisa. Raport automat." |
| 1:48-1:52 | A6 | "Se incarca singure. Se inlocuiesc singure." |
| 1:52-2:00 | negru, cifre una cate una | "11 drone. 0,24 EUR per intrare." apoi "Siguranta pentru fiecare copil de 15 ani." |
| 2:00-2:05 | logo + "Festival Guardian - by DMT" + mic "Date simulate. Cifre: ISU/SAJ 2024." | fade out |

Daca un clip AI lipseste: prelungeste segmentul raw vecin; nu lasa gol.

Pipeline recomandat:
1. Taie fiecare segment in `video/tmp/sNN.mp4` (`-ss -to`, re-encode la 1920x1080 30fps ca sa aiba acelasi format).
2. Pune textul cu `drawtext` (fontfile SF Pro / Inter, fade alpha 0,3s in/out). Pentru "Generat cu AI" foloseste drawtext separat pe clipurile A*.
3. Concateneaza cu concat demuxer (`list.txt`).
4. Muzica: foloseste `video/sunet-reclama.m4a` (doar 33 s: build.sh il bucleaza cu crossfade; daca lipseste, genereaza un pad ambiental discret cu ffmpeg `sine`/`anoisesrc` filtrat, sau fara muzica). Volum ~-18 LUFS, afade in 2s, out 3s. Fara voce.
5. Export final `video/pitch.mp4`.

## 7. Control calitate (obligatoriu inainte de livrare)

- [ ] Durata 1:50-2:05 (`ffprobe`).
- [ ] Extrage 1 cadru la 5s si uita-te la TOATE: niciun ecran negru nedorit, niciun text taiat, niciun cursor, nicio bara de browser.
- [ ] Niciun caracter cu diacritice (ă â î ș ț) in vreun text. Niciun cuvant in engleza pe ecran.
- [ ] Fiecare clip AI are "Generat cu AI".
- [ ] Sunetul nu se taie brusc. Nivel constant.
- [ ] Ruleaza o data si ca spectator: are sens povestea fara sa stii proiectul? Daca nu, rescrie un card.
- Daca ceva pica: repara si re-randeaza. Max 3 runde.

## 8. Livrare

- `video/pitch.mp4` (sub 50 MB; daca e mai mare comprima cu CRF 22 sau Git LFS).
- Pune si `video/pitch-poster.png` (cadrul de la 0:17 cu logo).
- `video/COORD.md` (Log): ce a iesit, ce clipuri AI au mers/n-au mers, timecode-uri, probleme ramase.
- Commit + push: `video: pitch final`.
- NU modifica alte fisiere din aplicatie in afara de fix-ul qr.png.
