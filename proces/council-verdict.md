# Council Verdict: Audit UI & Site Live (Festival Guardian)

**Obiect evaluat:** `proces/audit-ui.md` (12 dec, ~20:00) + inspectie directa in Chrome pe site-ul live `https://darius556.github.io/festival-guardian/harta.html` (versiune live `?v=2110`, testat la `1440x900`, `1280x800` si `telefon.html` la `390x844`, 0 erori in consola, 0 redesenari MapLibre in 2,5 s pe pauza), plus paginile `telefon.html`, `qr.html`, `prezentare.html`, `slides.html`, `raport.html` si `index.html`.
**Metoda:** `.claude/skills/council` (rubrica HACKSTAGE: Impact 30, Functionalitate 25, Originalitate 20, Aplicabilitate 15, Prezentare 10; total 100) + cei 5 consilieri ceruti (**UX**, **Design vizual**, **Jurat hackathon**, **Operator SMURD**, **CEO festival**).

---

## 0. Delta fata de proces/audit-ui.md: ce e deja reparat live vs. ce e inca rupt live

Inspectia pe site-ul live (`?v=2110`) arata ca o parte importanta din problemele din `proces/audit-ui.md` au fost deja rezolvate si publicate, dar au aparut si **3 defecte vizuale majore noi** vizibile direct pe ecran in timpul simularii:

- **Deja reparat live:** LED-uri scena statice (`0` redesenari MapLibre pe pauza); buton `Porneste demo` centrat; buton `Deschide aplicatia echipajului` retrogradat in secundar cu contur; modal `Investigheaza` cu **TERMIC + OPTIC side-by-side** si zoom; card alerta compact (o singura imagine); drone in doc afisate ca puncte albastre curate fara 8 etichete suprapuse; chip `Tot` eliminat; `prezentare.html` trecut pe tema inchisa `ui-spec` cu link `harta.html?prezentare=1` si Disclosure corect; `telefon.html` centrat impecabil pe `390x844` (`scrollW = 390`).
- **Inca rupt / nou descoperit live (critic):**
  1. **Coliziune `ANALIZA` peste `FLOTA` (stanga):** cand apare Jurnalul jos-stanga, cardul `ANALIZA` urca si acopera `Urmariti pe telefon` la `1440x900`, iar la `1280x800` (proiector / MacBook) acopera inclusiv randul `D8` si `Turnuri` din `FLOTA`.
  2. **Avalansa de etichete `Racire activa T1..T10` peste `ESTIMARE MULTIME`:** la `13:50-14:07`, 3-5 panouri verzi/gri (`Racire activa T1, T3, T5, T6, T7, T9, T10`) se calca intre ele si acopera complet poligonul/numarul rosu `ESTIMARE MULTIME 5.467 oameni / Densitate mare`.
  3. **Neconcordanta ID drona + baterie in cardul de alerta:** cand sunt 2 alerte active simultan (`A1` pe `D2` si `A4` pe `D3` / `D6`), titlul cardului si badge-ul rosu afiseaza `Drona D3` / `LIVE D3` (sau `D6`), dar canvas-ul termic dedesubt deseneaza HUD-ul primei drone (`D2 IR 640x512`, baterie `24%` in loc de `57%`, sau `D3` in loc de `D6`).

---

## 1. Evaluare pe functii - cei 5 consilieri

### F1. Harta 3D MapLibre, scena 3D, teren, performanta si pornire (`harta.html`, `scena3d.js`)
- **UX:** Pornirea e clara (`Porneste demo` singurul CTA albastru, centrat dreapta-jos), iar pauza nu mai ingheata laptopul (`0` redesenari in 2,5 s dupa oprirea animatiei LED). Ramane riscul de 3-7 fps pe placi Intel UHD vechi (nota din `audit-ui.md`) - trebuie rulat demo-ul pe Mac M1 sau GPU NVIDIA.
- **Design vizual:** Paleta intunecata calma, scene 3D cu ecrane LED statice (`#7B3CFF`, `#2F6BFF`, `#E0389A`), roata panoramica si punctele curate ale celor 8 drone in doc dau un prim cadru profesional. Terenul dintre alei e usor plat, dar suficient de sobru incat caldura si alertele sa iasa in evidenta.
- **Jurat hackathon:** Mare plus la Originalitate (+3) si Prezentare (+2) fata de prototipurile 2D; dar daca ruleaza in 5 fps pe un laptop slab in fata lui **Dan Oros (Google)**, impresia de produs cade instant (-3 Functionalitate).
- **Operator SMURD:** Orientarea spatiala (Scena A, baruri, cort medical, alei) se intelege in sub 3 secunde; lipsa animatiilor inutile pe pauza reduce oboseala vizuala.
- **CEO festival:** Harta seamana cu un perimetru real tip Beach, Please! / Untold - **Andrei Selaru** isi recunoaste imediat configuratia cu scena principala, scene secundare si zone de baruri.

