# Securitate: atacuri informatice, atacuri fizice si failsafe-uri

Marcaj: **[verificat]** = sursa publica sau cod; **[neverificat]** = afirmatie de marketing sau presupunerea noastra, de confirmat cu DJI / un operator autorizat / AACR.

Flota din calcule: DJI Matrice 4TD in DJI Dock 3, patrulare la 40 m, viteza 5 m/s (`docs/calcule.md`).

## 1. Atacuri informatice

| Amenintare | Ce stim | Ce facem | Stare |
|---|---|---|---|
| Interceptarea legaturii video / comanda | DJI comunica criptare AES-256 pentru datele contului si "securitatea datelor" la Dock 3; pentru legatura radio O4 Enterprise nu am gasit specificatia de criptare in fisa tehnica publica | Cerem in scris de la dealer ce criptare are legatura O4; imaginile nu pleaca din consola SMURD decat ca alerta | AES-256 pe legatura radio: **[neverificat]** (doar marketing) |
| Vulnerabilitati in firmware | NDSS 2023 (Ruhr-Universitat Bochum + CISPA): 16 vulnerabilitati in 4 din 5 drone DJI testate, 14 declansabile de la distanta, unele pot prabusi drona in zbor; DJI le-a reparat dupa raportare | Firmware actualizat inainte de fiecare festival; Dock 3 in retea separata (VPN, fara acces din Wi-Fi-ul public) | **[verificat]** pentru studiu; starea firmware-ului curent **[neverificat]** |
| Urmarirea dronei / operatorului | Acelasi studiu: DroneID (pozitia dronei si a pilotului) e transmis **necriptat** | Acceptabil: operatorul sta in centrul de comanda, nu in multime | **[verificat]** |
| GPS jamming / spoofing | Cu GNSS bruiat drona pierde pozitia; cu spoofing poate fi "mutata" fals | Detectie: salt de pozitie fata de IMU/viteza → aterizare la doc sau pe loc; zona festivalului in afara multimii ca punct de aterizare | Comportamentul exact al M4TD la spoofing **[neverificat]** |
| Bruiaj radio (legatura cu docul) | Pierderea semnalului declanseaza RTH (intoarcere acasa) | RTH la altitudine fixa, pe un traseu care ocoleste multimea | RTH la pierderea semnalului **[verificat ca functie DJI standard]**; traseul ocolitor e regula noastra |
| Remote ID | UE: identificarea directa la distanta (Reg. 2019/945, modificat de 2024/1108) transmite periodic, pe protocol deschis, ID-ul si pozitia, citibile de pe telefon | Bun pentru transparenta (politia vede ca e drona SMURD); dezavantaj: oricine vede unde e drona | **[verificat]** |
| Consola web (acest prototip) | Canalul demo foloseste ntfy public (ntfy.envs.net), fara autentificare | Doar pentru demo. Productie: server propriu, TLS, autentificare operator, jurnal de audit | **[verificat]** in cod (`comun.js`) |

## 2. Atacuri fizice

| Amenintare | Analiza | Ce facem | Stare |
|---|---|---|---|
| Sticla / doza aruncata | La 40 m altitudine drona e greu de atins: o aruncare verticala de om ajunge tipic la cativa zeci de metri doar in cel mai bun caz, iar precizia pe o tinta mica in miscare e foarte mica. **Riscul real e la far**: in simulare drona coboara la 8-15 m deasupra pacientului (`ALT_FAR` in `drona.js`, `ALTITUDINE_FAR` in `dispecerat.js`) | Farul coboara doar langa pacient, nu deasupra multimii dense; il putem tine la 20-25 m si sa marcam pacientul cu lumina/strobe | Distanta de aruncare **[neverificat]**, estimare a noastra |
| Obiect care cade de pe drona (sticla loveste, drona cade) | Prabusirea peste multime e cel mai grav scenariu | Vezi failsafe-uri: parasuta + fara zbor deasupra miezului multimii | - |
| Laser indreptat spre drona | Laserele de mana pot orbi temporar camera (in special senzorul optic); termica e mai putin afectata | Detectia nu depinde de o singura imagine: alerta se confirma de operator, cu a doua drona daca e nevoie | Efectul pe senzorul termic M4TD **[neverificat]** |
| Sabotaj la doc | Docul sta in perimetru | Docuri in zone tehnice inchise (backstage, langa corturile medicale), cu paza | Regula noastra |
| Furtul dronei dupa aterizare de urgenta | Posibil daca aterizeaza in multime | Aterizarea de urgenta se face spre puncte libere predefinite | Regula noastra |

