# Cum functioneaza Festival Guardian (algoritmi explicati simplu)

Acest ghid explica cele 5 mecanisme matematice din cod pe intelesul oricui, fara termeni tehnici complicati. Fiecare sectiune are o explicatie scurta si un exemplu concret cu cifre reale din simulare.

---

## 1. Formula de risc (50% WBGT + 30% densitate + 20% stationare)

Festivalul este impartit intr-o tabla de sah cu 240 de patrate (20 pe 12), fiecare patrat avand 30 pe 30 de metri reali (900 m2). In fiecare pas, programul da fiecarui patrat o nota de pericol de la 0 la 100 combinand trei lucruri: cat de sufocanta e caldura (50%, masurata prin indicele WBGT care tine cont si de temperatura, si de umiditate, cu +2 C in soare, -3 C la umbra si -3 C sub ceata), cat de inghesuiti sunt oamenii (30%, de la 0 la 4 oameni/m2) si de cat timp stau pe loc fara sa se miste (20%, pana la 120 de minute, doar unde densitatea e cel putin 1 om/m2). Sub 40 patratul este verde (sigur), intre 40 si 70 este galben (atentie), iar peste 70 devine rosu (pericol: porneste ceata sau cere culoar de evacuare).

**Exemplu cu cifre:** La ora 13:30 langa Bar 1 (in plin soare, fara ceata pornita inca), WBGT din aer este **30,5 C**, plus **+2 C** de la soare = **32,5 C**. Deoarece 32,5 C depaseste maximul de 32 C, partea de caldura ia nota maxima **100** (50% x 100 = **50 puncte**). In acel patrat sunt cam **2,5 oameni/m2** din pragul maxim de 4, deci partea de densitate ia 62,5 (30% x 62,5 = **18,8 puncte**). Multimea sta acolo de **60 de minute** din 120, deci stationarea ia 50 (20% x 50 = **10 puncte**). Total: **50 + 18,8 + 10 = 78,8 puncte -> ZONA ROSIE** (peste 70), iar turnul din apropiere porneste ceata si raceste patratul cu 3 C.

---

## 2. Plasarea turnurilor de ceata (greedy max-coverage)

In loc sa punem turnurile de ceata la intamplare, programul le alege pozitia matematic la pornire printr-un algoritm numit **greedy** ("lacom" pentru acoperire maxima): la fiecare pas pune urmatorul turn in locul care ajuta cei mai multi oameni inca neacoperiti. Fiecare patrat primeste o greutate egala cu numarul de oameni din el, cu doua reguli inteligente: oamenii de la umbra conteaza doar pe jumatate (au mai putina nevoie de ceata), iar zonele de strivire (>3 oameni/m2) primesc greutatea **0** (pentru ca acolo nu pulverizam niciodata). In plus, algoritmul nu pune turnuri pe scena, baruri sau cortul medical si pastreaza o distanta minima de 60 m reali (de doua ori raza de ~30 m) intre oricare doua turnuri, ca cercurile de ceata sa nu se risipeasca suprapunandu-se.

**Exemplu cu cifre:** Avem **10 turnuri** de amplasat, fiecare tun batand pe o raza de **~30 m** (acoperire **~4.600 m2 (tun 30 m)**). La pasul 1, algoritmul verifica toate locurile libere si vede ca un punct langa zona aglomerata din vest acopera **1.800 de oameni** neacoperiti (cu densitate sub 3/m2), mai mult decat orice alt punct -> pune **T1** acolo si marcheaza acei oameni ca "acoperiti". La pasul 2, ignora oamenii deja acoperiti de T1 si toate locurile aflate la mai putin de 60 m de T1, gaseste urmatorul varf (de exemplu **1.650 de oameni** in alta zona expusa la soare) si pune **T2** acolo. Repeta de 10 ori, maximizand numarul de oameni protejati fara suprapuneri.

---

## 3. Sweep-ul dronelor (boustrophedon) si acoperirea vecinilor

Harta festivalului este taiata in 6 fasii verticale egale (sectoare), fiecare patrulata de cate o drona. Drona nu zboara la intamplare, ci in model **boustrophedon** ("ca plugul pe ogor"): urca drept pe o banda din sud pana in nord, face un pas lateral cat latimea vazuta de camera termica si coboara drept pe banda urmatoare, in ciclu inchis, ca niciun metru patrat sa nu ramana nescanat. Daca o drona trebuie sa paraseasca patrula si sa zboare in linie dreapta la o persoana cazuta, cele doua drone vecine isi largesc automat fasiile fiecare pana la mijlocul sectorului ramas liber, astfel incat supravegherea continua fara goluri pana cand drona revine.