### F2. Harta de risc termic, turnuri de ceata si zona prea densa (`> 3 oameni/m2`)
- **UX:** Mecanismul "drona scaneaza -> zona se coloreaza dupa risc -> turnul turcoaz raceste" este foarte clar la `12:59`. In schimb, la `13:50-14:07`, 5 etichete simultan `Racire activa T5..T10` se suprapun haotic fix peste centrul hartii si acopera `ESTIMARE MULTIME`, blocand citirea exacta a pericolului principal.
- **Design vizual:** Gradientul termic albastru -> verde -> galben -> rosu si cercurile turcoaz de ceata arata excelent si respecta separarea cromatica din `ui-spec.md`. Suprapunerea celor 5 casete flotante `Racire activa` este insa cea mai mare pata vizuala de pe harta live in acest moment.
- **Jurat hackathon:** Regula "nu stropim cu ceata intr-o strivire > 3/m2" + `WBGT 33.4 -> 30.4 C, Risc 83 -> 76` adauga +2 Impact si +2 Aplicabilitate; dar daca etichetele de ceata acopera `5.467 oameni - Densitate mare`, juriul rateaza exact punctul culminant.
- **Operator SMURD:** In teren, alerta de strivire (`Densitate mare`) are prioritate absoluta peste informatia ca un turn raceste - eticheta de densitate trebuie sa fie mereu deasupra (`z-index`) si maxim 1-2 etichete de racire vizibile simultan.
- **CEO festival:** Dovada vizuala ca sistemul previne atat lesinurile de caldura cat si strivirile in fata scenei este argumentul principal de siguranta pentru organizator si asiguratori.

### F3. Modele 3D drone, ambulanta 3D si traseul echipajului (`modele3d.js`)
- **UX:** Dronele in doc nu mai au 8 etichete suprapuse pe ecranul initial (fix excelent!). Dupa `Confirma`, `SMURD 1` apare `In misiune, 396 m` in cardul dreapta-sus, dar pe harta de ansamblu ambulanta alba 3D este greu de observat rapid printre zonele colorate si fara linie de traseu evidenta.
- **Design vizual:** Modelele 3D detaliate ale dronelor si ambulanta alba cu dunga rosie si girofar arata bine la zoom; la overview, etichetele `D1..D8` sunt lizibile, dar ambulantei ii lipseste o eticheta scurta `SMURD 1` si un traseu discret care sa lege cortul de pacient.
- **Jurat hackathon:** Bucla vizuala completa (drona coboara ca far rosu/albastru -> ambulanta 3D pleaca din cort spre tinta) ridica Prezentarea cu +2 daca juriul o vede din prima fara sa o caute cu degetul pe ecran.
- **Operator SMURD:** E vital sa vada dintr-o privire unde este echipajul in miscare fata de drona-far si cat mai are pana la pacient.
- **CEO festival:** Arata ca nu e doar un "radar pe harta", ci coordonare reala intre aer (drona) si sol (echipajul medical).

