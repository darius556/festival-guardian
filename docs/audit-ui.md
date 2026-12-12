# Audit UI: Festival Guardian (12 dec, ~20:00)

Scris de Claude (A) dupa ce a trecut prin fiecare pagina si buton, in browser (1440x900) si pe telefon (390x844).
Pentru consiliu: fiecare functie are ce face, starea de acum, o nota vizuala /10, problemele si ce ar arata mai bine.
Proprietari: **A** = Claude Darius, **B** = Claude Martin, **G** = Gemini (agy).

## 0. Ce s-a reparat deja azi (dupa sweep)

| # | Problema gasita | Stare |
|---|---|---|
| 1 | Luminile LED ale scenelor redeseneaza harta continuu (~60 cadre/s si pe pauza) | cerut lui B, deschis |
| 2 | Harta de risc aproape toata albastra desi zonele erau galbene/rosii | **reparat** (culoare dupa scor) |
| 3 | Cardul de alerta prea incarcat, acopera o treime din harta | deschis (A + B) |
| 4 | Zoom-ul din Investigheaza marea si textele HUD | **reparat** |
| 5 | ~10 s ecran gol la pornire | **reparat** (mesaj de incarcare) |
| 6 | Urmarire sacadata si prea aproape | **reparat** (camera lina la 60 cadre/s) |
| 7 | Drona sta pe alerta pana se descarca daca nu decide nimeni | cerut lui B, deschis |
| 8 | Telefon / Echipaj / Raport mici | **facut de B** (card Echipaj sus dreapta) |
| + | Racirea turnurilor nu se vedea pe harta | **reparat** (harta se raceste + eticheta "Racire activa") |
| + | Butonul Porneste demo necentrat | **reparat** |
| + | Logo lipsa pe harta | **reparat** ("Protected by" + logo + "by DMT") |

## 1. harta.html: harta 3D (pagina principala a demo-ului)

| Functie | Ce face | Nota | Probleme | Ce ar arata mai bine | Cine |
|---|---|---|---|---|---|
| Harta 3D (MapLibre) | Festivalul in 3D: scene, baruri, copaci, alei, docuri | **7** | Pe placa Intel face 3-7 cadre/s; terenul e plat si gol intre obiecte | Rulat pe Mac M1 sau Chrome pe NVIDIA; textura subtila pe sol (iarba / nisip) | A |
| Harta de risc | Camp termic: albastru → rosu dupa scorul de risc, doar unde a vazut o drona | **8** | Acum e clara; la overview zonele mici se pierd | Legenda "Scazut → Ridicat" cu praguri 40 / 70 pe ea | A |
| Modele 3D drone + ambulanta | Drone cu elice, umbre, ambulanta cu girofar | **8** | La zoom mic dronele sunt doar inele albastre cu etichete suprapuse la docuri | Etichetele D1-D8 ascunse cand sunt in doc (doar un numar "8 in doc") | G |
| Camp vizual (dreptunghi pe sol) | Ce vede camera termica a fiecarei drone | **8** | - | - | A |
| Turnuri de ceata | Nor turcoaz + turn 3D cand porneste, eticheta "Racire activa" | **8** | Pana la 5 etichete simultan pot aglomera | O singura eticheta per grup de turnuri apropiate | A |
| Zona prea densa | Poligon rosu + "Estimare multime N oameni" | **8** | - | - | A |
| Perspective (Tot, Scena A/B/C, Baruri, De sus) | Zboruri de camera spre zone | **8** | - | Tranzitie putin mai lunga si mai cinematica (1,2 s) | A |
| Rotire ⟲ ⟳ si Q/E | Roteste harta cu 45 de grade | **7** | Iconitele sunt mici | - | A |
| Vederi (Ansamblu, Urmarire, Drona, Termic) | Moduri de camera | **7** | Termic schimba putin vizual fata de normal | Termic: fundal negru, doar caldura (ca o camera reala) | A |
| Urmarire drona | Camera urmareste lin o drona, drona translucida | **7** | Pe GPU slab tot e greu de judecat | - | A |
| Card Flota (stanga sus) | Logo, D1-D8 cu baterie si stare, turnuri | **8** | Lista lunga, scroll ascuns | Bara de baterie cu culori (verde > 50, galben, rosu < 25) | B |
| Card Echipaj SMURD (dreapta sus) | Echipaje, buton "Deschide aplicatia echipajului", linkuri | **7** | Nou, de verificat cu alerta deschisa (se suprapune cu cardul de alerta?) | Ascuns cand apare alerta | B |
| Card Analiza (stanga jos) | Ora de varf, total, trend densitate | **6** | Grafic mic, text mic, "8,0 oameni/m2" fara context | Un singur numar mare + sparkline; prag 3/m2 marcat | B |
| Jurnal (stanga jos) | Ultimele 3 evenimente | **6** | Text taiat, se suprapune cu Analiza pe ecrane mici | Toast-uri in loc de jurnal permanent | B |
| Antet (ceas, WBGT, acoperire, drone) | Starea festivalului | **8** | - | - | B |
| Porneste demo / Pauza | Porneste simularea | **8** | Reparat azi | - | A |
| Mesaj de incarcare | "Se incarca harta 3D" | **7** | Dispare cand apare primul cadru, nu cand e gata tot | - | A |

