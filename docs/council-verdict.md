# Council Verdict: Audit UI & UX pe harta.html live

**Obiect evaluat:** site-ul live `https://darius556.github.io/festival-guardian/harta.html` (inspectat vizual in Chrome la `1440x900` si `1280x800`), impreuna cu `docs/ui-spec.md`, `harta.html`, `harta.css`, `harta-markeri.css`, `harta-ui.js`, `harta.js`, `investigatie.js`, `scena3d.js` si `modele3d.js`.
**Nota:** `docs/audit-ui.md` nu exista in repo la momentul rularii consiliului (12 dec, 18:35); analiza reflecta starea reala de pe GitHub Pages (`?v=1945`).
**Rubrica HACKSTAGE:** Impact 30, Functionalitate 25, Originalitate 20, Aplicabilitate 15, Prezentare 10 (total 100).

---

## 1. Evaluare pe functii - cei 5 consilieri

### F1. Prima impresie si pornirea demo-ului (`#start`, ecran initial `12:00`)
- **UX:** Butonul **Porneste demo** este mic si ascuns in coltul dreapta-jos, cu un gol negru in jumatatea stanga a capsulei (coliziune CSS intre `harta-markeri.css` si `harta.css`, unde `harta.css` se incarca dupa si suprascrie `width: 112px`). In contrast, butonul albastru gigant **Deschide aplicatia echipajului** din dreapta-sus fura toata atentia la prima deschidere.
- **Design vizual:** La `12:00` inainte de Start, 8 inele albastre (`D1..D8`) se suprapun in doc si harta pare aproape goala; titlul `Festival Guardian` apare de doua ori simultan (in cardul Flota sub logo si in pastila de sus).
- **Jurat hackathon:** Un jurat care deschide linkul live singur in browser vede `0/8 DRONE`, `ACOPERIRE 0%` si apasa instinctiv butonul mare albastru din dreapta-sus in loc de **Porneste demo** (-2 puncte la Prezentare / Functionalitate perceputa).
- **Operator SMURD:** Starea de pauza initiala cu indicator galben este corecta operational, dar eticheta `Porneste demo` ar trebui sa fie imposibil de ratat cand simularea nu ruleaza.
- **CEO festival:** Emblema cu scutul si logo-ul din cardul Flota arata serios si credibil, dar dublarea brandului si capsula descentrata din dreapta-jos scad impresia de produs finisat.

### F2. Harta 3D MapLibre, scena 3D, modele 3D drone/ambulanta si harta termica
- **UX:** Harta full-bleed cu inclinare 55 grade, rotire libera si zoom fluid se simte ca un produs real de control-room; campul vizual punctat al fiecarei drone care "picteaza" caldura face mecanismul imediat de inteles fara explicatii.
- **Design vizual:** Paleta intunecata calma (`#0B0D10`, parc verde-grafit, perete LED discret la Scena A, ceata turcoaz distincta de albastrul dronelor) respecta excelent `ui-spec.md`. Drona 3D detaliata + ambulanta alba cu dunga rosie si girofar albastru arata foarte bine la apropiere; la ansamblu, inelele albastre cu etichete `D1..D8` raman clare.
- **Jurat hackathon:** Acesta este cel mai mare diferentiator al proiectului (+4 Originalitate, +3 Prezentare): arata a software real gen DJI FlightHub 2 / Apple Maps, nu a prototip de hackathon pe canvas 2D.
- **Operator SMURD:** Distinctia cromatica este sanatoasa (albastru = flota, turcoaz = ceata, rosu = alerta/SMURD/strivire). Cand o drona devine far, pulsul rosu/albastru sare imediat in ochi.
- **CEO festival:** Layout-ul tip parc cu 3 scene, roata panoramica, food court si alei seamana cu harta reala a unui festival mare - organizatorul isi recunoaste imediat terenul.

### F3. Pastila de status (sus-centru) si cardul Flota (stanga-sus) + QR telefon
- **UX:** Click pe orice rand din Flota muta camera pe drona respectiva - interactiune naturala. In schimb, sectiunea `Urmariti pe telefon` din josul cardului Flota arata un URL lung rupt pe doua randuri, fara imagine QR (`qr.png` lipseste, desi avem `qr.html`), consumand spatiu vertical pretios.
- **Design vizual:** Cifrele cu `tabular-nums`, barele de baterie de 4 px (verde/galben/rosu) si pastila de sticla sus-centru sunt foarte curate. Pe `1440x900`, `Festival Guardian` din pastila este redundant cu logo-ul mare din Flota; pe `1280x800` se ascunde automat, ceea ce arata mult mai echilibrat.
- **Jurat hackathon:** Pastila de sus da instant cifrele de impact (`13:25 | 31,8 C | WBGT 30,2 | ACOPERIRE 100% | 6/8 DRONE`). E exact stilul de telemetrie pe care Dan Oros (Google) si Andrei Pitis (Genezio) il apreciaza.
- **Operator SMURD:** Vede dintr-o privire bateria critica (`D2` galben/rosu) si starea fiecarui aparat (`Patrulare`, `In doc`, `Far`), plus contorul `Turnuri X/10 pornite`.
- **CEO festival:** Acoperirea `99-100%` si starea flotei in timp real transmit control total si incredere.