### F4. Pastila de status, Flota (stanga-sus), Analiza si Jurnal (stanga-jos)
- **UX:** Defect major pe live: odata ce apar liniile in Jurnal (stanga-jos), cardul `ANALIZA` impinge in sus si **se suprapune peste cardul `FLOTA`** (acopera `Urmariti pe telefon` la `1440x900` si acopera `D8` + `Turnuri` la `1280x800`). In plus, in `FLOTA` inca sta textul crud `darius556.github.io/festival-guardian/telefon.html` rupt pe doua randuri, iar `ANALIZA` ramane deschis in timpul alertei.
- **Design vizual:** Pastila de sus cu `tabular-nums` (`13:50 | 32,9 C | WBGT 31,4 | ACOPERIRE 100% | 8/8 DRONE`) si barele colorate de baterie sunt curate si sobre. Dublarea brandului `Festival Guardian` (atat in pastila de sus cat si sub logo in `FLOTA` la `1440x900`) si coliziunea dintre `FLOTA` si `ANALIZA` strica alinierea de control-room.
- **Jurat hackathon:** Pe un laptop de prezentare `1280x800` sau proiector, un card care acopera alt card (`ANALIZA` peste `D8`) sare imediat in ochii lui **Dan Oros (Google)** ca bug de layout (-1 Prezentare, -1 Functionalitate).
- **Operator SMURD:** In timpul unei alerte de persoana cazuta, operatorul nu are nevoie de graficul istoric `TREND DENSITATE` deschis - vrea coloana stanga libera sa vada bateriile dronelor (mai ales cand `D2` scade la `17% Se intoarce`).
- **CEO festival:** Metricii `Ora de varf (13:45, 8,1 oameni/m2)` si `Total vizitatori 100.000` sunt valorosi comercial, dar trebuie sa arate impecabil, stransi intr-un card care nu calca niciodata peste Flota.

### F5. Cardul Echipaj SMURD (dreapta-sus) + Card Alerta + Modal `Investigheaza` (`investigatie.js`)
- **UX:** Progres mare: `Deschide aplicatia echipajului` este acum buton secundar cu contur (nu mai concureaza cu `Porneste demo`), cardul de alerta este compact (o singura imagine + buton rosu `Investigheaza`), iar modalul mare afiseaza **TERMIC si OPTIC side-by-side** cu zoom. **Bug critic gasit live:** cand exista o alerta mai veche nepreluata (`D2`), cardul arata `Drona D3 / LIVE D3` (sau `D6`), dar canvas-ul termic din interior arata HUD-ul `D2 IR 640x512` si bateria `24%` (in loc de `D3` / `57%`)! De asemenea, drona ramane blocata pe o alerta neconfirmata pana la epuizarea bateriei (`D2` cade la `17% Se intoarce` in live).
- **Design vizual:** Modalul `Investigheaza` arata serios si credibil (termic ironbow + optic unul langa altul, butoane mari `Confirma` / `Alarma falsa` jos-dreapta). Containerul negru din jurul celor doua camere are benzi negre sus/jos prea inalte (spatiu gol), iar controlul `- x1.0 +` pare pierdut in coltul stanga-jos.
- **Jurat hackathon:** Modalul side-by-side Termic + Optic rezolva complet contradictia din auditul anterior si devine piesa de rezistenta pentru **Google** si **Beach, Please!** (+2 Functionalitate, +1 Originalitate), dar neconcordanta `LIVE D3` vs `D2 IR 640x512` poate fi observata de un jurat atent si arata ca datele sunt desincronizate.
- **Operator SMURD:** Compararea simultana Termic + Optic cu zoom cu rotita este exact fluxul real de confirmare pentru a separa un lesin de o patura la soare. Timeout-ul / eliberarea automata a dronei cand bateria scade sub 25% e obligatoriu operational.
- **CEO festival:** Mesajul "AI-ul doar semnaleaza, operatorul vede ambele camere si decide" elimina din start frica de alarme false sau automatizare iresponsabila.

