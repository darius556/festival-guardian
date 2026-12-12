# Intrebari grele de la juriu (Q&A) - Festival Guardian

Raspunsuri scurte pentru prezentarea live. Toate cifrele provin din codul simularii si din `docs/calcule.md`.

## 1. Este legal sa zbori cu drone peste o multime de 100.000 de oameni in Romania?

Nu fara aprobare dedicata. Zborul peste adunari de oameni intra in categoria Specifica din regulamentul **EU 2019/947** si cere autorizare **AACR**. De aceea implementarea reala are doua faze: **Faza 1** porneste imediat cu camere termice fixe si turnuri de ceata la sol (fara aviz aviatic), iar **Faza 2** adauga dronele abia dupa aprobarea AACR si evaluarea GDPR (DPIA).

## 2. Cum respectati GDPR daca filmati 100.000 de participanti de sus?

Nu facem recunoastere faciala si nu inregistram continuu. Camera termica (**640x512**) vede semnaturi de caldura, nu identitati, iar inregistrarea porneste doar cand exista un incident. Decizia apartine unui operator uman (human-in-the-loop), iar inainte de folosirea reala este obligatoriu un **DPIA GDPR**.

## 3. De ce nu cara dronele apa ca sa raceasca direct multimea?

Din motive legale si de siguranta: transportul de lichid si zborul cu sarcina grea peste oameni sunt practic imposibil de autorizat. Dronele noastre nu cara niciodata apa; ele detecteaza zonele fierbinti si comanda **turnuri de ceata la sol** (tun tip Electric Zoo: raza **~30 m**, acoperire **~4.600 m2 (tun 30 m)** pe unitate).

## 4. Daca in fata scenei e cel mai cald, de ce opriti turnul de ceata acolo?

Avem o regula stricta: **nu pulverizam niciodata intr-o strivire**. Daca densitatea trece de **3 oameni/m2**, ceata poate provoca alunecare, panica sau impingere spre zona racita. In `risc.js`, peste 3 oameni/m2 turnul ramane oprit si sistemul ridica alerta de densitate (**Deschideti culoar**), ca securitatea sa elibereze zona.

## 5. Cum decideti unde puneti turnurile de ceata pe teren? Le puneti la ochi?

Nu, pozitiile sunt calculate matematic la pornire printr-un **algoritm greedy de acoperire maxima** (`amplaseazaTurnuri` din `risc.js`). Fiecare celula de 30 x 30 m primeste o pondere dupa numarul de oameni: zonele la umbra conteaza pe jumatate, iar zonele de strivire (>3 oameni/m2) au pondere **0**. Pe rand, algoritmul alege locul liber (nu pe scena, baruri sau cort, fara suprapunere de raze) care acopera cei mai multi oameni inca neacoperiti in raza de **~30 m**, iar consola arata procentul live de acoperire cu ceata.

## 6. In demo aveti 3 drone. Cate echipamente trebuie la un festival real de 100.000 de oameni?

Simularea ruleaza deja la scara de **100.000 de oameni** (1.500 de puncte, grila 20 x 12, celule de 30 x 30 m reali) cu 10 turnuri de ceata (fiecare acopera **~4.600 m2 (tun 30 m)**). Pentru o locatie reala, estimarea noastra pentru flota aeriana este de **~7 drone + 7 docuri per 10 ha**, astfel incat o parte sa fie mereu la incarcat fara sa cada acoperirea.

## 7. Dronele au baterie limitata. Ce faceti cand se descarca in mijlocul festivalului sau intr-o alerta?

Ne bazam pe **DJI Dock 3 + Matrice 4TD**: pana la **54 min** zbor maxim (in conditii de laborator) si incarcare **15-95% in 27 min**. Dronele pleaca esalonat (in demo: D1 100%, D2 67%, D3 95% in doc); sub **25%** bateria declanseaza intoarcerea la doc, iar drona incarcata din doc preia imediat sectorul, pastrand **acoperirea 100%**. Daca drona care pleaca avea o alerta neconfirmata, alerta revine in coada pentru alta drona; daca era deja confirmata, echipajul SMURD este deja pe drum.

## 8. Daca AI-ul greseste si trimite medicii degeaba sau rateaza un pacient?

Sistemul este strict **human-in-the-loop**: AI-ul nu trimite singur echipaje si nu pune diagnostic, ci doar semnaleaza o persoana culcata si nemiscata. Un **operator SMURD** vede imediat livestream-ul dronei si apasa **Confirma** sau **Alarma falsa**. Sistemul nu inlocuieste echipele din teren, ci scurteaza drastic timpul de cautare.

