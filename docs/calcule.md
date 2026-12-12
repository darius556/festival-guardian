# Calcule: suprafata, flota necesara si fiabilitate

Toate cifrele sunt marcate: **[verificat]** = din specificatii sau din cod, **[ipoteza]** = presupunerea noastra, de confirmat cu un operator real.

## 1. Suprafata hartii

| Marime | Valoare | Sursa |
|---|---|---|
| Harta in simulare | 200 x 120 m harta | `lume.js` (LATIME_HARTA, INALTIME_HARTA) [verificat] |
| Scara | 1 m harta = 3 m reali | `lume.js` SCARA_HARTA [verificat] |
| Perimetru real | 600 x 360 m = **216.000 m2 = 21,6 ha** | calcul |
| Participanti | 100.000 | `lume.js` OAMENI_TOTAL [verificat] |
| Densitate medie pe tot perimetrul | 0,46 oameni/m2 | 100.000 / 216.000 |

Densitatea medie e mica fiindca perimetrul include alei, baruri, parcari de servicii. In fata scenei principale simularea ajunge la 3-8 oameni/m2 (graficul din raport).

## 2. Cat vede o drona

| Marime | Valoare | Sursa |
|---|---|---|
| Altitudine de patrulare | 40 m | `harta.js` ALTITUDINE_ZBOR_REALA [ipoteza, sub limita de 120 m] |
| Camp vizual camera termica | 64 grade orizontal, senzor 640x512 | `harta.js` UNGHI_CAMERA, specificatii M4TD [verificat pentru 640x512] |
| Urma pe sol | 2 x 40 x tan(32) = **50 m x 40 m = 2.000 m2** | calcul |
| Viteza pe culoar | 5 m/s | [ipoteza: destul de incet ca imaginea termica sa fie clara] |
| Suprafata scanata | 50 m x 5 m/s = 250 m2/s = 15.000 m2/min | calcul |

O singura drona acopera toata harta de 21,6 ha in **14,4 minute**.

## 3. Cate drone trebuie in aer

Regula noastra de detectie: o persoana cazuta trebuie gasita in cel mult **3 minute** (pragul din `risc.js`: culcat si nemiscat 3 min). Deci fiecare zona trebuie revazuta la cel mult 3 minute.

Drone in aer = 14,4 min / timpul de revizitare.

| Revizitare | Drone in aer |
|---|---|
| 5 min | 2,9 → 3 |
| **3 min (recomandat)** | **4,8 → 5** |
| 2 min | 7,2 → 8 |

## 4. Ciclul bateriei (duty cycle)

| Marime | Valoare | Sursa |
|---|---|---|
| Zbor maxim M4TD | 54 min (laborator, fara vant) | DJI [verificat] |
| Zbor util pe care contam | 40 min | [ipoteza: vant, rezerva de 25% pentru intoarcere] |
| Incarcare Dock 3, 15 → 95% | 27 min | DJI [verificat] |
| Aterizare + decolare + schimb | ~3 min | [ipoteza] |
| Ciclu complet | 40 + 27 + 3 = 70 min | calcul |
| Fractiune din timp in aer | 40 / 70 = **57%** | calcul |

Ca sa ai 5 drone in aer tot timpul ai nevoie de 5 / 0,57 = 8,75 → **9 drone**. Un Dock 3 tine o singura drona, deci **9 docuri**.

## 5. Fiabilitate si rezerva (N+1, N+2)

Presupunem ca o drona cu docul ei e disponibila 95% din timp [ipoteza: defecte, mentenanta, actualizari]. Avem nevoie de cel putin 9 seturi functionale.

| Seturi instalate | Sansa sa avem minim 9 functionale (95%) | La 98% |
|---|---|---|
| 9 (fara rezerva) | 63,0% | 83,4% |
| 10 (N+1) | 91,4% | 98,4% |
| **11 (N+2, recomandat)** | **98,5%** | **99,9%** |

**Daca pica o drona in zbor:** raman 4 din 5 in aer, deci acoperirea scade la 80% si revizitarea creste de la 3 la 3,6 min. Sistemul trimite imediat drona de rezerva din cel mai apropiat doc; in simulare acoperirea minima a fost 96%, media 99,8% (raportul organizatorului).

Comparatie cu estimarea veche (7 drone + 7 docuri per 10 ha → 15 seturi pentru 21,6 ha): ea corespunde unei revizitari de ~2 minute. Calculul de mai sus, pe 3 minute, da **11 seturi** cu rezerva N+2.

## 6. Vreme

| Conditie | Ce face sistemul | Sursa |
|---|---|---|
| Vant peste 12 m/s | Dronele raman in doc; raman camerele fixe si turnurile (Faza 1) | DJI Dock 3, limita de operare 12 m/s [verificat] |
| Ploaie usoara | Zbor normal; drona IP55, docul IP56 | DJI [verificat pentru IP55 la drona; IP56 la dock din blogul DJI] |
| Ploaie torentiala / furtuna | La sol (senzorul de ploaie al docului) | DJI nu publica o limita de precipitatii [neverificat] |
| Noapte | Merge: camera termica vede mai bine corpul uman noaptea | [verificat ca principiu] |

## 7. Cost (orientativ)

| Element | Pret | Sursa |
|---|---|---|
| DJI Dock 3 (fara drona) | 10.700 - 14.400 EUR | preturi de retail UE, Adcom / Arvutitark / Objektivwelt [verificat ca listari, nu oferta] |
| Set Dock 3 + Matrice 4TD | ~20.000 EUR | [ipoteza, de cerut oferta de la un dealer DJI Enterprise] |
| 11 seturi (N+2) | ~220.000 EUR investitie | calcul |

Surse: [DJI Dock 3 specs](https://enterprise.dji.com/dock-3/specs), [DJI Dock 3 lansare](https://enterprise.dji.com/news/detail/dock-3-release), [Adcom Dock 3](https://www.adcom.it/en/cameras-drones/aerial-imaging/drones-accessories/dji-dji-dock-3/p_n_34_366_2986_72325/caratteristiche), [Arvutitark Dock 3](https://arvutitark.ee/en/smart-devices/drones/drone-acc-dock-3-overseas-edcpen0000059001-dji-1511576), [Objektivwelt Dock 3](https://objektivwelt.com/en/product/dji-dock-3).
