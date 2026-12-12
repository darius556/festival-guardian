# Festival Guardian - Script demo de 3 minute la masa juriului

Obiectiv: in 3 minute aratam juriului ca **gasim o persoana cazuta si prevenim strivirea inainte ca echipajul SMURD sa piarda minute critice cautand in multime**.

## Pregatire inainte sa vina juriul (30 s)

1. Pe laptop: deschide `harta.html?prezentare=1` in Chrome, fullscreen (`F11`). Verifica sa nu fie pe mute (ca sa se auda soneria si beep-ul farului).
2. Pe masa, langa laptop: pune afisul A4 printat din `qr.html` (cu codul QR spre `darius556.github.io/festival-guardian/telefon.html`).
3. Pe al doilea telefon/tableta langa laptop: deschide `echipaj.html` deja deblocat cu cheia de acces oferita de organizator si lasa deschisa fila **Echipaje** (arata live toate cele 4 echipaje: `SMURD 1` si `SMURD 2` la cort, `SMURD 3` la post Scena A, `SMURD 4` la post Scena B).

---

## Pas cu pas (3 minute exact)

### 0:00 - 0:25 | Problema + QR pe telefonul juratului
- **Ce facem:** Invitam un jurat sa scaneze afisul QR de pe masa (`qr.html`), sa deschida `telefon.html` si sa apese **Activeaza** (tine telefonul cu ecranul aprins).
- **Ce spunem:**
  > "La Beach, Please 2024 au fost peste 1.500 de interventii medicale si 99 de lesinuri; la Untold 2016, 1.640 de asistati. Partea grea pentru SMURD nu e tratamentul, ci sa gaseasca un om cazut intr-o mare de 100.000 de oameni. Va rog sa scanati QR-ul de pe masa si sa apasati Activeaza - in doua minute o sa va sune telefonul exact ca unui operator SMURD."

### 0:25 - 0:50 | Flota autonoma 3D si harta de risc (`Shift+1`)
- **Ce apasam:** `Shift+1` (12:00, Harta de caldura) -> **Porneste demo** -> viteza `x120`. Click pe chip-ul **Tot** sau tasta `2` (Urmarire D1) si scurt `T` (Termic), apoi inapoi `T` si `1` (Ansamblu).
- **Ce spunem:**
  > "Avem 6 drone termice autonome in aer si 2 rezerve in docuri de incarcare. Fiecare drona patruleaza peste zonele cu public, iar amprenta ei termica construieste harta de risc in timp real din caldura WBGT, densitate si timpul cat sta lumea pe loc."

### 0:50 - 1:15 | Human-in-the-loop: alarma falsa (`Shift+2`)
- **Ce apasam:** `Shift+2` (12:25, Alarma falsa) -> **Porneste demo** (`x120`). La ~12:35 drona ajunge peste omul intins pe patura la soare si apare cardul de verificare cu livestream termic. Apasam **Alarma falsa**.
- **Ce spunem:**
  > "Regula de aur: AI-ul doar semnaleaza, niciodata nu trimite singur ambulanta. Aici cineva doarme pe o patura la soare. Operatorul SMURD vede imaginea termica live, apasa Alarma falsa si drona revine imediat in patrula. Cineva care se odihneste la umbra nici nu declanseaza alerta."

### 1:15 - 1:45 | Turnuri de ceata si regula anti-strivire (`Shift+3`, apoi `Shift+4`)
- **Ce apasam:**
  - `Shift+3` (12:55, Turnuri de ceata) -> **Porneste demo** (`x120`): aratam turnurile turcoaz care pornesc automat in zonele fierbinti, cu **puf vizibil de abur deasupra turnului timp de 2-3 s**.
  - `Shift+4` (13:25, Culoar de evacuare) -> **Porneste demo** (`x120`): aratam poligonul rosu din fata scenei + eticheta `Estimare multime - Densitate mare`.
- **Ce spunem:**
  > "Dronele nu cara niciodata apa, pentru ca legal si tehnic e impracticabil. Cand o zona se incinge si densitatea e sigura, pornesc automat turnurile de ceata de la sol, racind cu ~3 grade. Dar in fata scenei densitatea trece de 3 oameni pe metru patrat: regula noastra blocheaza automat ceata ca sa nu provoace panica si ridica alerta Deschideti culoar."

### 1:45 - 2:00 | Schimb de baterie fara pierdere de acoperire (`Shift+5`)
- **Ce apasam:** `Shift+5` (13:32, Schimb baterie) -> **Porneste demo** (`x120`). Aratam cardul **Flota** din stanga: D2 coboara spre pragul de baterie si o rezerva din doc ii preia sectorul din zbor.
- **Ce spunem:**
  > "Drona D2 scade la pragul de rezerva. O rezerva incarcata decoleaza din doc si ii preia sectorul din zbor, apoi D2 se incarca in 27 de minute (specificatii DJI Dock 3). Acoperirea peste multime ramane peste 99%."