## 9. La festivaluri sute de oameni stau intinsi pe iarba. Nu o sa aveti avalansa de alarme false?

Avem doua filtre automate inainte sa apara cardul la operator (`risc.js`): persoana trebuie sa stea nemiscata cel putin **3 minute** si sa fie intr-o zona cu scor de risc **>= 40** (cel putin galbena). La umbra indicele WBGT scade cu **-3 C**, asa ca odihna normala la umbra nu declanseaza alerta. Pentru cazurile limita din soare (cineva care doarme pe patura), operatorul verifica livestream-ul in cateva secunde si apasa **Alarma falsa**, iar drona revine la patrulare.

## 10. De ce folositi WBGT si nu doar temperatura? De unde vine scorul 50 / 30 / 20?

Stresul termic real depinde de temperatura si umiditate, nu doar de gradele din aer; folosim aproximarea WBGT a Biroului de Meteorologie din Australia (la **28 C / 45%** WBGT este **26,5**, iar la **36 C** urca la **34,8**, ajustat cu **+2 C** in soare, **-3 C** la umbra si **-3 C** sub ceata). Scorul de risc combina **50% caldura** (WBGT 20-32), **30% densitate** (0-4 oameni/m2) si **20% timp de sedere** (pana la 120 min, acolo unde densitatea depaseste 1 om/m2): sub 40 verde, 40-70 galben, peste 70 rosu.

## 11. Chiar exista problema asta la festivalurile din Romania?

Da, si cifrele publice o confirma: la **Beach, Please! 2024** au fost **1.500+ interventii medicale** si **99 de cazuri de lesin**, iar la **Untold 2016** au fost **1.640 de persoane asistate** si **35 spitalizate**. Cea mai grea parte pentru echipajele medicale este sa gaseasca rapid pacientul intr-o multime compacta si sa observe o aglomerare periculoasa inainte sa devina strivire.

## 12. Cum gaseste echipajul SMURD pacientul in mijlocul multimii si al zgomotului?

Imediat ce operatorul apasa **Confirma**, drona trece in modul **far** (beacon): coboara deasupra pacientului (in HUD de la 40 m la 15 m), ramane la punct fix, clipeste rosu/albastru si emite semnal sonor. In paralel, pe panoul de comanda echipajul SMURD primeste traseul direct si distanta exacta in metri, mergand direct spre farul vizibil deasupra multimii.

## 13. Ce se intampla noaptea, pe praf sau pe ploaie?

Platforma **DJI Dock 3 + Matrice 4TD** are protectie **IP55** (rezistenta la praf si ploaie usoara), iar camera termica **640x512** functioneaza si noaptea, cand contrastul de temperatura al corpului uman este chiar mai clar. Daca vremea devine prea severa pentru zbor, dronele raman in siguranta in docuri, iar sistemul continua pe baza **Fazei 1** (camere termice fixe si turnuri de ceata).

## 14. Ce ruleaza real in prototip si ce este simulat?

In browser ruleaza real, fara biblioteci externe (HTML, CSS si JavaScript pur), calculul WBGT, harta de risc pe 20 x 12 zone, algoritmul greedy de amplasare a turnurilor, ciclurile de ceata (20 min pornit / 20 min pauza), regula anti-strivire (>3 oameni/m2), patrularea pe benzi si rotatia bateriilor. Multimea de **100.000 de oameni** este simulata cu un generator aleator cu seed fix (**SEED 42**) si cateva momente cheie la ore fixe, cu ceasul zilei la **120x** (12:00-15:00 in 90 s), ca demonstratia sa fie reproductibila de fiecare data.

## 15. Cine plateste si de ce ar adopta un organizator acest sistem?

Clientul este organizatorul de festivaluri mari, impreuna cu echipa medicala si de securitate (SMURD / paza), pentru ca incidentele de caldura si strivire aduc risc uman, legal si de imagine. Adoptia in **doua faze** reduce bariera de intrare: **Faza 1** (camere termice fixe + turnuri de ceata + consola de risc) poate fi instalata imediat la orice editie, iar **Faza 2** adauga flota autonoma cu docuri (~7 drone + 7 docuri per 10 ha) odata ce autorizarea **AACR (EU 2019/947)** si **DPIA GDPR** sunt finalizate.
