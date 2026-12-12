# Festival Guardian

Flota autonoma de drone termice si turnuri de ceata la sol pentru detectarea rapida a persoanelor cazute si prevenirea strivirii la festivaluri de vara (100.000 de participanti).

Construit de **Echipa DMT** la **HACKSTAGE Bucuresti** (12-13 Decembrie 2026), track **Live & Festivals**.

- **Pagina de start (juriu):** [prezentare.html](prezentare.html) · Live: `https://darius556.github.io/festival-guardian/prezentare.html`
- **Demo automat (90 s, seed 42):** [index.html?auto=1](index.html?auto=1) · Live: `https://darius556.github.io/festival-guardian/index.html?auto=1`
- **Video demo (2 min):** *(link de adaugat dupa exportul de duminica 09:00)*
- **Plan implementare reala (faze, legal, business):** https://claude.ai/artifact/8jKsJb18jYv9XiEbT5XSiE

---

## De ce conteaza

La festivalurile mari de vara din Romania, stresul termic si aglomeratia produc sute de incidente medicale: **Beach, Please 2024** a inregistrat **1.500+ interventii medicale** si **99 de cazuri de lesin**, iar **Untold 2016** a avut **1.640 de persoane asistate** si **35 spitalizate**. Partea grea pentru echipajele SMURD nu este tratamentul, ci sa gaseasca rapid un om cazut intr-o multime compacta si sa observe o strivire inainte sa se formeze.

**Principiul de baza:** AI-ul doar semnaleaza; operatorul SMURD decide (**human-in-the-loop**). Dronele nu cara niciodata apa; racirea se face cu turnuri de ceata la sol, iar peste **3 oameni/m2** ceata este blocata automat si sistemul cere **Deschideti culoar**.

---

## Toate paginile si cum se ruleaza

Nu exista pas de build, server sau instalare. Deschide oricare pagina prin **dublu-click** in **Chrome (Windows)** sau **Safari (Mac)**, ori prin GitHub Pages:

| Pagina | Rol | Cum se ruleaza / parametri utili |
|---|---|---|
| `index.html` | **Dashboard / Consola SMURD** — harta festivalului (100.000 oameni), flota 6+2 drone, 10 turnuri greedy, apel de urgenta cu livestream, far SMURD | Dublu-click pe `index.html` -> apasa **Start**. Taste: `1` Ansamblu, `2` Urmarire, `3` Vedere drona, `T` Termic, `D` Schimba drona, `H` Harta caldura, `N` Noapte/Zi. Flag-uri: `?auto=1` (demo automat 90 s), `?video=1` (clip Veo in apel). |
| `telefon.html` | **Telefon juriu** — ecran mobil de apel de urgenta cu sonerie, vibratie (Android) si transmisie live / termica | Deschide pe telefon (sau tab separat) -> apasa **Activeaza** (deblocheaza sunetul). Primeste alerte din consola prin `ntfy.sh` si `BroadcastChannel`. Flag: `?test=1` (arata butonul **Test alerta** fara dashboard). |
| `ecran.html` | **Ecran LED scena (16:9)** — afisaj de la 50 m pentru avertizari `CALDURA MARE` (cu sageata spre apa/umbra) si `FACETI LOC - ECHIPAJ MEDICAL` | Dublu-click pe `ecran.html` (tasta `F` pentru fullscreen). Asculta acelasi topic `ntfy.sh` si revine la normal dupa 20 s. Flag-uri: `?test=caldura`, `?test=culoar`, taste `1`/`2`/`3`. |
| `echipaj.html` | **Ecran echipaj SMURD** *(modul optional / in pregatire)* — ghidare dedicata in teren spre farul dronei | Daca este prezent in repo, se deschide pe telefonul echipei medicale in paralel cu consola. |
| `raport.html` | **Raport organizator** — ruleaza ziua intreaga (12:00-15:00, seed 42) fara desen, afiseaza 7 KPI, grafic WBGT/densitate, tabel incidente, Top 3 zone si recomandari | Dublu-click pe `raport.html` -> datele se genereaza instant; apasa **Printeaza / PDF** pentru export curat A4. |
| `prezentare.html` | **Pagina de start pentru juriu** (link de submit) — rezumat scurt, 3 carduri, butoane mari spre Demo, Telefon si Raport, Echipa DMT si Disclosure | Dublu-click pe `prezentare.html` (punct unic de intrare pentru evaluare). |
| `slides.html` | **Slide-uri prezentare (6 slide-uri full-screen)** — pitch sobru luminos fara librarii | Dublu-click pe `slides.html`. Navigare: sageti Stanga/Dreapta, `Space`, taste `1`-`6`, `F` pentru fullscreen. |
| `tests/run.html` | **Suita de teste automate** — ruleaza scripturile produsului de 3 ori (seed 42) fara desen si afiseaza PASS/FAIL pe 8 verificari | Dublu-click pe `tests/run.html` -> verifica **PASS: 8 / 8** (alarma falsa 12:32, turnuri, schimb baterie, om cazut 14:02, medici 7 min, rezolvat, fara NaN, 3 rulari identice). |

---

## Harta fisierelor si fluxul de date

Toate scripturile clasice impart un singur obiect global `window.Festival` si ruleaza intr-o bucla unica (`10 pasi/s`) in ordinea de incarcare:

```text
lume.js -> risc.js -> drona.js -> camera.js -> decor.js -> dispecerat.js
```