**Exemplu cu cifre:** Terenul real are **600 m latime pe 360 m lungime**, deci fiecare dintre cele **6 sectoare** are **100 m latime**. Camera termica vede de sus o pata cu raza de **30 m reali** (diametru **60 m**), asa ca distanta maxima dintre doua benzi alaturate este de **60 m**: 100 / 60 rotunjit in sus inseamna **2 benzi verticale** per sector (urca pe banda din stanga 360 m, trece la dreapta, coboara 360 m). Cand la 12:32 drona **D2** (Sector 2) zboara la o alerta, vecinii **D1** (Sector 1) si **D3** (Sector 3) preiau automat fiecare cate **50 m** din Sectorul 2 (fasiile lor devin temporar de 150 m latime, cu 3 benzi), iar cand D2 se intoarce la patrulare, toti revin la fasiile initiale de 100 m.

---

## 4. Rotatia bateriilor (acoperire continua 100%)

O drona nu poate zbura la nesfarsit, asa ca flota functioneaza in schimburi automate cu **6 drone in aer** si **2 rezerve incarcate** in docuri. Dronele nu incep toate cu exact aceeasi baterie (pornire esalonata), ca sa nu se descarce toate in acelasi minut. De indata ce o drona scade sub pragul de siguranta de **25%**, ea isi preda sectorul, zboara inapoi la docul ei si se incarca pana la **95%**, timp in care cea mai apropiata rezerva din doc (cu cel putin **90%** baterie) decoleaza in exact acelasi pas si ii preia sectorul fara nicio secunda de pauza.

**Exemplu cu cifre:** In lumea reala, **DJI Dock 3 + Matrice 4TD** zboara pana la **54 de minute** (in conditii de laborator) si se incarca de la **15% la 95% in 27 de minute** (aproximativ **3% pe minut**). In simulare, **D2** porneste esalonat cu **67%**, restul dronelor active au **100%**, iar rezervele **D7** si **D8** stau in doc la **95%**. Pe la ora **13:48**, bateria lui **D2** coboara la **25%**: D2 elibereaza Sectorul 2 si pleaca spre docul K2, iar in acelasi moment **D7** (95%) decoleaza spre Sectorul 2. D2 ajunge in doc si se incarca la loc pana la 95% in ~24 de minute, timp in care acoperirea festivalului ramane **100%**.

---

## 5. Detectia omului cazut (filtre automate + om in bucla)

La un festival, sute de oameni stau intinsi pe iarba, deci sistemul nu are voie sa dea alerta pentru fiecare om culcat. De aceea aplicam doua filtre automate inainte ca operatorul SMURD sa fie deranjat: persoana trebuie sa fie culcata si complet nemiscata cel putin **3 minute** (180 de secunde), iar patratul in care se afla trebuie sa aiba un scor de risc de cel putin **40** (zona cel putin galbena; la umbra WBGT scade cu -3 C, asa ca cine se odihneste la umbra nu declanseaza alerta). Cand ambele conditii sunt indeplinite, sistemul doar semnaleaza cazul: drona sectorului zboara deasupra, porneste apelul cu livestream, iar **operatorul SMURD** apasa **Alarma falsa** (drona pleaca inapoi) sau **Confirma** (drona coboara ca far luminos si sonor si ghideaza medicii la pacient).

**Exemplu cu cifre:** In scenariul nostru se intampla trei cazuri diferite ca sa arate toate filtrele:
1. La **12:30**, un om se intinde **la umbra**: zona ramane racoroasa (scor sub 40), deci nu apare nicio alerta.
2. Tot la **12:30**, alt om se intinde pe o patura **in plin soare** (scor >= 40): dupa **3 minute** nemiscat (ora **12:32**), apare alerta, **D2** ajunge deasupra in **2 minute** (12:35), dar operatorul vede pe livestream ca doar doarme si apasa **Alarma falsa**.
3. La **14:00**, o persoana cade langa **Bar 2** in soare (scor ~59, WBGT ~34 C): dupa **3 minute** nemiscata (**14:02**), **D6** ajunge deasupra in **1 minut** (**14:03**), operatorul apasa **Confirma**, drona porneste farul rosu/albastru cu beep, iar echipajul **SMURD 1** ajunge din cort in **7 minute** (**14:12**, **Rezolvat**).
