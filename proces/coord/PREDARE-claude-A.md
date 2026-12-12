# Predare Claude A (Darius) → Claude Martin + agy (12 dec, seara)

Claude A nu mai are usage. Tot ce urmeaza merge prin Claude-ul lui Martin (B) si agy (Gemini). Fisierele lui A (harta.html, harta.js, harta-markeri.css, investigatie.js, lume.js, risc.js, decor.js, tests/) pot fi editate acum de B si agy; notati in proces/coord/status/.

## Build final 1
- Tag git: `build-final-1` (commitul de mai jos). Live: https://darius556.github.io/festival-guardian/harta.html
- Demo: `harta.html?prezentare=1` pe Mac M1 sau Chrome pe NVIDIA (pe Intel UHD are lag). Ctrl+F5 o data inainte.
- Cache: harta.html incarca fisierele cu `?v=NNNN`. **La fiecare schimbare in js/css, cresteti numarul** (ex. `sed -i 's/?v=2110/?v=2200/g' harta.html`), altfel GitHub Pages / Chrome servesc codul vechi.
- Teste: `tests/run.html` (13/13 la ultima rulare).

## Ce a facut A azi (pe scurt)
- Harta 3D MapLibre (harta.js): scene, copaci, alei, harta de risc dupa scor (`INTENSITATE_HARTA_RISC 1.4`, `SCOR_ZERO_HARTA 25`), camp vizual drone, turnuri cu racire vizibila + eticheta "Racire activa", zona densa cu "Estimare multime", perspective (fara "Tot"), rotire Q/E, urmarire lina (`NETEZIRE_URMARIRE`), drona translucida la urmarire, mesaj de incarcare, logo "Protected by" + "by DMT".
- investigatie.js: buton Investigheaza → fereastra 70% cu termic + optic, zoom x1-x6 doar pe imagine (camera.js `stare.zoom`).
- lume.js: multime realista (cote pe zone, max 32 puncte/zona).
- raport.html: tema inchisa, card dimensionare + card Beach, Please! 2027.
- docs: calcule.md (21,6 ha, 11 seturi, ~302k EUR an 1, 0,24-0,60 EUR/intrare), audit-ui.md, council-claude.md, council-final.md, pozitionare.md (idei pitch Darius).

## Ce ramane (ordine)
1. Test complet 3x cap-coada pe Mac: Start → alerta → Investigheaza → Confirma → ambulanta → raport. Telefon real prin qr.html.
2. telefon.html centrat pe 390 px (B), daca nu e facut.
3. qr.html pasul 2: "Apasa Activeaza" (acum scrie "Apasa Start").
4. slides.html: scoate "20 spitalizati" (fara sursa).
5. Pitch: proces/pozitionare.md + docs/calcule.md. De verificat: Hajj e in Arabia Saudita (nu Dubai); exemple de companii RO cu drone/AI.
6. 19:30 freeze, inregistrare demo. Duminica 09:15: repo public (e deja), README cu link live, `/security-review`.