| Fisier | Ce face |
|---|---|
| `lume.js` | Creeaza `window.Festival`, harta (scena, baruri, umbra, cort medical, docuri), 100.000 oameni (1.500 puncte, scara 1:3), generatorul aleator cu `SEED: 42`, ceasul zilei (`120x`, 12:00-15:00 in 90 s), scenariul si deplasarea echipajelor SMURD. |
| `risc.js` | Grila 20 x 12 (celule 30 x 30 m reali), formula WBGT + scor de risc (`50% caldura + 30% densitate + 20% stationare`), amplasarea matematica **greedy max-coverage** a celor 10 turnuri, ciclurile de ceata, regula anti-strivire (`>3 oameni/m2` -> `Deschideti culoar`) si detectia persoanelor cazute (`>=3 min` nemiscat, scor `>=40`). |
| `drona.js` | Flota de 6 drone active + 2 rezerve in docuri, sweep boustrophedon pe 6 sectoare, doar peste multimea din fiecare (zonele de public + celulele dense, replanificat la 10 min sim, 6 m in interiorul gardului, ocolind scena si cortul), schimb din zbor la 30% baterie (si fallback cu largirea vecinilor), `Festival.acoperire` = % din multime vazuta (medie ~99,8%, minim 96%) si `Festival.flota`. |
| `camera.js` | Cele 4 vederi (Ansamblu, Urmarire, Vedere drona, Termic), zoom/pan cu mouse-ul si regizorul automat pentru `?auto=1`. |
| `decor.js` | Grafica hartii de festival (zi/noapte), stratul de caldura, cifrele de densitate, picaturile de ceata, sectoarele, pinii cu inel de baterie si bannerul de protocol activ. |
| `dispecerat.js` | Antetul, panoul cu filele Drone / Zone / Echipaje / Incidente, apelul de urgenta cu livestream si sonerie, farul luminos/sonor (Web Audio), jurnalul si trimiterea semnalelor prin `BroadcastChannel` + `ntfy.sh`. |
| `stil.css` | Aspectul luminos tip aplicatie de localizare (carduri rotunjite, font `system-ui`, butoane mari lizibile de la 3 m). |
| `raport.js`, `raport.css` | Simulare headless (fara desen) si randarea raportului zilnic cu grafic canvas si CSS de print A4. |
| `ecran.js`, `ecran.css` | Logica si stilul ecranului LED 16:9 de langa scena. |
| `prezentare.css` | Stilul paginii de start pentru juriu. |
| `docs/` | Documentatie: `EXPLAINED.md`, `cum-functioneaza.md`, `jury-qa.md`, `review.md`, `video-plan.md`, `video-script.md`, `submit.md`. |

---

## Scriptul demo (90 s, seed 42)

1. **0-15 s:** 6 drone decoleaza din docuri pe benzi; 10 turnuri sunt plasate matematic; acoperire continua.
2. **15-35 s (`12:32`):** Persoana pe patura in soare -> D2 verifica -> apel live -> **Alarma falsa** (omul de la umbra nu genereaza alerta).
3. **35-45 s (`13:00`):** Bar 1 intra in rosu (densitate sigura) -> turnul porneste ceata si raceste cu 3 C.
4. **45-52 s (`13:31`):** Fata scenei depaseste 3 oameni/m2 -> fara ceata -> **Deschideti culoar**, multimea se raspandeste.
5. **52-60 s (`13:48`):** D2 scade la pragul de baterie -> rezerva D7 preia Sectorul 2 din zbor, acoperirea ramane continua.
6. **60-90 s (`14:02`):** Persoana cazuta langa Bar 2 -> D6 ajunge in ~1 min -> **Confirma** -> far rosu/albastru + beep -> SMURD 1 ajunge in **7 min** -> **Rezolvat**.

---

## Disclosure (transparenta HACKSTAGE)

- **Librarii externe:** `index.html` foloseste **niciuna** (HTML, CSS si JavaScript pur, scripturi clasice, fara npm, fara bundler). `harta.html` (harta 3D) foloseste **MapLibre GL JS 5.24.1** (BSD-3-Clause), copiat local in `assets/vendor/maplibre/` (merge fara internet), si iconite **Lucide** (ISC) inline. Fontul **Inter** (SIL Open Font License 1.1) e copiat local in `assets/fonts/`.
- **Servicii externe:** `ntfy.sh` (relay public gratuit, fara cont si fara cheie API) folosit optional doar pentru a transmite semnalele simulate intre `index.html`, `telefon.html` si `ecran.html`. Nu exista chei API in cod sau in commit-uri.
- **Unelte AI folosite (pe roluri):**
  - **Claude Code (Builder A & Builder B + Mastermind):** dezvoltare `lume.js`, `risc.js`, `camera.js`, `decor.js`, `drona.js`, `dispecerat.js`, `stil.css`, `telefon.html` si planificare/coordonare.
  - **Gemini / Antigravity:** review tehnic (`docs/review.md`), suita de teste (`tests/run.html`), paginile auxiliare (`raport.*`, `ecran.*`, `prezentare.*`, `slides.html`), documentatie (`README.md`, `docs/jury-qa.md`, `docs/cum-functioneaza.md`, `docs/video-script.md`, `docs/submit.md`).
  - **Codex:** suport documentatie si revizuire.
  - **Gemini App (Veo):** generare clipuri scurte b-roll pentru videoclipul de prezentare.
- **Media generata cu AI:** toate secventele video Veo sunt etichetate vizibil **"Generat cu AI (Veo)"**; demonstratia produsului este inregistrare reala din browser.
- **Date si confidentialitate:** toate datele din simulare sunt fictive (fara fete, voci, nume reale sau muzica terti). Cifrele de context si hardware provin din surse publice documentate (DJI Dock 3 + Matrice 4TD: 54 min zbor lab, 27 min incarcare 15-95%, termic 640x512, IP55; tun ceata ~30 m / ~4.600 m2; estimare ~7 drone + 7 docuri per 10 ha).
- **Skill-uri si agenti:** creditele open-source (MIT) sunt listate in `.claude/CREDITS.md`.