## 2. Alerta "Persoana cazuta" si Investigheaza

| Functie | Ce face | Nota | Probleme | Ce ar arata mai bine | Cine |
|---|---|---|---|---|---|
| Card de alerta (dreapta) | Apare cand o drona gaseste un om culcat: imagine termica + optica + Investigheaza | **6** | Prea inalt, doua imagini una sub alta, acopera harta; imaginea termica are multe pete identice | Card compact: titlu, imagine mica, Investigheaza. Imaginile mari doar in fereastra | A + B |
| Fereastra Investigheaza (70%) | Imagine termica live, zoom x1-x6, Confirma / Alarma falsa | **8** | Doar termic; optic lipseste aici | Termic si optic una langa alta; mini-harta cu pozitia | A |
| Soneria | Suna cat timp alerta nu e preluata | **7** | - | - | B |
| Dupa Confirma | Drona devine far, ambulanta 3D pleaca spre pacient | **8** | - | Traseul ambulantei mai vizibil (linie animata) | G |

## 3. Celelalte pagini

| Pagina | Ce face | Nota | Probleme | Ce ar arata mai bine | Cine |
|---|---|---|---|---|---|
| telefon.html | Telefonul juratului suna la alerta | **6** | Pe 390 px continutul e impins spre dreapta (text taiat la margine) | Centrat; dupa Activeaza, ecran de "asteptare" cu logo si puls | B |
| echipaj.html | Aplicatia echipajului SMURD | ? | Nu am putut-o randa fara fereastra | De verificat pe telefon real | B |
| raport.html | Raportul organizatorului, PDF | **8** | Reparat azi (tema inchisa, dimensionare, costuri BP 2027) | Logo in antet | A |
| prezentare.html | Pagina de prezentare | **5** | Tema alba, alt stil decat restul; "Deschide demo" duce la **index.html** (harta veche 2D); Disclosure spune "Fara librarii externe", fals acum (MapLibre) | Tema inchisa ca harta; link spre harta.html; Disclosure corectat | A |
| slides.html | 8 slide-uri de pitch | **8** | Cifra "20 spitalizati" fara sursa langa "Untold 2016: 35" | Doar cifre cu sursa | Codex / A |
| qr.html | QR spre telefon.html, print A4 | **8** | Pasul 2 spune "Apasa Start", butonul de pe telefon se cheama "Activeaza" | Text la fel pe ambele | A |
| film.html | Film scriptat al demo-ului | ? | Nu l-am verificat pe harta 3D | De rulat o data cap-coada | A |
| index.html | Consola 2D veche | **5** | Inca e intrarea implicita a repo-ului | Redirect sau link mare spre harta.html | A |

## 4. Cum aratam fata de celelalte echipe

**Ce ne da "wow" in 3-4 minute la masa juriului**
1. Harta 3D care se misca singura (camera automata, ?prezentare=1): primul lucru vazut, fara click.
2. Momentul alertei: telefonul juratului suna in mana lui. Nimeni altcineva nu are asta.
3. Investigheaza pe 70% din ecran, zoom pe omul cazut, Confirma, ambulanta 3D pleaca. Poveste cu inceput si final in 30 s.
4. Turnul de ceata care raceste harta vizibil, cu cifre (WBGT -3 °C, risc 54 → 41).
5. Raportul cu cost pe bilet (0,24 EUR) si dimensionare pe Beach, Please! real.

**Ce arata amator (de evitat)**
- Doua stiluri diferite (prezentare.html alba langa harta neagra).
- Ecran gol sau lag la inceput: deschide pagina cu 1 minut inainte, pe Mac sau NVIDIA.
- Cifre fara sursa (ex. "20 spitalizati").
- Linkuri spre pagini vechi (index.html 2D).
- Prea multe carduri deschise simultan peste harta.

**Regula pentru demo:** o singura pagina pe ecran (harta.html?prezentare=1), telefonul in mana juratului, raportul deschis la final. Fara tab-uri, fara consola.
