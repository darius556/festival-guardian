# Rollout real: ce cumparam, ce soft, cat costa, cum crestem

Preturi cautate pe 13 dec 2026, **fara TVA**, EUR. **[V]** = listare publica (link jos), **[N]** = estimare noastra, de cerut oferta. USD → EUR la ~0,86 [N].
Nu refacem calculele: flota si costurile vin din `docs/calcule.md` (acoperire totala) si `docs/calcule-minim.md` (Lean / Minim). Legal: `docs/legal-drone.md`. Riscuri: `docs/riscuri-operationale.md`.

## 1. Lista de cumparaturi (BOM)

| Componenta | Model | Pret | Status |
|---|---|---|---|
| Statie automata (drone-in-a-box) | DJI Dock 3 | 10.713 € | [V] Adcom IT |
| Drona termica pt dock | DJI Matrice 4TD (640x512 termic, 54 min zbor, IP55, C6) | 6.109 € | [V] aio.lv |
| **Set dock + drona** | | **~16.800 €** (lista DE ~19.700 €) | [V] |
| Parasuta (mitigare M2 SORA, ASTM F3322) | AVSS PRS-M4DT pt Dock 3 | 3.959 $ ≈ 3.400 € | [V] Advexure (US) |
| Baterii extra, RTK, piese | pe set | 1.500 € | [N] |
| Soft flota | DJI FlightHub 2 Enterprise, 1 an / 1 drona | 3.280 $ ≈ 2.800 € | [V] DJI Store |
| Server edge (inferenta video la festival) | statie cu NVIDIA RTX 4000 Ada 20 GB | placa 2.364 €; server complet ~6.000 € | placa [V] aio.lv, server [N] |
| Radio punct-la-punct dock → regie | Ubiquiti airFiber 60 LR (60 GHz, ~1,8 Gbit/s) | 270 €/buc (pereche 540 €) | [V] UI EU store |
| Retea privata (LTE/5G campus sau Wi-Fi mesh + 4G backup) | | 9.000-12.000 € / editie | [N] (calcule.md) |
| Tun de ceata | tip Boels "mist cannon 30 m": 4.600 m², 52 l/min, 7,5 kW / 400 V | inchiriere ~400 €/zi | specificatii [V], pret [N] (Boels: "pret la cerere") |
| Consola operator SMURD | laptop + monitor 27" + telefon dedicat | ~2.000 € | [N] |
| Beacon (lumini + sunet) | Dock 3/M4TD au deja reflector + difuzor (accesoriu) si lumini anticoliziune | inclus / ~300 € accesoriu | [N] |

## 2. Soft (stack)

| Strat | Alegere | De ce | Cost |
|---|---|---|---|
| Control flota | **Pilot:** DJI FlightHub 2 (cloud, gata facut). **Scala:** DJI Cloud API (MQTT/HTTPS, self-host, gratuit) + backend propriu | pornim rapid, apoi scapam de licenta per drona | 2.800 €/drona/an → 0 |
| Alternativa ne-DJI | PX4 / ArduPilot + QGroundControl (open source) pe drone UE (ex. Quantum Systems, Parrot ANAFI UKR) | risc de interdictii DJI (SUA/UE, achizitii publice) | hardware mai scump [N] |
| Video live | RTMP/RTSP din dock → **MediaMTX** (MIT) → WebRTC in browser (<1 s) / SRT pt inregistrare | latenta mica, open source | 0 |
| Detectie persoana cazuta | model pe termic: **RT-DETR** (Apache-2.0) sau YOLOX (Apache-2.0), antrenat pe date termice de multime | Ultralytics YOLO e **AGPL-3.0**: in produs comercial cere licenta Enterprise | 0 sau licenta [N] |
| Risc zona (caldura/densitate) | logica din `risc.js` (WBGT 50% + densitate 30% + stationare 20%) + senzori WBGT pe stalpi | deja in demo | senzori ~300 €/buc [N] |
| Dispecerat | dashboard-ul nostru (web) + alerta pe telefon (**ntfy** self-host) | nu exista API public 112/STS pt terti → operatorul SMURD din PMA confirma | 0 |
| Hosting | on-site edge (merge si fara internet) + cloud UE (ex. Hetzner) pt rapoarte | GDPR: video ramane in UE, stergere automata | ~50-100 €/luna [N] |
| GDPR | DPIA (art. 35(3)(c)), rand nou in regulamentul festivalului, blur fete in inregistrari | vezi `docs/securitate.md` | consultanta [N] |

## 3. Oameni si acte

| Element | Cost | Status |
|---|---|---|
| Pilot la distanta: examen STS / categoria specifica (AACR) + curs la centru de instruire | ~1.000-2.500 €/pilot | [N] (AACR publica programa, nu pret) |
| Echipa pe tura: 2 piloti + 1 analist termic + 1 sef tura, 35 €/h | 7.000 € (10 h/zi) - 11.200 € (16 h/zi) / editie | [N] calcule.md |
| SORA + autorizare AACR | 15.000 € singuri, ~8.000 € prin partener RO deja autorizat | [N] |
| Aviz MApN filmare aeriana | gratuit, 7 zile lucratoare, poate acoperi 1 an | [V] |
| ROMATSA | aprobare TWR, cerere 48 h in zone restrictionate | [V] |
| Asigurare raspundere civila drone | 2.000-5.000 € / editie | [N] |

Autorizatia o tine **operatorul UAS** (noi sau partener), nu festivalul (art. 12, Reg. 2019/947).

## 4. Cost pe etape

### Etapa 1: Pilot 2027, o singura scena (Beach, Please!, 5 zile)

