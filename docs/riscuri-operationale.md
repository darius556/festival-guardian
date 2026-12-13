# Riscuri operationale: tot ce poate merge prost cu dronele

Completeaza `docs/securitate.md` (atacuri informatice + failsafe-uri) si `docs/calcule.md` (flota, costuri).
Marcaj: **[V]** = verificat in sursa publica sau in cod; **[E]** = estimarea / presupunerea noastra, de confirmat cu DJI, un operator autorizat sau AACR.
Probabilitate / impact: S = scazut, M = mediu, R = ridicat. Probabilitatea e pe un festival de 5 zile, nu pe un zbor.

Ipoteze de baza: DJI Matrice 4TD + Dock 3, patrulare la 40 m, 5 m/s, pe culoare la marginea zonelor dense; far deasupra pacientului la 20-25 m; turnuri de ceata la sol; operator SMURD confirma orice alerta. Drona IP55, docul IP56, -30..50 C, vant max 12 m/s **[V]** (enterprise.dji.com/dock-3/specs).

## Regula de aur (de spus in pitch)

**Drona nu sta fix deasupra unei multimi dense.** Patruleaza pe culoare, langa garduri, deasupra zonelor tehnice, si vede oblic cu zoom termal. Deasupra oamenilor trece doar scurt, cand coboara spre pacient, si doar unde densitatea permite (EU 2019/947 art. 2(3): "adunare" = oamenii nu se pot indeparta din cauza densitatii **[V]**). Asa, aproape orice defect de mai jos se termina pe un culoar gol, nu pe un om.

## 1. Atacuri si gesturi din public

| Scenariu | P | I | Ce se intampla | Masura reala |
|---|---|---|---|---|
| Bere / doza / sticla aruncata | M | S la 40 m, M la far | Aruncarea verticala de mana atinge rar 40 m **[E]**; farul la 20-25 m e mai expus | Patrulare 40 m; far la 20-25 m, nu sub 15 m; daca IMU vede impact -> urca + RTH; elicele lovite = vibratii -> aterizare pe punct liber |
| Bere varsata pe drona (de la mica inaltime, pe doc) | S | S | IP55 rezista la jet de apa **[V]**; zahar/lipici pe senzori | Docul e in zona tehnica cu gard; inspectie vizuala la fiecare schimb |
| Pointer laser | M | S | Orbeste temporar camera optica; termica mai putin afectata **[E]** | Alerta nu se confirma doar pe o imagine: operator + a doua drona; laserele sunt deja interzise de regulamentele de festival **[E]**; jurnal cu pozitia sursei pentru paza |
| Drona a unui spectator / pirat | M | M | Risc de coliziune | Regulamentul Beach, Please! interzice dronele participantilor (6.2(bb), 6.7) **[V]**; operatorul vede traficul din jur; ADS-B pe Matrice 4 **[E]** (nu vede drone mici); la intruziune flota urca sau se opreste in culoar |
| Prastie, pietre, "vanatoare" de drona | S | M | Comportament de grup provocat de prezenta dronei | Altitudine; drona nu "sta la vedere" jos decat la incident; anunt pe ecrane: "drona medicala, nu filmeaza fete" |
| Panica provocata de drona (zgomot, lumini, "ne filmeaza") | S | M | Miscare brusca intr-o zona densa = risc de strivire | Fara stroboscop deasupra multimii dense, doar langa pacient si cu culoare medicala; zgomotul la 40 m e acoperit de muzica **[E]**; comunicare inainte de festival (site, ecrane) |
| Furt / vandalism la doc | S | M | Docul are 100+ kg si sta in perimetru **[E]** | Docuri in zone tehnice cu acces controlat (backstage, langa punctele medicale), camera pe doc, alarma la deschidere |

## 2. Defecte tehnice in zbor