### F4. Cardul Echipaj SMURD (dreapta-sus) si linkurile Telefon / Raport
- **UX:** In modul normal (linkul live fara `?prezentare=1`), cardul ocupa 380 px in dreapta-sus cu un buton primar albastru plin (`Deschide aplicatia echipajului`), care impinge cardul de alerta in jos si lasa mai putin loc camerelor live. Linkurile `Telefon` si `Raport` sunt utile, dar ascunse discret langa titlul `ECHIPAJ SMURD`.
- **Design vizual:** Incalca regula de ierarhie vizuala din `ui-spec.md`: exista doua CTA-uri primare albastre pline pe ecran (`Deschide aplicatia echipajului` si `Porneste demo`), iar cel secundar e de 3 ori mai mare decat cel principal.
- **Jurat hackathon:** In `?prezentare=1` cardul dispare (bine pentru prezentare live), dar cand juriul evalueaza singur linkul din README (`harta.html`), butonul mare albastru ii induce in eroare si ii trimite afara din consola.
- **Operator SMURD:** Vrea sa vada starea `SMURD 1 / SMURD 2` (`Disponibil` / `Spre pacient, 40 m`), nu un buton urias de lansat alta pagina.
- **CEO festival:** Accesul rapid la `Raport` este un plus mare pentru un CEO, dar ar trebui sa fie clar si discret in bara de sus, nu amestecat cu butonul echipajului.

### F5. Controalele jos-centru (Perspective + Vederi + Busola)
- **UX:** Avem **doua bare plutitoare suprapuse** jos-centru: `Tot | Scena A | Scena B | Scena C | Baruri | De sus | rotire` chiar deasupra `Ansamblu | Urmarire | Drona | Termic`. `Tot` si `Ansamblu` fac acelasi lucru (redundanta clara). Pe `1280x800` partea de jos devine inghesuita.
- **Design vizual:** Doua capsule paralele rup minimalismul Find My si mananca ~110 px din inaltimea hartii exact in zona Scenei A (care e jos-centru la `bearing 162`).
- **Jurat hackathon:** Juratul vede multe butoane jos si nu stie din prima care e diferenta intre `Tot` si `Ansamblu` sau intre `Scena A` si `Urmareste`.
- **Operator SMURD:** In criza are nevoie de 3 comenzi clare (`Ansamblu`, `Urmareste drona`, `Termic`), nu de 12 butoane de turism pe scene.
- **CEO festival:** Chip-urile `Scena A / B / C` sunt placute pentru a inspecta zonele festivalului, dar ar trebui pastrate compact (un singur rand sau ascunse intr-un mic comutator/colt).

### F6. Alerta Persoana cazuta + modal Investigheaza (`investigatie.js`)
- **UX:** In cardul de alerta apar ambele camere (Termic + Optic), dar butoanele `Confirma / Alarma falsa` sunt ascunse si inlocuite de un singur buton rosu `Investigheaza`. La click pe `Investigheaza`, modalul mare (70% ecran) cu zoom x1..x6 este excelent, dar **dispare imaginea optica** si apare nota *"Video live (optic) vine in faza urmatoare"* - contradictie vizuala directa intre card si modal.
- **Design vizual:** Modalul `Investigheaza` are aspect bun de statie profesionala (fundal inchis, zoom clar `x1.0..x6.0`, butoane mari 48 px jos), iar zoom-ul care pastreaza HUD-ul la scara fixa arata autentic.
- **Jurat hackathon:** Momentul `Investigheaza` + zoom pe omul culcat in paleta ironbow are potential urias de "wow" la masa juriului (mai ales pentru Google si Beach, Please!), cu conditia sa eliminam contradictia cu camera optica.
- **Operator SMURD:** Fortarea a 2 click-uri (`Investigheaza` -> `Confirma`) este buna ca sa previna click-ul accidental pe o alarma falsa, iar zoom-ul x6 ajuta real la diferentierea dintre un om care doarme pe patura si un lesin.
- **CEO festival:** Confirma vizual promisiunea centrala ("AI-ul doar semnaleaza, omul verifica si decide").

