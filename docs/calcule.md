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

---

# Beach, Please! 2027: cat ar costa pe bune

Aceeasi metoda ca mai sus, aplicata pe festivalul real. **[verificat]** = sursa publica, **[ipoteza]** = presupunerea noastra. Preturile sunt fara TVA, proiectate la vara lui 2027.

## A. Festivalul

| Marime | Valoare | Sursa |
|---|---|---|
| Loc si data 2027 | Costinesti, 7-11 iulie 2027 (5 zile) | un singur ghid extern (festt.io), nu anunt oficial [ipoteza] |
| Suprafata | ~21 ha | Wikipedia, din 2024 incoace [verificat] |
| Varf simultan | 155.000 oameni (sambata, 2025) | organizatori, via rhn.ro [verificat] |
| Total intrari | 500.000 in 5 zile (2025) | organizatori [verificat] |
| Interventii medicale | 1.500+ in 2024 (1.031 medicale, 370 traume, 99 lesinuri) | ISU Dobrogea, via Radio Constanta [verificat] |
| Ore de operare | 16 h/zi (ex. 16:00-08:00), 5 zile = 80 h | [ipoteza] |

## B. Flota

21 ha e practic cat harta noastra (21,6 ha), deci calculul de mai sus ramane valabil: **5 drone in aer** pentru revizitare la 3 min, **9 seturi** pentru zbor continuu, **11 cu rezerva N+2**. Docurile zboara si se incarca singure, deci 16 h/zi nu cer drone in plus, doar oameni pe ture.

## C. Cumparare sau inchiriere

| Varianta | Cost | Sursa |
|---|---|---|
| Dock 3, pret UE fara TVA | 10.713 EUR | Adcom [verificat, 2026] |
| Matrice 4TD, pret UE fara TVA | 6.109 EUR | aio.lv [verificat, 2026] |
| Set proiectat la 2027 (+3%) | **17.300 EUR** (20.950 cu TVA 21%) | [ipoteza: inflatie 3%/an] |
| Baterii, RTK, licente, pe set | 1.500 EUR | [ipoteza] |
| **11 seturi, cumparate** | **~207.000 EUR** | calcul |
| Leasing | 420-590 EUR / luna / dock | Arvutitark, aio.lv [verificat ca listare, e finantare, nu inchiriere] |
| Inchiriere scurta (o saptamana) | la cerere, fara pret public | Heliguy [verificat ca "on request"] |

Recomandare: **cumparare**, folosita pe tot portofoliul Global Records (Beach, Please!, Nibiru si celelalte), nu inchiriere pentru 5 zile. Amortizat pe 3 ani x 3 festivaluri = 9 evenimente, hardware-ul costa ~23.000 EUR pe eveniment.

## D. Oameni si autorizari

| Element | Calcul | Cost | Sursa |
|---|---|---|---|
| Categorie UE | zbor peste adunari de persoane = categoria specifica, analiza SORA, autorizare AACR | | Reg. UE 2019/947 [verificat] |
| Echipa pe tura | 2 piloti la distanta (cate 2-3 drone automate fiecare), 1 analist termic, 1 sef de tura | | [ipoteza, de stabilit in SORA] |
| Ore-om | 4 oameni x 16 h x 5 zile = 320 h, la 35 EUR/h | **11.200 EUR** | [ipoteza] |
| Autorizare AACR + consultanta SORA | prima data | **15.000 EUR** | [ipoteza] |
| Asigurare raspundere civila, 11 drone, eveniment | | **5.000 EUR** | [ipoteza] |

Operatorul SMURD care apasa Confirma exista deja la festival; nu il platim noi.

## E. Turnuri de ceata

| Element | Valoare | Sursa |
|---|---|---|
| Acoperire per tun | ~2.900 m2 | Electric Zoo [verificat ca cifra din presa] |
| Zona cu multime expusa la soare | ~30% din 21 ha = 63.000 m2 | [ipoteza] |
| Tunuri necesare | 63.000 / 2.900 = **22** | calcul |
| Inchiriere, apa si curent inclus | 400 EUR / tun / zi x 22 x 5 = **44.000 EUR** | [ipoteza] |

## F. Conexiune, montaj, demontaj

| Element | Cost | Sursa |
|---|---|---|
| Retea privata (LTE/5G sau fibra + radio punct-la-punct): 155.000 de telefoane blocheaza reteaua publica | **12.000 EUR** | [ipoteza] |
| Montaj 2 zile + demontaj 1 zi, 4 tehnicieni, transport, zbor de cartografiere | **8.000 EUR** | [ipoteza] |

## G. Total

| | Primul an (cumparare) | Pe eveniment, amortizat (9 evenimente) |
|---|---|---|
| Hardware 11 seturi | 207.000 | 23.000 |
| Oameni, AACR, asigurare | 31.200 | 31.200 |
| Turnuri de ceata | 44.000 | 44.000 |
| Conexiune + montaj | 20.000 | 20.000 |
| **Total** | **~302.000 EUR** | **~118.000 EUR** |
| **Pe intrare (500.000)** | **0,60 EUR** | **0,24 EUR** |
| Pe interventie medicala (1.500) | ~200 EUR | ~79 EUR |

Doar dronele, fara turnurile de ceata: ~258.000 EUR primul an.

Buget medical / SMURD al festivalului: **nu am gasit o cifra publica**. Comparatia cinstita e pe intrare: sub 1 EUR din pretul biletului, pentru 155.000 de oameni la varf si 1.500+ interventii pe editie.

Surse: [festt.io Beach, Please!](https://festt.io/en/festivals/beach-please), [Wikipedia Beach, Please!](https://en.wikipedia.org/wiki/Beach,_Please!_Festival), [rhn.ro cifre 2025](https://rhn.ro/en/beach-please-2025-audience-and-economic-impact-figures-declared-by-the-organizers/), [Radio Constanta, ISU 2024](https://radioconstanta.ro/2024/07/15/costinesti-peste-1-500-de-tineri-participanti-la-beach-please-au-fost-asistati-medical-de-catre-echipajele-isu-si-saj), [aio.lv Matrice 4TD](https://aio.lv/en/product--dji-cpen0000059801--11535680), [Adcom Dock 3](https://www.adcom.it/en/cameras-drones/aerial-imaging/drones-accessories/dji-dji-dock-3/p_n_34_366_2986_72325/caratteristiche), [Arvutitark Dock 3](https://arvutitark.ee/en/smart-devices/drones/drone-acc-dock-3-overseas-edcpen0000059001-dji-1511576), [Heliguy rental](https://www.heliguy.com/products/rental-dji-dock/).