| Scenariu | P | I | Ce se intampla | Masura reala |
|---|---|---|---|---|
| Bateria se termina deasupra multimii | S | R | Cel mai grav caz: cadere | RTH automat la prag calculat dupa distanta pana la doc (functie DJI **[V]**); noi rotim la 25% (in cod), nu la 10%; drona de rezerva preia sectorul inainte ca prima sa plece; traseul RTH pe culoare, nu peste miez |
| Defect motor / elice | S | R | Cadere | Parasuta ASTM F3322 (AVSS anunta model pentru Matrice 4, acceptat FAA pentru zbor peste oameni **[E]**, de confirmat); fara zbor deasupra miezului; verificare pre-zbor automata a docului |
| Pierdere legatura radio cu docul | S | M | Drona nu mai primeste comenzi | Failsafe RTH la pierdere semnal **[V]**; altitudinea RTH peste truss/macarale; docuri suprapuse ca acoperire |
| Pierdere internet / 4G intre doc si consola | M | M | Consola nu mai primeste video; zborul continua | Docul zboara autonom fara internet **[E]**; legatura de rezerva (alt operator 4G / fibra in zona tehnica); consola anunta "sector orb" si paza trimite om pe jos |
| Interferente RF: scena (microfoane, in-ear, DMX wireless), 155k telefoane | R | M | Reteaua celulara e saturata la varf; benzile 2.4/5.8 GHz sunt aglomerate **[E]** | Scanare spectru in ziua montajului; coordonare frecvente cu productia scenei; nu ne bazam pe 4G public pentru comanda |
| GPS slab / bruiat / spoofing | S | R | Pozitie falsa sau pierduta | Detalii in `securitate.md`; la anomalie: mentinere pozitie pe vizual, apoi aterizare pe punct liber predefinit |
| Coliziune intre drone | S | R | Doua drone in acelasi loc | Sectoare separate pe altitudini diferite (ex. 38 / 42 m) **[E]**; un singur software de planificare pentru toata flota |
| Coliziune cu scena, macarale camere, truss, baloane, artificii, pirotehnie | M | R | Obstacole care se misca sau apar doar la show | Geofence pe scena si turnuri cu marja 5 m (in cod **[V]**); flota la sol in timpul focului de artificii si al pirotehniei (programul show-ului intra in sistem); senzori de evitare obstacole ai dronei ca a doua plasa **[E]** |
| Vant > 12 m/s, rafale | M | M | Drona nu mai tine pozitia | Limita 12 m/s **[V]**; in cod dronele raman in doc peste prag; anemometru pe doc |
| Ploaie, furtuna, fulgere | M | M | IP55 tine ploaia, nu fulgerele | Ploaie usoara: zbor; furtuna: flota la sol (in cod `OPRIRE_LA_PLOAIE`); atunci festivalul oricum evacueaza |
| Canicula 40+ C, soare pe doc | M | S | Bateria se incarca mai greu, autonomie mai mica | Operare pana la 50 C **[V]**; docul are climatizare **[E]**; se rotesc mai des dronele, de aceea avem N+2 |
| Praf, nisip | M | S | Senzori murdari, elice uzate | Curatare zilnica, elice schimbate dupa program |
| Noapte, fum de la scena | R | S | Optica vede prost | Camera termica lucreaza noaptea si prin fum usor **[E]**; acolo e de fapt avantajul nostru |

## 3. Erori ale detectiei (AI)

| Scenariu | P | I | Ce se intampla | Masura reala |
|---|---|---|---|---|
| Alarma falsa: oameni stau intinsi, dorm, danseaza pe jos | R | S | Medicii pleaca degeaba | Regula: intins + nemiscat 45 s + zona cu risc (in cod **[V]**); operatorul confirma pe imagine inainte de orice echipaj; "Investigheaza" trimite intai drona mai aproape |
| Detectie ratata (pacient sub un cort, in umbra, acoperit de alti oameni) | M | R | Nu vedem pe cineva | Sistemul nu inlocuieste nimic: SMURD, paza si 112 raman; noi adaugam ochi, nu scoatem oameni |
| Termic pacalit (bauturi calde, pirotehnie, suprafete incinse de soare) | M | S | Puncte calde false | Riscul de zona = 50% WBGT + 30% densitate + 20% timp de stationare, nu un singur pixel |
| Operator suprasolicitat (multe alerte simultan la varf) | M | M | Alerte ignorate | Coada cu prioritati; alarmele false se inchid dintr-un clic; al doilea operator la varf; drona ramane pe pacient pana la confirmare |
| Ceata porneste unde e prea aglomerat | S | M | Ud + aglomerat = podea alunecoasa, panica | In cod: turnul porneste doar daca densitatea e <= 3 oameni/m2, altfel alerta de densitate |

