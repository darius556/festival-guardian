# Calcule minim: cat de ieftin putem face sistemul

Pornim de la `docs/calcule.md` (Beach, Please! 2027: 11 seturi, ~302.000 EUR primul an, 0,60 EUR/intrare). Aici: ce taiem, ce NU taiem, si trei variante. Preturi fara TVA.
**VERIFICAT** = sursa publica (link jos). **NEVERIFICAT** = ipoteza noastra, de cerut oferta.

## 1. Cele 4 parghii mari (de aici vin 80% din economie)

| Parghie | Ce schimbam | Efect | Status |
|---|---|---|---|
| 1. Patrulam doar unde e multime | Nu tot perimetrul (21,6 ha), doar fata scenelor, pit-uri, zone de bar/toalete = ~40% = **8,6 ha**. Restul: camere CCTV existente + drona trimisa la cerere | -60% suprafata | NEVERIFICAT (procentul se ia de pe harta oficiala) |
| 2. Zbor la 60 m, nu 40 m | Urma pe sol 75 m (2 x 60 x tan 32), 75 m / 640 px = **11,7 cm/pixel**; un om culcat (1,7 x 0,4 m) = ~14 x 3 pixeli, detectabil. M4T/M4TD au si mod 1280x1024 | +50% suprafata pe minut | calcul; 1280x1024 VERIFICAT |
| 3. Operam doar la varf | 10 h/zi (18:00-04:00) in loc de 16 h; ziua ramane CCTV + turnuri | -37% ore-om | NEVERIFICAT (de confirmat cu SMURD unde sunt varfurile) |
| 4. Turnuri de ceata doar in fata scenelor | Cifra Boels: tun 30 m = **4.600 m2** (nu 2.900). 8 tunuri, nu 22. Sau: sponsorul de apa/bauturi le plateste, noi doar le comandam | -64% pana la -100% | 4.600 m2 VERIFICAT; sponsor NEVERIFICAT |

Calcul flota cu parghiile 1+2: urma 75 m x 5 m/s = 22.500 m2/min. 8,6 ha / 22.500 = 3,8 min o trecere. Revizitare 3 min -> **2 drone in aer** (azi: 5).

## 2. Ce NU taiem (siguranta, altfel nu primim autorizare si nu merita riscul)

| Ramane | De ce |
|---|---|
| Parasuta pe fiecare drona (standard ASTM F3322) | Zbor peste multime: daca moare bateria sau pica motorul, drona nu cade ca o piatra. Mitigarea M2 din SORA. **Lipsea din calcule.md**, o adaugam in toate variantele (~2.500 EUR/drona, NEVERIFICAT) |
| Rezerva N+1 | O drona cazuta sau ud de bere nu lasa o zona oarba |
| Intoarcere automata la 30% baterie + geofence | Nu ajunge niciodata sa moara bateria deasupra oamenilor |
| Trasee pe culoare/alei cand se poate, nu fix peste mijlocul multimii | Reduce riscul la sol in SORA, gratis |
| Om in bucla: operatorul SMURD confirma | Fara asta e supraveghere automata, nu ajutor medical |
| Asigurare raspundere civila | Obligatorie |
| Autorizare AACR (categoria specifica, SORA) | Fara ea nu zbori legal peste adunari |

## 3. Ce taiem sau inlocuim

| Taiem | Cu ce | Economie |
|---|---|---|
| 11 docuri Dock 3 | Lean: 5 docuri. Minim: 0 docuri, schimb manual de baterie (pilotii sunt oricum acolo) | 100k-207k |
| Retea privata 12k | Reteaua de productie a festivalului + modem 4G pe dock | 8-10k |
| 22 tunuri x 5 zile | 8 tunuri sau sponsor | 28-44k |
| Consultanta SORA de la zero | Partener drone-as-a-service care are deja experienta SORA/BVLOS in Romania (ex. DroneFlight, lansat oct. 2026) | ~7k, NEVERIFICAT |
| Cumparare pentru 1 festival | Acelasi hardware pe toate festivalurile Global Records (9 evenimente / 3 ani) | deja in calcul |

## 4. Comparatie