### F6. Controalele de jos-centru (Perspective + Vederi + Termic)
- **UX:** Eliminarea lui `Tot` a scos duplicatul direct cu `Ansamblu`, dar au ramas tot **doua bare plutitoare suprapuse** jos-centru (`Scena A | Scena B | Scena C | Baruri | De sus | rotire` peste `Ansamblu | Urmarire | Drona | Termic`). In modul `Termic` din `audit-ui.md`, diferenta vizuala fata de normal este inca modesta.
- **Design vizual:** Doua capsule paralele mananca ~100 px vertical peste marginea Scenei A, mai ales la `1280x800`. Un rand unic sau ascunderea barei de perspective in `?prezentare=1` ar lasa harta mult mai aerisita.
- **Jurat hackathon:** Mai putine butoane pe ecran = impresie de produs mai rafinat; la 3 minute de pitch oricum se folosesc doar `Ansamblu`, `Urmarire`, `Termic` si shortcut-urile `Shift+1..6`.
- **Operator SMURD:** Vrea acces rapid la `Ansamblu`, `Urmarire`, `Drona`, `Termic`, fara 7 butoane turistice deasupra lor.
- **CEO festival:** Salturile `Scena A / B / C` sunt placute cand se joaca singur cu demo-ul dupa pitch, deci merita pastrate compact, nu sterse complet.

### F7. Ecosistemul multi-pagina (`telefon.html`, `qr.html`, `echipaj.html`, `raport.html`, `prezentare.html`, `slides.html`, `index.html`, `film.html`)
- **UX:**
  - `telefon.html` (`390x844`): **reparat excelent** - perfect centrat, zero scroll orizontal, logo clar, buton mare albastru `Activeaza`.
  - `qr.html`: arata curat pe tema inchisa, **DAR pasul 2 spune `2 Apasa Start`**, in timp ce butonul de pe `telefon.html` se cheama **`Activeaza`** - frictiune inutila fix cand juratul scaneaza afisul!
  - `prezentare.html`: **reparat excelent** - tema inchisa unitara cu `harta.html`, CTA principal spre `harta.html?prezentare=1`, Disclosure corect cu MapLibre 5.24.1 si qrcode-generator 1.4.4.
  - `index.html`: **inca este consola veche 2D (fundal albastru-inchis `#070F20`)** si este pagina implicita la `https://darius556.github.io/festival-guardian/`! Oricine taie `harta.html` din URL cade in versiunea veche 2D.
  - `slides.html`: stil unitar, 8 slide-uri curate, **DAR Slide 1 inca are cifra `20 participanti spitalizati`** fara sursa verificata langa `Untold 2016: 35 spitalizati`.
  - `raport.html`: tema inchisa solida, cifre clare (`100.000`, `2,5 min`), gata de PDF; merita logo-ul mic in antet.
- **Design vizual:** Odata cu refacerea `prezentare.html`, intreaga suita (`harta`, `telefon`, `qr`, `raport`, `slides`, `prezentare`) are acum un limbaj vizual unitar (`#0B0D10` + `#0A84FF`) - singura exceptie stridenta ramasa este `index.html` (vechiul UI 2D).
- **Jurat hackathon:** **Andrei Pitis (Genezio)** si organizatorii pot testa URL-ul radacina al GitHub Pages (`.../festival-guardian/`); daca vad vechea interfata 2D in loc de harta 3D, pierdem din start -2 la Prezentare. La fel, o cifra fara sursa in Slide 1 (`20 spitalizati`) poate declansa o intrebare incomoda de la **Beach, Please!**.
- **Operator SMURD:** `telefon.html` si `echipaj.html` (de verificat 1x pe telefon fizic inainte de 20:00) inchid credibil legatura dispecerat <-> teren.
- **CEO festival:** `raport.html` cu costuri reale pe bilet (`~0,24 EUR`) + `slides.html` + `prezentare.html` dau impresia unui startup gata de pilot platit in 2027, nu a unui proiect de weekend.

---

## 2. Sinteza Consiliului (.claude/skills/council) & Verdict

- **Judecatorul (Rubrica HACKSTAGE):**
  - **Scor estimat live acum (`?v=2110`):** Impact 27/30, Functionalitate 22/25, Originalitate 18/20, Aplicabilitate 13/15, Prezentare 8/10 = **88 / 100** (in crestere de la 85/100 dupa fixurile deja publicate: LED statice, Investigheaza Termic+Optic, prezentare dark, telefon centrat, Start centrat).
  - **Score delta dupa fixurile P0/P1 de mai jos:** Impact +1, Functionalitate +2, Originalitate +1, Aplicabilitate +1, Prezentare +2 -> **95 / 100** (plafon de finalist / podium).