## 4. Legal, date si reputatie

| Scenariu | P | I | Masura reala |
|---|---|---|---|
| Plangere GDPR ("m-ati filmat") | M | M | Termic 640x512 de la 40 m nu identifica fete; fara recunoastere faciala; inregistrare doar la incident; DPIA (art. 35(3)(c)); regulamentul B,P! are deja monitorizare video "pentru siguranta" (10.1-10.2) **[V]**, adaugam o linie pentru aer/termic |
| Zbor fara autorizatie | S (daca facem treaba) | R | Categoria specifica: SORA + autorizatie AACR **[V]**; avize MApN / ROMATSA dupa zona **[V]**; pana atunci Faza 1 = camere termice fixe + ceata la sol |
| Incident mediatic ("drona a cazut la festival") | S | R | Parasuta + culoare + jurnal complet de zbor; asigurare RCA pentru drone (obligatorie UE peste 20 kg; recomandata oricum) **[E]** |
| Interdictie vanzari DJI (SUA, FCC 2026) | M | M | Software-ul nu depinde de DJI: merge pe orice drona-in-cutie **[V]** (sursa in `verificare-cifre-legal.md`) |

## 5. Ce e deja in prototip (de aratat juriului)

`VANT_MAXIM`, `OPRIRE_LA_PLOAIE`, geofence scena/turnuri, rotatie la baterie, drona de rezerva, prag densitate pentru ceata, regula 45 s, operator in bucla (`dispecerat.js`). Restul (parasuta, RF, ADS-B) e hardware si proceduri, nu cod.

## Q&A juriu (raspunsuri scurte)

**Ce faceti daca cineva arunca cu o bere in drona?**
Nu ajunge: patrulam la 40 de metri. Farul de deasupra pacientului sta la 20-25 de metri, langa echipaj. Daca totusi o loveste, urca si se intoarce la doc.

**Daca moare bateria peste multime?**
Nu ajunge acolo. Drona pleaca spre doc la 25%, iar rezerva ii ia locul inainte. Traseul de intoarcere e pe culoare, nu peste oameni.

**Si daca pica un motor?**
Parasuta certificata ASTM F3322 si o regula simpla: nu stam fix deasupra multimii dense. Patrulam pe margini si vedem oblic.

**Nu se bruiaza cu toata aparatura de la scena si 155.000 de telefoane?**
Comanda nu trece prin reteaua publica. Scanam spectrul la montaj si coordonam frecventele cu productia. Daca pierde semnalul, drona se intoarce singura.

**Cate alarme false o sa aveti, oamenii stau pe jos?**
Multe detectii, putine alarme. Trebuie sa fie intins, nemiscat 45 de secunde, intr-o zona cu risc. Si niciun medic nu pleaca fara confirmarea operatorului.

**Artificii, macarale de filmare, vant?**
Geofence pe scena, flota la sol in timpul focului de artificii, la peste 12 m/s vant si la furtuna. Sunt deja in cod.

**Nu sperie lumea o drona care clipeste?**
Clipeste doar deasupra pacientului, ca un far pentru medici. Restul timpului e o drona la 40 de metri pe care nu o auzi peste muzica.

**E legal?**
Categoria specifica, cu evaluare SORA si autorizatie AACR. Pana o obtinem, incepem cu camere termice fixe si ceata la sol. Dronele vin in faza 2.

**Ce se intampla daca AI-ul rateaza pe cineva?**
Nu inlocuim pe nimeni. SMURD, paza si 112 merg ca acum. Noi adaugam ochi din aer care nu obosesc.

## Surse

- DJI Dock 3 / Matrice 4TD specs: https://enterprise.dji.com/dock-3/specs
- EU 2019/947 (art. 2(3), 6, 11-12): https://eur-lex.europa.eu/eli/reg_impl/2019/947/oj
- Regulament Beach, Please!: https://beach-please.ro/rules
- GDPR art. 35: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Cifre verificate, costuri, avize RO: `/mnt/project-files/pitch-research/verificare-cifre-legal.md` si `docs/securitate.md`