### 2:00 - 2:45 | Momentul WOW: om cazut + telefonul juratului suna (`Shift+6`)
- **Ce apasam:** `Shift+6` (13:55, Persoana cazuta) -> **Porneste demo** (`x120`).
  - La ~14:04 drona detecteaza persoana cazuta langa Bar 2 si intra in verificare.
  - **MOMENTUL CHEIE:** **telefonul juratului suna live** (si vibreaza) cu alerta `Persoana cazuta`! Juratul apasa **Accepta** pe telefon si vede transmisia termica live a dronei.
  - Pe laptop apasam **Confirma** (rosu).
  - Dam zoom aproape pe Bar 2 (sau click pe drona far): se vede drona 3D coborata la 8 m clipind **rosu/albastru** ca far aerian (cu beep), iar pe harta **SMURD 1** pleaca din cort cu eticheta rosie **`S1`** pana la pacient.
  - Aratam telefonul/tableta cu `echipaj.html` (fila **Echipaje**, unde sunt toate cele 4 echipaje: `SMURD 1-2` cort, `SMURD 3` post Scena A, `SMURD 4` post Scena B): **SMURD 1** afiseaza live **`In drum spre Bar 2`**, apoi dupa preluare trece automat in **`Revine la post`**.
- **Ce spunem:**
  > "Acum cade o persoana langa Bar 2. Uitati-va la telefonul dumneavoastra: suna exact cand drona ajunge deasupra. Operatorul vede imaginea termica, apasa Confirma, drona coboara la 8 metri ca far luminos si sonor, pe harta eticheta rosie S1 pleaca din cort, iar in aplicatia SMURD vedeti live cele 4 echipaje: SMURD 1 trece pe In drum spre Bar 2, apoi pe Revine la post dupa preluare."

### 2:45 - 3:00 | Raport organizator + concluzie
- **Ce apasam:** Deschidem tab-ul `raport.html` (deja preincarcat sau click din link). Aratam cele 7 KPI (`100.000 oameni`, `2,5 min detectie`, `7,2 min medici`, `99,8% acoperire`) si butonul `Printeaza / PDF`.
- **Ce spunem:**
  > "La final de seara, organizatorul primeste automat raportul zilei cu timpii de interventie, zonele fierbinti si recomandari pentru a doua zi. Fara recunoastere faciala, fara inregistrare permanenta - doar siguranta rapida cu omul in bucla."

---

## 5 intrebari probabile ale juriului si raspunsuri scurte

### 1. Cat costa in realitate un astfel de sistem?
- Un set industrial autonom (**DJI Dock 3 + Matrice 4TD** cu camera termica 640x512 si IP55) costa in jur de **20.000 EUR**.
- Pentru un festival mare (~10-20 ha) estimam **~7 drone + 7 docuri per 10 ha**, inchiriate sezonier (model B2B / Safety-as-a-Service) si impartite pe mai multe festivaluri pe vara, astfel incat costul per editie este o fractiune din bugetul de securitate si asigurare.

### 2. Cum rezolvati GDPR si confidentialitatea?
- Temeiul legal este **interesul vital** (art. 6(1)(d) GDPR) pentru interventii medicale de urgenta, sustinut de o evaluare **DPIA** inainte de eveniment si informare la intrare.
- **Zero recunoastere faciala**, rezolutie termica care nu identifica persoane, si **fara inregistrare permanenta** - fluxul video live se deschide strict pe durata unei alerte si nu se stocheaza.

### 3. Ce spune legea dronelor despre zborul peste multimi?
- In UE (**Regulamentul 2019/947**), zborul peste adunari de persoane intra in **categoria specifica** si necesita autorizare **AACR** pe baza analizei de risc SORA, geofencing strict (ocolirea scenelor si turnurilor) si limita de vant (12 m/s, la sol automat pe ploaie/vant).
- De aceea avem lansare in doua faze: **Faza 1** porneste imediat fara avize de zbor, cu **camere termice fixe pe stalpi + turnuri de ceata + consola SMURD**, iar **Faza 2** adauga dronele dupa obtinerea autorizarii AACR.

### 4. De ce nu exista deja asa ceva la festivaluri?
- Componentele exista separat (drone de inspectie, tunuri de ceata, camere CCTV, dispecerat SMURD), dar nimeni nu le-a legat intr-un **flux medical unitar**: harta de risc WBGT + densitate, automatizarea cetei cu blocaj de siguranta la strivire (`> 3 oameni/m2`), filtrare human-in-the-loop si ghidare cu far aerian direct catre echipajul din teren.

### 5. Cine plateste pentru produs?
- **Organizatorul festivalului** (abonament per editie / sezon, B2B). La 100.000 de participanti, un singur incident grav de strivire sau lesin nedescoperit la timp costa enorm ca raspundere juridica, prime de asigurare, imagine si sponsori; in plus, organizatorul primeste si raportul operativ de densitate (`raport.html`) pentru optimizarea scenelor, barurilor si fluxurilor.