- **Jurati cheie din sala:**
  - **Andrei Selaru (Beach, Please!):** il castiga harta 3D cu densitatea in fata scenei + regula "fara ceata peste 3/m2" + `raport.html` cu dimensionare si cost pe bilet. Risc: sa nu vada `20 spitalizati` fara sursa in Slide 1.
  - **Dan Oros (Google):** il castiga fluiditatea pe GPU bun, lipsa bug-urilor de suprapunere (`ANALIZA` peste `FLOTA`, `Racire activa` peste `ESTIMARE MULTIME`), si sinceritatea fluxului `human-in-the-loop` (Termic + Optic in `Investigheaza`).
  - **Andrei Pitis (Genezio):** il castiga arhitectura curata fara bloat, faza 1 aplicabila legal imediat (camere fixe + ceata) si unit economics (`~0,24 EUR/bilet`).
  - **Global Records / The Motans:** ii castiga momentul emotional cand telefonul juratului suna in mana lui si ambulanta 3D porneste spre persoana cazuta.
- **Contrarianul (cele 3 moduri reale prin care putem pica pe scena):**
  1. **Lag de 3-7 fps pe Intel UHD** daca se prezinta de pe un laptop fara GPU dedicat sau fara pagina pre-deschisa (cel mai mare risc tehnic).
  2. **Ecran aglomerat la minutul 2 (`13:50-14:07`):** 5 etichete `Racire activa` ingroapa `ESTIMARE MULTIME`, `ANALIZA` calca peste `FLOTA` pe `1280x800`, iar cardul de alerta arata `LIVE D3` peste HUD `D2`.
  3. **Intrare gresita / frictiune pe telefon:** juratul scaneaza QR-ul care zice `Apasa Start` cand butonul zice `Activeaza`, sau deschide radacina `.../festival-guardian/` si pica pe vechea pagina 2D `index.html`.
- **Executantul (incadrare pana la 19:30 / 20:00 draft):**
  - Toate cele 5 fixuri **P0** sunt chirurgicale (15-25 min fiecare, sub 90 min cumulat in paralel intre Claude Darius, Claude Martin si Gemini) si nu adauga nicio functie noua - doar curata coliziuni si sincronizeaza texte.
- **Delusional mode:**
  - **Taie 50%:** in `?prezentare=1`, ascunde complet `ANALIZA`, `JURNAL`, `ECHIPAJ` si bara de sus a perspectivelor (`Scena A..De sus`), si limiteaza etichetele `Racire activa` la maxim 1-2 simultan (niciodata peste `ESTIMARE MULTIME`). Pe ecran raman doar: harta 3D curata, `FLOTA`, pastila de status si cardul de alerta / `Investigheaza`.
  - **Versiunea 1000% a momentului pe care il vede juriul:** in `?prezentare=1`, la `Shift+6`, telefonul juratului suna in mana lui exact cand camera coboara lin pe drona, apare `Investigheaza` cu Termic + Optic impecabil sincronizate, operatorul da zoom 4x si apasa `Confirma`, drona clipeste rosu/albastru, iar ambulanta `SMURD 1` pleaca pe traseu vizibil luminos pana la pacient.

### Verdict
- **Verdict:** **GO (gata de prezentare dupa 5 fixuri chirurgicale P0 de layout si sincronizare, fara functii noi).**
- **Score delta:** Impact +1, Functionalitate +2, Originalitate +1, Aplicabilitate +1, Prezentare +2 (**88 -> 95 / 100**).
- **Do (urgent inainte de 19:30):**
  1. Rezolva suprapunerea `ANALIZA` peste `FLOTA` + ascunde `ANALIZA`/`JURNAL` cand apare alerta (Claude Martin, 20 min).
  2. Limiteaza etichetele `Racire activa` (max 1-2 vizibile, niciodata peste `ESTIMARE MULTIME`) + sincronizeaza ID/baterie drona in canvas-ul alertei cu drona din titlu (Claude Darius, 25 min).
  3. Redirect `index.html` -> `harta.html` (sau banner mare), aliniaza `qr.html` (`Apasa Activeaza`) cu `telefon.html` si scoate `20 spitalizati` fara sursa din `slides.html` (Gemini / Claude Darius, 15 min).