| | **Actual** (calcule.md) | **Lean** | **Minim viabil** |
|---|---|---|---|
| Zona patrulata | 21,6 ha la 40 m | 8,6 ha la 60 m | 8,6 ha la 60 m |
| Drone in aer / total | 5 / 11 | 2 / 5 | 2 / 4 |
| Hardware | 11 x Dock 3 + M4TD | 5 x Dock 3 + M4TD | 4 x Matrice 4T (fara dock) + 12 baterii + 2 statii |
| Cost hardware drone | 207.000 | 94.000 (5 x 18.800) | 26.800 (4 x 5.700 + 4.000) |
| Parasute | 0 (lipsa!) -> +27.500 | 12.500 | 10.000 |
| Oameni (4/tura, 35 EUR/h) | 11.200 (16 h) | 7.000 (10 h) | 7.000 (10 h) |
| AACR + SORA | 15.000 | 15.000 | 8.000 (prin partener) |
| Asigurare | 5.000 | 3.000 | 2.000 |
| Turnuri de ceata | 44.000 (22 tunuri) | 16.000 (8 tunuri) | 0 (sponsor / tunurile existente) |
| Retea + montaj | 20.000 | 9.000 | 4.000 |
| **Total an 1** | **~330.000** (cu parasute) | **~157.000** | **~58.000** |
| **Pe eveniment, amortizat pe 9** | ~121.000 | ~62.000 | ~25.000 |
| **Pe intrare (500.000), an 1** | 0,66 EUR | 0,31 EUR | **0,12 EUR** |
| **Pe intrare, amortizat** | 0,24 EUR | 0,12 EUR | **0,05 EUR** |
| Automatizare | totala, docurile schimba singure | totala | schimb manual de baterie la ~40 min |
| Risc principal | cost | zona de langa garduri doar prin CCTV | oboseala echipei, fara rezerva in ploaie |

## 5. Recomandare

- **Pitch:** spunem varianta Lean ca produs (0,31 EUR/intrare an 1, 0,12 amortizat) si Minim ca **pilot 2027 pe o singura scena** (~58k, 0,12 EUR/intrare). Prima editie dovedeste, a doua scaleaza.
- **Leasing** Dock 3: 420-590 EUR/luna/dock (VERIFICAT ca listare): 5 docuri x 500 x 12 = 30k/an in loc de 94k pe loc.
- **De cerut oferte:** dealer DJI Enterprise Romania (pret set + parasuta), partener DaaS (pret pe zi de eveniment, include piloti si SORA), Boels/rental local (tun/zi), sponsor de apa pentru turnuri.

## 6. Alternative de hardware verificate

| Hardware | Pret | Nota | Status |
|---|---|---|---|
| Matrice 4T (fara dock) | 5.704 EUR | Multitronic FI | VERIFICAT ca listare |
| Dock 2 + Matrice 3TD (demo) | 10.990 EUR fara TVA | Global Geosystems, 1 bucata demo, 40 min zbor, generatie veche | VERIFICAT ca listare |
| Dock 3 + Matrice 4TD | ~17.300 EUR (2027) | din calcule.md | VERIFICAT ca listari |
| Tun de ceata 30 m | pret la cerere | Boels, 4.600 m2, 52 l/min, 7,5 kW / 400 V | VERIFICAT specificatii, pret NEVERIFICAT |

Dock 2 + M3TD nu merita: mai ieftin cu ~35%, dar zbor 40 min si generatie scoasa din productie; la flota de 5 economia e ~25k si pierdem piese de schimb.

Surse: [Multitronic Matrice 4T](https://multitronic.fi/en/products/4525521/dji-matrice-4t--eu-), [Arvutitark Matrice 4T (1280x1024)](https://arvutitark.ee/en/smart-devices/drones/drone-matrice-4t-eucpen0000054501-dji-1432671), [Global Geosystems Dock 2 + M3TD](https://global-geosystems.com/en/product/dji-dock-2-matrice-3td/), [Boels tun de ceata 30 m](https://www.boels.com/en-at/hire/mist-cannon-30-m/p/17505), [DroneFlight Romania BVLOS](https://www.romania-insider.com/business/droneflight-launches-romanian-bvlos-drone-services-eur-300000), restul in `docs/calcule.md`.