### F7. Analiza (jos-stanga), Jurnal si Zone prea dense (`> 3 oameni/m2`)
- **UX:** Cardul `Analiza` (legenda termica, `Ora de varf`, `Total vizitatori`, grafic `Trend densitate` cu linia punctata de 3/m2) porneste strans pe ecrane <= 860 px si ramane usor de ratat. Eticheta `Estimare multime: N oameni - Densitate mare` legata cu linie de poligonul rosu din fata scenei este extrem de clara.
- **Design vizual:** Jurnalul de 3 linii estompate (`opacity 1 / 0.6 / 0.35`) si toast-urile pastila de sub status respecta 100% `ui-spec.md`.
- **Jurat hackathon:** Eticheta `Estimare multime` + regula "fara ceata peste 3 oameni/m2" arata gandire reala de siguranta a multimilor (puncte tari la Impact si Aplicabilitate).
- **Operator SMURD:** Jurnalul de 3 linii e curat, nu oboseste ochiul, iar toast-urile confirma actiunile (`Turnuri pornite`, `Echipaj trimis`, `Rezolvat`).
- **CEO festival:** Cardul `Analiza` cu graficul de densitate pe 60 min si `Ora de varf` este exact genul de metric pe care un CEO de festival vrea sa-l vada live si apoi in `raport.html`.

---

## 2. Verdictul Consiliului (rubrica HACKSTAGE)

- **Verdict:** **GO CU 4 FIXURI VIZUALE CHIRURGICALE INAINTE DE PREZENTARE.** Produsul arata deja in top 5% vizual (harta 3D, scena LED, drone/ambulanta 3D, termic + Investigheaza, telefon jurat live), dar cateva frictiuni de ierarhie (butonul Start descentrat, CTA-ul albastru gigant din dreapta-sus, dubla bara de jos, contradictia optic/termic in Investigheaza) ii taie din finisaj la evaluarea pe cont propriu.
- **Scor estimat acum vs. dupa fixurile P0/P1:**
  - Acum: Impact 26/30, Functionalitate 21/25, Originalitate 18/20, Aplicabilitate 13/15, Prezentare 7/10 = **85 / 100**.
  - Dupa fixuri: **Impact +1, Functionalitate +2, Originalitate +1, Aplicabilitate 0, Prezentare +2** -> **91 / 100**.
- **Ce taiem (Cut):**
  - Scoatem butonul `Tot` (duplicat cu `Ansamblu`) sau compactam perspectivele intr-un singur rand discret.
  - Retrogradam butonul `Deschide aplicatia echipajului` din primar albastru plin in buton secundar contur (sau link compact), ca **Porneste demo** sa fie singurul CTA albastru dominant.
  - Eliminam textul crud `darius556.github.io/festival-guardian/telefon.html` din Flota (inlocuit cu link curat `QR telefon` spre `qr.html` sau ascuns in `?prezentare=1`).
  - Eliminam mesajul contradictoriu *"Video live (optic) vine in faza urmatoare"* din `investigatie.js` (sau adaugam comutator Termic / Optic functional in modal).

---

## 3. Lista prioritizata de imbunatatiri vizuale (cu proprietar)