| | € |
|---|---|
| 2 seturi Dock 3 + M4TD | 33.600 |
| 2 parasute AVSS | 6.800 |
| Baterii/piese | 3.000 |
| FlightHub 2, 2 drone, 1 an | 5.600 |
| Server edge + consola SMURD | 8.000 |
| Retea (2 perechi AF60 LR + switch + 4G) | 2.000 |
| 4 tunuri de ceata x 5 zile | 8.000 |
| Echipa (3 oameni x 10 h x 5 zile) | 5.300 |
| SORA/AACR prin partener + asigurare | 10.000 |
| Montaj/demontaj | 3.000 |
| **Total pilot** | **~85.000** (spus rotund: ~80-85k) |

### Etapa 2: Beach, Please! complet (2028)

| Varianta | Drone in aer / total | Tunuri | An 1 | Pe intrare (500k) |
|---|---|---|---|---|
| Lean (`calcule-minim.md`) + soft + edge | 2 / 5 | 8 | 157k + ~14k FH2 + ~12k edge = **~185.000** | ~0,37 € |
| Acoperire totala 21 ha (`calcule.md`) + parasute + soft | 5 / 11 | 22 | 330k + ~31k FH2 + ~12k = **~375.000** | ~0,75 € |

Seturile din pilot se refolosesc: Etapa 2 cumpara doar diferenta.

### Etapa 3: toate festivalurile Global Records (~9/an)

Acelasi hardware muta de la un festival la altul. Amortizat pe 3 ani x 9 evenimente: **0,12 € (Lean) - 0,24 € (total) pe intrare** (din calcule). FlightHub inlocuit cu backend propriu pe Cloud API → licenta 0.

### Etapa 4: festivaluri UE + stadioane

- Flote de 5-11 seturi pe regiune (RO/HU/BG, apoi Europa Centrala), un operator UAS cu **LUC** (isi autorizeaza singur operatiunile noi).
- Stadioane: cazuri repetate (20+ meciuri/an), zona mica → 2-3 seturi per stadion.

## 5. Model de business: Drone-as-a-Service (DaaS)

Festivalul nu cumpara nimic. Platim noi hardware-ul, el plateste pe editie.

| Pret | Exemplu | Status |
|---|---|---|
| ~0,25 €/intrare sau ~15.000 €/zi festival mare | Beach, Please! 5 zile → ~75.000 €/editie | [N] |
| Festival mediu (2-3 zile, 20-50k/zi) | ~20.000-30.000 €/editie | [N] |
| Global Records, 9 festivaluri | **~270.000 €/an** | [N] |
| 25-30 festivaluri UE + stadioane (2029-2030) | **~1 M€/an** | [N] |

Costul nostru pe editie (amortizat, Lean): ~62k pe festival mare (`calcule-minim.md`), deci marja apare din refolosire si din a 2-a editie incolo. De comparat: un singur incident grav (proces, oprire festival) costa mai mult decat o editie.

## 6. Timeline 2027

- Ian-Feb: contract partener operator UAS (sau protocol ISU), DPIA, SORA pe culoare + perimetru, comanda 2 seturi + parasute.
- Mar-Mai: aviz AACR, aviz MApN anual, acord ROMATSA; antrenare model pe termic (date proprii, zboruri de test).
- Iun: test pe festival mic. Iul: pilot o scena la Beach, Please!. Sep: raport cifre → contract Etapa 2.

## 7. De cerut oferte (urgent dupa hackathon)

1. Dealer DJI Enterprise Romania: pret set Dock 3 + M4TD + parasuta, leasing.
2. Partener DaaS/operator autorizat RO: pret pe zi, include piloti + SORA.
3. Boels sau inchiriere locala: tun de ceata/zi, apa + curent.
4. Operator telecom: retea privata 5G de eveniment.
5. Ultralytics: licenta Enterprise (daca alegem YOLO).

## Surse (accesate 13 dec 2026)

- [Adcom - DJI Dock 3](https://www.adcom.it/en/cameras-drones/aerial-imaging/drones-accessories/dji-dji-dock-3/p_n_34_366_2986_72325/caratteristiche)
- [aio.lv - DJI Matrice 4TD](https://aio.lv/en/product--dji-cpen0000059801--11535680)
- [Advexure - AVSS parasuta M4D/M4TD](https://advexure.com/products/avss-parachute-recovery-system-for-dji-matrice-4d-4td)
- [DJI Store - FlightHub 2 Enterprise 1 an](https://ent-store.dji.com/product/dji-flighthub-2-enterprise-version-1-year-1-device)
- [Heliguy - diferente licente FlightHub 2](https://www.heliguy.com/blogs/knowledge-base/what-are-the-differences-between-the-dji-flighthub-2-licenses)
- [aio.lv - NVIDIA RTX 4000 Ada](https://aio.lv/en/product--pny-vcnrtx4000ada-sb--10657509.md)
- [Ubiquiti EU - airFiber 60 LR](https://eu.store.ui.com/eu/pt/category/60ghz-wireless-airfiber/products/af-60-lr)
- [Boels - tun de ceata 30 m](https://boels.com/en-de/hire/mist-cannon-30-m/p/17505)
- [AACR - calificare STS pilot](https://caa.ro/uploads/pages/Calificare%20STS%20pentru%20pilot%20la%20distanta.pdf)
- [suasnews - AVSS peste oameni M4D/M4TD](https://www.suasnews.com/2025/12/avss-now-offers-over-people-compliance-for-the-new-dji-m4d-and-m4td/)
- Restul (Beach, Please! cifre, Dock 3 specs, leasing, MApN, ROMATSA): `docs/calcule.md`, `docs/calcule-minim.md`, `docs/legal-drone.md`.