- **Cut:** fara textura pe sol, fara functii noi in simulare, fara redeschiderea UI-ului 2D vechi.

---

## 3. Lista prioritizata de imbunatatiri vizuale (cu proprietar)

| Prioritate | Imbunatatire concreta (verificata pe live `?v=2110`) | Fisier(e) | Proprietar | De ce conteaza |
|---|---|---|---|---|
| **P0** | **Opreste coliziunea `ANALIZA` peste `FLOTA`:** fa coloana stanga un flex vertical curat (sau colapseaza implicit `ANALIZA` si ascunde `ANALIZA` + `JURNAL` cat timp exista o alerta activa), ca `D8`, `Turnuri` si josul `FLOTA` sa nu mai fie acoperite niciodata pe `1280x800` / `1440x900`. | `harta.css`, `harta-ui.js` | **Claude Martin** | Defect vizual evident live pe ambele rezolutii (acopera `D8` pe laptop `1280x800`). |
| **P0** | **Decongestioneaza etichetele `Racire activa` peste `ESTIMARE MULTIME`:** afiseaza eticheta de racire doar pentru 1-2 turnuri relevante (ex. cel mai fierbinte / cel mai recent pornit, sau eticheta compacta pe 1 rand) si da `z-index` superior panoului rosu `ESTIMARE MULTIME`, ca sa nu mai fie ingropat de 5 cutii suprapuse. | `harta.js`, `harta-markeri.css` | **Claude Darius** | La `13:50-14:07` live, 5 cutii `Racire activa` ascund complet alerta de strivire din centrul hartii. |
| **P0** | **Sincronizeaza drona din canvas-ul cardului de alerta cu titlul cardului:** canvas-ul camerei din cardul de alerta trebuie sa foloseasca aceeasi alerta/drona ca antetul (`LIVE D3` -> `D3 IR 640x512` + bateria lui `D3`, nu a lui `D2`). | `harta-ui.js` / `dispecerat.js` | **Claude Martin** + **Claude Darius** | Elimina o inconsistenta live vizibila (`LIVE D3` cu `D2 IR 640x512` si `24%` in loc de `57%`). |
| **P0** | **Aliniaza `qr.html` (`Apasa Activeaza`), curata `slides.html` (scoate `20 spitalizati` fara sursa) si pune redirect / link clar din `index.html` spre `harta.html`.** | `qr.html`, `slides.html`, `index.html` | **Gemini** (`qr.html`, `slides.html`) + **Claude Darius** (`index.html`) | Evita confuzia juratului la scanare, intrebarile pe cifre nesustinute si aterizarea pe vechiul 2D din URL-ul radacina. |
| **P0** | **Testeaza demo-ul 3x pe Mac M1 sau Chrome cu GPU NVIDIA (nu Intel UHD)** si verifica `drona.js` sa elibereze / paseze o alerta neconfirmata inainte ca drona sa moara de baterie (`< 25%`). | `drona.js` + setup laptop demo | **Claude Martin** + **Darius** | Elimina riscul #1 de scena (lag 3-7 fps si drona ramasa blocata pana la `17%`). |
| **P1** | **Scoate dublarea `Festival Guardian` din pastila sus-centru + inlocuieste URL-ul rupt din `FLOTA` cu link curat `QR telefon` (`qr.html`).** | `harta.css`, `harta-ui.js` | **Claude Martin** | Curata coloana stanga si elibereaza ~45 px vertical in `FLOTA` pe `1440x900`. |
| **P1** | **Unifica / ascunde a doua bara de jos-centru in `?prezentare=1`:** pastreaza jos-centru un singur rand (`Ansamblu | Urmarire | Drona | Termic`) in modul prezentare, iar chip-urile `Scena A..De sus` afiseaza-le compact sau la cerere. | `harta.js`, `harta-markeri.css` | **Claude Darius** | Recupereaza ~50 px peste Scena A si intareste senzatia de produs minimalist. |
| **P1** | **Strangere spatiu mort in modalul `Investigheaza`:** ajusteaza inaltimea containerului negru al celor doua canvas-uri Termic/Optic si centreaza discret bara de zoom `- x1.0 +` intre imagini si butoanele de decizie. | `investigatie.js`, `harta-markeri.css` | **Claude Darius** | Face modalul 70% sa arate ca o consola DJI/FLIR fara benzi negre goale sus/jos. |
| **P1** | **Eticheta `SMURD 1` + linie vizibila de traseu pentru ambulanta 3D** cand echipajul este in misiune spre pacient, ca sa sara imediat in ochi din vederea de ansamblu. | `modele3d.js` | **Gemini** | Face finalul povestii (Confirma -> Ambulanta pleaca -> Rezolvat) instant lizibil de la 3 m pe proiector. |
| **P2** | **Mod `Termic` mai dramatic pe harta + logo in antetul `raport.html` + actualizare capturi in `README.md`** (dupa fixurile P0/P1, cu captura modal `Investigheaza` Termic+Optic). | `harta.js`, `raport.html`, `README.md`, `assets/capturi/` | **Claude Darius** + **Gemini** | Finisaj final pentru prezentarea de maine dimineata (doar dupa ce P0/P1 sunt blocate). |