| Prioritate | Imbunatatire concreta | Fisier(e) | Proprietar | De ce conteaza |
|---|---|---|---|---|
| **P0** | **Repara butonul `Porneste demo` descentrat:** elimina suprascrierea `width: 112px; right: 4px;` din `harta.css` (sau centreaza `#start` pe toata capsula) si fa-l clar vizibil ca singurul CTA albastru la pornire. | `harta.css` | **Claude Martin** | Este primul bug vizibil imediat ce se incarca site-ul live (stanga capsulei e goala). |
| **P0** | **Retrogradeaza CTA-ul `Deschide aplicatia echipajului`:** schimba-l din albastru plin (44 px) in buton secundar translucid cu contur subtire (34 px), ca sa nu concureze cu `Porneste demo` si sa lase mai mult loc cardului de alerta dedesubt. | `harta.css`, `harta-ui.js` | **Claude Martin** | Rezolva conflictul de atentie la prima deschidere si elibereaza verticala pentru camere pe `1280x800`. |
| **P0** | **Aliniaza Termic / Optic in modalul `Investigheaza`:** scoate textul *"Video live (optic) vine in faza urmatoare"* si permite comutarea Termic / Optic (sau afisare side-by-side) si in modalul mare, la fel ca in card. | `investigatie.js`, `harta-markeri.css` | **Claude Darius** | Elimina contradictia directa intre cardul de alerta (care are deja Optic) si modalul de investigatie. |
| **P1** | **Unifica cele doua bare de jos-centru:** elimina duplicatul `Tot` vs `Ansamblu` si pastreaza o singura bara aerisita jos-centru (sau pune chip-urile de scene discret jos-stanga / comutabile), ca Scena A sa respire. | `harta.js`, `harta-markeri.css`, `harta.css` | **Claude Darius** + **Claude Martin** | Recupereaza ~50 px peste Scena A si curata aglomeratia de pe `1280x800`. |
| **P1** | **Elimina dublarea `Festival Guardian` & curata `Urmariti pe telefon`:** ascunde `Festival Guardian` din pastila sus-centru cand logo-ul e deja in Flota; inlocuieste URL-ul rupt pe 2 randuri cu un link compact `Deschide QR telefon (qr.html)`. | `harta.css`, `harta-ui.js` | **Claude Martin** | Aspect mai curat tip Apple Find My, fara text tehnic inghesuit in cardul Flota. |
| **P1** | **Ecran initial viu (fara 8 cercuri suprapuse pe harta goala):** la `12:00` inainte de Start, ridica usor contrastul scenei 3D / luminilor (sau deschide implicit cardul `Analiza` pe ecrane >= 900 px) si afiseaza docurile mai aerisit. | `harta.js`, `scena3d.js`, `harta-ui.js` | **Claude Darius** + **Claude Martin** | Prima secunda pe site-ul live trebuie sa arate imediat un festival 3D bogat, nu 8 inele ingramadite. |
| **P2** | **Ghidaj vizual pentru ambulanta 3D la zoom mediu:** adauga o eticheta discreta `SMURD 1` deasupra ambulantei 3D cand este in misiune (la fel ca `D1..D8`), fara sa reapara cercul 2D vechi. | `modele3d.js` | **Gemini** | Ajuta juriul si operatorul sa identifice instant ambulanta 3D in vederea de ansamblu. |
| **P2** | **Actualizeaza capturile din `README.md` dupa fixurile P0/P1** (inclusiv o captura cu modalul `Investigheaza` deschis la zoom x3 + una cu farul si ambulanta 3D). | `assets/capturi/`, `README.md` | **Gemini** | Creste impactul vizual pentru juratii care deschid repo-ul GitHub inainte de pitch. |

---

## 4. Cum aratam fata de alte echipe si ce ne da "wow" in 3 minute

### Fata de prototipurile tipice de hackathon
- **80% din echipe** vin cu un pitch deck, un wrapper peste un LLM (chatbot) sau un dashboard CRUD static cu date fake intr-un tabel.
- **Ce avem noi deja si ne separa clar:**
  1. **Produs multi-ecran real, functionand live si offline:** consola 3D MapLibre (`harta.html`), telefonul juratului (`telefon.html`) care chiar suna, aplicatia echipajului din teren (`echipaj.html`) care trimite inapoi statusuri, afisul QR (`qr.html`) si raportul PDF (`raport.html`).
  2. **Estetica matura de control-room:** paleta intunecata calma, liquid-glass, zero aspect de "joc" sau "demo generat de AI", cu cifre reale verificate (`docs/calcule.md`, `docs/securitate.md`, DJI Dock 3 + Matrice 4TD, Beach, Please! 2024).
  3. **Disciplina operationala rara la un hackathon:** regula "nu stropim cu ceata intr-o strivire > 3/m2", confirmare strict umana (`human-in-the-loop`), lansare legala realista in 2 faze (Faza 1 fara drone / fara aviz AACR) si analiza onesta de securitate (NDSS 2023, parasuta AVSS, vant 12 m/s).

### Ce ne da efectiv "wow" in 3 minute la masa juriului (cele 3 momente care castiga sala)
1. **Minutul 0:20 - Juratul devine operator:** juratul scaneaza afisul A4 `qr.html` de pe masa si tine telefonul in mana. In 2 minute, la `Shift+6`, **telefonul juratului suna si vibreaza live** exact cand drona detecteaza persoana cazuta. Nimeni nu uita un demo care i-a sunat in propria mana.
2. **Minutul 1:30 - Decizia non-intuitiva "fara ceata in strivire":** in timp ce turnurile turcoaz racesc barul fierbinte, in fata scenei apare poligonul rosu cu `Estimare multime` si ceata se blocheaza automat. Pentru **Andrei Selaru (Beach, Please!)** si **Global Records**, asta dovedeste ca intelegem siguranta reala a multimilor, nu doar gadget-uri.
3. **Minutul 2:15 - Zoom 6x in `Investigheaza` -> Confirma -> Far 3D + Ambulanta 3D:** operatorul da zoom cu rotita in camera termica (`IR 640x512`), apasa **Confirma**, drona 3D coboara si clipeste rosu/albastru ca far cu beep sonor, iar ambulanta 3D cu girofar albastru iese din cort si ajunge la pacient in 7 min simulate. In 15 secunde ai inchis intreaga bucla vizuala de la cer pana la medic.
