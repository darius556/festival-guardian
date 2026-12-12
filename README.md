# Festival Guardian

Festival Guardian este o flota autonoma de drone termice si turnuri de ceata la sol care monitorizeaza in timp real aglomeratia si stresul termic la festivaluri de vara (100.000 de participanti). AI-ul doar semnaleaza persoanele cazute si zonele de risc, iar operatorul SMURD confirma interventia, transformand drona intr-un far aerian rosu/albastru care ghideaza echipajul medical prin multime.

- **Demo live 3D:** https://darius556.github.io/festival-guardian/harta.html
- **Film demo automat (2 min, fara click-uri):** https://darius556.github.io/festival-guardian/film.html
- **Pagina de prezentare juriu:** https://darius556.github.io/festival-guardian/prezentare.html
- **Dimensionare si costuri pentru un festival real (Beach, Please! 2027):** [docs/calcule.md](docs/calcule.md)

Construit de **Echipa DMT** la **HACKSTAGE Bucuresti** (12-13 Decembrie 2026), track **Live & Festivals**.

---

## Capturi din produs

### 1. Harta 3D a festivalului si acoperirea flotei
![Harta 3D Festival Guardian](assets/capturi/harta-3d.png)

### 2. Detectie persoana cazuta, turnuri de ceata si verificare termica live
![Verificare termica live si turnuri de ceata](assets/capturi/alerta-termic.png)

### 3. Raport automat de final de zi pentru organizator
![Raport zilnic organizator](assets/capturi/raport.png)

---

## Paginile aplicatiei

| Pagina | Rol |
|---|---|
| `harta.html` | **Consola 3D SMURD (principala)** - harta 3D MapLibre cu scena, baruri, cort medical, flota 6+2 drone 3D, harta termica, turnuri de ceata, regula anti-strivire (`> 3 oameni/m2` -> fara ceata, `Deschideti culoar`) si interventie SMURD. Suporta `?prezentare=1` (`Shift+1..6` pentru salt direct la momente) si `?auto=1`. |
| `telefon.html` | **Telefon jurat / operator mobil** - primeste live apelul de urgenta cu sonerie, vibratie si transmisie termica de la drona (apasa Start/Activeaza pentru sunet). |
| `echipaj.html` | **Aplicatie echipaj SMURD** - primeste misiunea dupa confirmare, arata distanta si traseul spre far si trimite inapoi in consola etapele (`Accept`, `Am ajuns`, `Pacient preluat`). |
| `raport.html` | **Raport organizator** - simuleaza instant intreaga zi (12:00-15:00, `seed 42`) si genereaza KPI, timpi de interventie, grafic WBGT/densitate si PDF A4. |
| `prezentare.html` | **Punct de intrare pentru juriu** - rezumat scurt al produsului si linkuri directe spre toate modulele. |
| `film.html` | **Mod film automat (2 min)** - regizor automat de camera peste harta 3D MapLibre pentru inregistrare video fara click-uri. |
| `qr.html` | **Afis A4 printabil cu QR** - cod QR generat 100% local spre `telefon.html`, gata de printat pe masa juriului. |
| `consola-2d.html` | **Consola 2D initiala** - aceeasi simulare pe canvas 2D, fara GPU (rezerva pentru laptopuri slabe). `index.html` deschide direct consola 3D. |

### Aplicatia SMURD

`echipaj.html` se deschide doar cu o cheie de acces oferita de organizator (nu se salveaza niciodata in repository). Datele operationale ale echipajelor sunt stocate criptat in `smurd-date.js` si decriptate local in browser dupa introducerea cheii. Fila **Echipaje** listeaza cele 4 echipaje din teren (`SMURD 1` si `SMURD 2` la cortul medical, `SMURD 3` la post Scena A, `SMURD 4` la post Scena B).

---

## Structura repo