---

## 4. Cum aratam fata de alte echipe si ce ne da "wow" in 3 minute

### Fata de celelalte echipe din hackathon
- **Media intr-un hackathon (75-80% din echipe):** un slide deck frumos, un prototip Figma sau un wrapper subtire peste un LLM (chat / formular + 2 grafice statice), care depinde de internet, de o cheie API si pica la prima intrebare despre operare reala sau lege.
- **Unde suntem noi cu 2 clase peste medie:**
  1. **Ecosistem real, multi-ecran, 100% functional offline:** harta 3D MapLibre cu scene, multime, camp termic live, 8 drone 3D si ambulanta 3D (`harta.html`), telefon care suna in mana juratului (`telefon.html`), aplicatie de teren (`echipaj.html`), afis QR printabil (`qr.html`) si raport PDF pentru organizator (`raport.html`).
  2. **Estetica sobra de dispecerat real:** paleta `#0B0D10`, zero "neon AI / joc video", zero diacritice stricate, cu un flux coerent de la prima deschidere pana la raportul final.
  3. **Credibilitate operationala si de business rara la un hackathon:** cifre reale verificate (DJI Dock 3 + Matrice 4TD, Beach, Please! 2024, cost `~0,24 EUR/bilet`), regula anti-strivire (`fara ceata > 3/m2`), decizie strict umana (`human-in-the-loop`), lansare in 2 faze fara blocaj AACR si analiza onesta de securitate (NDSS 2023, parasuta AVSS, vant 12 m/s).

### Cele 3 momente care dau "wow" in 3 minute la masa juriului
1. **Minutul 0:20 - Telefonul juratului devine parte din demo:** juratul scaneaza afisul A4 `qr.html` si tine propriul telefon in mana. La momentul alertei (`Shift+6`), **telefonul juratului suna si vibreaza live** exact cand drona opreste deasupra persoanei cazute. Din 20 de echipe, juriul isi va aminti garantat echipa al carei produs le-a sunat in mana.
2. **Minutul 1:30 - Inteligenta operationala "fara ceata in strivire":** pe harta 3D, turnurile turcoaz pornesc la bar si racoresc zona vizibil cu cifre (`WBGT -3 C`), dar in fata Scenei A densitatea trece de 3/m2 -> ceata este blocata automat si apare alerta rosie `Deschideti culoar`. Asta le arata instant lui **Andrei Selaru** si **Global Records** ca intelegem siguranta multimilor, nu doar drone.
3. **Minutul 2:15 - Bucla completa in 20 de secunde (`Investigheaza` Termic+Optic -> `Confirma` -> Far 3D + Ambulanta 3D):** deschidem modalul pe 70% din ecran, comparam live camera termica (zoom 4x) cu cea optica, apasam **Confirma** -> drona 3D coboara si clipeste rosu/albastru ca far cu beep, iar ambulanta 3D iese din cort si inchide interventia, urmata imediat de cifra de `~0,24 EUR/bilet` din `raport.html`.