## 3. Failsafe-uri

| Failsafe | Descriere | Stare |
|---|---|---|
| RTH (Return to Home) | La baterie mica, pierdere semnal sau comanda operatorului drona se intoarce la doc | **[verificat]** functie DJI; in simulare: rezerva de baterie pana la doc (`drona.js`) |
| Parasuta | AVSS anunta parasute pentru seria Matrice 4 testate dupa ASTM F3322-24a si acceptate de FAA pentru zbor peste oameni (Categoria 2; anunt dec. 2025 pentru M4D/M4TD) | Aprobarea FAA **[verificat]** din comunicate; acceptarea in UE / Romania **[neverificat]** |
| Geofence | Drona nu sta deasupra scenei (truss, lumini, pirotehnie) si a turnurilor de ceata, marja 5 m | **[verificat]** in cod (`DISTANTA_GEOFENCE`, `drona.js`) |
| Fara zbor deasupra miezului multimii | Culoarele de patrulare trec pe marginea zonelor dense, camera vede oblic; peste multime doar tranzit scurt. In UE, zborul peste adunari de oameni nu e permis in categoria "deschisa" → avem nevoie de categoria "specifica" (evaluare SORA, autorizatie AACR) | Regula legala **[verificat ca principiu]**; aplicarea exacta in simulare **[neverificat]**: patrularea actuala e tintita pe multime (`drona.js`), deci trebuie verificat ca nu planeaza deasupra zonelor > 4 oameni/m2 |
| Vreme | Vant > 12 m/s sau ploaie: dronele raman in doc | **[verificat]** in cod (`VANT_MAXIM`, `OPRIRE_LA_PLOAIE`) |
| Rezerva de flota | N+2 seturi, drona de rezerva preia sectorul | Vezi `docs/calcule.md` sectiunea 5 |
| Om in bucla | Nicio echipa SMURD nu pleaca fara confirmarea operatorului | **[verificat]** in cod (`dispecerat.js`) |

## 4. Matrice de risc (scurta)

Probabilitate / impact: S = scazut, M = mediu, R = ridicat.

| Risc | Probabilitate | Impact | Nivel | Masura principala |
|---|---|---|---|---|
| Prabusire peste multime (defect, baterie, lovitura) | S | R | **Ridicat** | Parasuta, fara zbor deasupra miezului, RTH |
| Obiect aruncat atinge farul (8-15 m) | M | M | **Mediu** | Far mai sus (20-25 m), doar langa pacient |
| GPS jamming / spoofing | S | R | **Mediu** | Aterizare sigura la anomalie, puncte de aterizare libere |
| Bruiaj legatura radio | S | M | Scazut | RTH automat |
| Exploit firmware | S | R | **Mediu** | Firmware la zi, retea izolata |
| Laser pe camera | M | S | Scazut | Confirmare de operator, a doua drona |
| Consola compromisa (demo pe ntfy public) | M (in demo) | M | **Mediu** | Server propriu + autentificare in productie |
| Alarma falsa trimite medicii degeaba | M | S | Scazut | Operatorul confirma pe imagine |

## Surse

- [NDSS 2023: Drone Security and the Mysterious Case of DJI's DroneID](https://www.ndss-symposium.org/ndss-paper/drone-security-and-the-mysterious-case-of-djis-droneid/) si [comunicatul Ruhr-Universitat Bochum](https://news.rub.de/english/press-releases/2023-03-02-it-security-security-vulnerabilities-detected-drones-made-dji)
- [DJI Dock 3, anunt de lansare (AES-256 pentru date)](https://enterprise.dji.com/news/detail/dock-3-release), [Dock 3 FAQ (O4+ Enterprise)](https://enterprise.dji.com/dock-3/faq), [Dock 3 specs](https://enterprise.dji.com/dock-3/specs)
- [Regulamentul (UE) 2019/945, text consolidat](https://eur-lex.europa.eu/eli/reg_del/2019/945)
- [AVSS parasuta M4D/M4TD, zbor peste oameni](https://www.suasnews.com/2025/12/avss-now-offers-over-people-compliance-for-the-new-dji-m4d-and-m4td/), [ASTM F3322-24a](https://store.astm.org/f3322-24a.html)