- Radacina: produsul (pagini HTML + scripturi clasice, fara build). Pornesti cu `harta.html`.
- `assets/`: logo, font Inter, MapLibre si generatorul QR (locale, fara CDN), capturi.
- `docs/`: documentatie pentru juriu (cum functioneaza, calcule, securitate, pitch, demo).
- `tests/run.html`: verificari automate (3 rulari identice, seed 42).
- `tools/`: scriptul care cripteaza datele aplicatiei SMURD.

## Cum rulezi local

Nu necesita instalare, npm, bundler sau server.

1. Descarca sau cloneaza repository-ul.
2. Da **dublu-click** pe `harta.html` in **Chrome (Windows)** sau **Safari (Mac)**.
3. Apasa **Porneste demo** (sau deschide `harta.html?prezentare=1` pentru control rapid cu `Shift+1..6`).

Toate datele sunt fictive si deterministe (`SEED: 42`), iar harta 3D functioneaza complet offline.

---

## Tehnologii si librarii (Disclosure)

- **HTML, CSS si JavaScript pur** (scripturi clasice, fara build step, compatibil `file://`).
- **WebCrypto** (nativ din browser, AES-256-GCM, fara librarie externa) - folosit de aplicatia SMURD (`echipaj.html` / `smurd-date.js`) pentru protejarea datelor operationale.
- **MapLibre GL JS 5.24.1** (BSD) - vendorizat local in `assets/vendor/maplibre/` pentru randare 3D offline.
- **qrcode-generator 1.4.4** (MIT) - vendorizat local in `assets/vendor/qrcode/` pentru generarea codului QR in `qr.html`.
- **Lucide Icons** (ISC) - pictograme SVG inline.
- **Inter** (OFL - SIL Open Font License 1.1) - font local in `assets/fonts/`.
- **ntfy (ntfy.envs.net)** - relay public fara cont si fara chei API, folosit exclusiv cu date simulate pentru sincronizarea live cu `telefon.html` si `echipaj.html`.

Cifre de referinta reale folosite in calibrare: **DJI Dock 3 + Matrice 4TD** (54 min zbor maxim in laborator, 27 min incarcare 15-95%, camera termica 640x512, IP55), tun de ceata tip **Electric Zoo** (~30 m aruncare, ~2.900 m2/unitate), context festivaluri (**Beach, Please! 2024**: 1.500+ interventii, 99 lesinuri; **Untold 2016**: 1.640 asistati, 35 spitalizati).

---

## Unelte AI folosite (Disclosure HACKSTAGE)

Conform regulamentului HACKSTAGE, declaram transparent toate uneltele AI folosite in realizarea prototipului (codul produsului a fost scris in timpul hackathonului):

- **Claude (Claude Code):** implementarea simularii (`lume.js`, `risc.js`, `drona.js`, `camera.js`, `decor.js`, `dispecerat.js`), harta 3D (`harta.js`, `scena3d.js`, `harta-ui.js`, `harta.css`), paginile mobile (`telefon.html`, `echipaj.*`) si planificare.
- **Gemini / Antigravity (agy):** modelele 3D (`modele3d.js`), modul film 3D (`film.html`, `film.js`), afisul printabil (`qr.html`), paginile auxiliare (`raport.*`, `prezentare.*`), suita de teste (`tests/run.html`), review de cod si documentatie (`README.md`, `docs/demo-script.md`).
- **Codex:** revizuire UI, rafinare tipografie si documentatie.
- **ChatGPT:** brainstorming initial de produs, structurarea argumentelor pentru juriu si verificare text.
- **Logo (`assets/logo.webp`):** generat cu AI (ChatGPT), marcat aici ca AI-generated.
- **Media generata cu AI:** eventualele clipuri video b-roll generate cu Veo sunt etichetate vizibil **"Generat cu AI (Veo)"**; capturile de mai sus si demonstratia produsului sunt inregistrari reale din browser, fara fete, voci sau date personale reale.
