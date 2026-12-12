# Demo Runbook (2:30 live) - Festival Guardian

Ghid operational pentru prezentarea pe scena (Echipa DMT). Pastrati-l deschis pe al doilea laptop sau printat langa prezentator.

---

## 1. Checklist cu 10 minute inainte de scena

### Taburi deschise in Chrome (exact in aceasta ordine)
1. **Tab 1 — `slides.html`** (pe Slide 1, gata de `F` pentru fullscreen; sau `prezentare.html` daca juriul cere direct link-ul).
2. **Tab 2 — `index.html`** (consola SMURD **inainte de Start**, viteza implicita **x120**, zoom browser **100%**, consola F12 inchisa).
3. **Tab 3 — `ecran.html`** (ecran LED 16:9 de langa scena — conectat la `BroadcastChannel` + `ntfy.sh`, arata starea normala discreta).
4. **Tab 4 — `raport.html`** (deja incarcat, cu cardurile KPI, graficul WBGT/densitate si Top 3 zone gata randate).
5. **Tab 5 (optional, pentru intrebari) — `index.html?vant=13`** (dovedeste instant ca la vant 13 m/s toate dronele raman la sol) si **`tests/run.html`** (13/13 PASS).

### Sunet si afisaj laptop
- **Volum laptop:** 70-80% (daca sala are cablu audio la proiector, testeaza un beep scurt inainte; altfel boxa laptopului la maxim).
- **Notificari OS:** `Do Not Disturb` / `Focus Assist` **PORNIT** (zero pop-up-uri de mesaje sau Slack pe proiector).
- **Baterie si ecran:** laptopul in priza, sleep/screensaver oprit, bara de bookmarks ascunsa (`Ctrl+Shift+B` / `Cmd+Shift+B`).
- **Verificare rapida rezolutie:** uita-te pe proiector la Tab 2 (`index.html`): trebuie sa vezi intreaga bara de sus (inclusiv `LIVE`/`PAUZA`), harta completa si filele din stanga. Daca se inghesuie la 1366x768, pune zoom Chrome la **90%** (`Ctrl+-` o data).

### Telefoane (juriu + echipaj)
- **Telefon jurat (sau iPad/telefon demo langa laptop):** deschide `https://darius556.github.io/festival-guardian/telefon.html`, **volum la maxim**, scoate de pe Silent (pe iPhone butonul fizic lateral!), apasa **Activeaza** (trebuie sa se auda bip-ul scurt de confirmare si sa arate `Conectat, asteptam alerta`).
- **Telefon / tableta echipaj SMURD (al doilea dispozitiv):** deschide `https://darius556.github.io/festival-guardian/echipaj.html`, deblocheaza inainte de demo cu cheia de acces oferita de organizator si lasa deschisa fila **Echipaje** — se vad live toate cele 4 echipaje (`SMURD 1` si `SMURD 2` la cortul medical, `SMURD 3` la post Scena A, `SMURD 4` la post Scena B), toate `Disponibil`.
- **Nu bloca ecranele telefoanelor** (tine ecranele aprinse pana la prezentare).

### Retea si backup
- **Internet:** verifica Wi-Fi-ul salii; tine un **hotspot de telefon** pregatit ca backup instant.
- **Backup local:** copia repo-ului pe disc (Chrome deschide `index.html` si offline) + **video backup** pe telefon si pe stick USB.
- **Viteza demo:** porneste la **x120** (3 ore = 90 s reale), foloseste **Pauza** sau **x30** doar daca vrei sa arati ceva in detaliu, apoi revino pe **x120** ca sa incapi sigur in 2:30.

---

## 2. Secventa exacta de click-uri (Demo live — 2:30)

| Timp real | Ora sim | Ce apesi exact | Ce se vede pe ecran / telefoane | Ce spune vorbitorul |
|---|---|---|---|---|
| **0:00 - 0:15** | `12:00` | Pe **Tab 1 (`slides.html`)** -> 2 fraze scurte (Slide 1-2), apoi `Ctrl+2` (schimba pe **Tab 2 `index.html`**) si click pe **Start**. | Docurile se deschid, 6 drone decoleaza pe sectoare, 2 rezerve raman in doc, 10 turnuri sunt plasate matematic; antetul arata **100.000 oameni**. | "La Beach, Please 2024 au fost 1.500+ interventii medicale si 99 de lesinuri. Partea grea pentru SMURD nu e tratamentul, ci sa gasesti omul in multime. Pornim Festival Guardian: 6 drone pe sectoare, 2 rezerve in doc, 10 turnuri de ceata plasate matematic prin acoperire maxima." |
| **0:15 - 0:25** | `12:15 - 12:30` | Apasa tasta **`T`** (2-3 s), apoi tasta **`T`** din nou (inchide termic). | Harta trece pe vedere termica (aglomeratia din fata scenei straluceste mai tare), apoi revine pe harta de risc. | "Camera termica 640x512 vede semnaturi de caldura, fara recunoastere faciala. Fiecare patrat de 30x30 m primeste scor de risc: 50% caldura WBGT, 30% densitate, 20% stationare." |
| **0:25 - 0:45** | `12:32 - 12:36` | Lasa sa curga pana suna apelul (`D2`). Arata livestream-ul 2 s, apoi click pe **Alarma falsa** (butonul rosu `X`). | D2 opreste deasupra unei persoane pe patura in soare (D7 ii preia Sectorul 2). Apare cardul de apel; la click pe `Alarma falsa`, D2 revine in sector. Omul de la umbra nu da alerta. | "Primul caz: cineva sta nemiscat de 3 minute in soare. AI-ul doar semnaleaza, nu trimite singur medici. Operatorul SMURD vede pe livestream ca doarme pe patura si apasa Alarma falsa. Drona revine imediat; la umbra, unde e racoare, nici nu se declanseaza alerta." |
| **0:45 - 1:05** | `13:00 - 13:20` | Click pe fila **Zone** (in panoul din stanga) ca sa se vada riscul urcand la Bar stanga; arata turnul cand porneste. | Bar 1 (stanga) devine rosu (densitate sub 3/m2): turnul porneste cu un **puf de abur vizibil deasupra turnului (2-3 s)** si raceste zona cu -3 C. | "La 13:00 Bar 1 intra in rosu, dar densitatea e sigura. Turnurile de ceata de la sol pornesc automat — vedeti puful de ceata deasupra turnului — dronele nu cara niciodata apa." |
| **1:05 - 1:25** | `13:31 - 13:46` | Ramai pe **Tab 2 (`index.html`)** (sau 2 s pe **Tab 3 `ecran.html`**). | Fata scenei sare peste 3 oameni/m2 (varf ~7/m2): ceata ramane oprita, pulseaza inelul rosu **Deschideti culoar**, iar `ecran.html` devine rosu (`FACETI LOC`). Dupa 15 min sim multimea se raspandeste. | "In fata scenei densitatea depaseste 3 oameni pe metru patrat. Aici avem regula stricta: niciodata ceata intr-o strivire. Sistemul blocheaza turnul si cere deschiderea unui culoar, apoi multimea se elibereaza." |
| **1:25 - 1:40** | `13:36 - 13:40` | Click pe fila **Drone** (panoul din stanga) si arata `D2` + `D7` + `Acoperire` in antet. | `D2` scade sub 30% -> rezerva `D7` decoleaza si o schimba din zbor pe Sectorul 2 (`13:40`). `D2` merge la doc si se incarca. Acoperirea ramane `>= 96%`. | "D2 se apropie de rezerva de baterie. Rezerva D7 pleaca din doc si o schimba din zbor pe acelasi traseu; fiecare drona pastreaza mereu bateria de drum plus 15% rezerva. Acoperirea ramane peste 95% toata ziua." |
| **1:40 - 2:10** | `14:02 - 14:12` | Suna apelul (`D6`) pe consola **si pe telefonul juratului**. Lasa juratul sa apese **Accepta** pe telefon (2 s), apoi click **Confirma** (butonul rosu) in consola. Ridica scurt telefonul/tableta cu `echipaj.html` (fila **Echipaje**). | `D6` coboara la 8 m ca **far** (rosu/albastru + beep). Pe harta, **SMURD 1** pleaca din cort cu eticheta rosie **`S1`**. In aplicatia SMURD (4 echipaje: `SMURD 1-2` cort, `SMURD 3` post Scena A, `SMURD 4` post Scena B), **SMURD 1** trece pe **`In drum spre Bar 2`**, apoi dupa preluare pe **`Revine la post`**. | "La 14:02 cineva cade langa Bar 2. D6 ajunge in 1 minut, suna consola si telefonul operatorului. Apasam Confirma: D6 devine far luminos si sonor, pe harta vedeti eticheta rosie S1 plecand din cort, iar in aplicatia SMURD echipajul SMURD 1 trece live in 'In drum spre Bar 2', apoi 'Revine la post' dupa interventie." |
| **2:10 - 2:30** | `14:15 - 15:00` | `Ctrl+4` (schimba pe **Tab 4 `raport.html`**), scroll scurt peste grafic si Top 3 zone + recomandari. | Se vad 7 carduri KPI, graficul WBGT/densitate cu pragul 3/m2, tabelul incidentelor, Top 3 zone si recomandarile pentru ziua urmatoare + buton **Printeaza / PDF**. | "La finalul zilei, organizatorul primeste raportul automat cu zonele fierbinti si recomandarile pentru maine — de exemplu 2 puncte de apa la Bar 1 si culoar permanent la scena. In lumea reala pornim imediat in Faza 1 cu camere fixe si turnuri de ceata, apoi Faza 2 cu drone dupa aprobare AACR si DPIA GDPR. Multumim." |

---

## 3. Plan B pentru fiecare problema (fara panica)

| Problema | Ce apas exact | Ce spun calm juriului |
|---|---|---|
| **`ntfy.sh` nu merge / pica Wi-Fi-ul salii** | Demo-ul principal (`index.html`) merge **100% offline**; `ecran.html` in Tab 3 primeste oricum semnalele prin `BroadcastChannel` local (acelasi browser). Pentru a arata `ecran.html` manual apasa tastele **`2`** (caldura) sau **`3`** (culoar). | "Consola si ecranele din retea locala functioneaza complet offline, fara internet. Folosim `ntfy.sh` doar ca releu rapid pentru demo-ul pe telefonul mobil." |
| **Telefonul juratului nu suna** (sau iPhone blocheaza audio) | Deschide pe telefon `telefon.html?test=1`, apasa **Activeaza** si butonul mic **`Test alerta`** din coltul dreapta jos (sau arata direct apelul live + soneria din consola pe laptop). | "Pe iOS browserul blocheaza uneori sunetul daca ecranul a intrat in standby — declansez alerta locala de proba ca sa vedeti exact apelul si imaginea termica de pe mobil." |
| **Telefonul echipajului (`echipaj.html`) nu primeste misiunea** | Deschide `echipaj.html?test=1` pe telefon — in 1,5 s porneste misiunea locala demonstrativa (`Bar dreapta`, traseu simulat + butoane **Accept** / **Am ajuns** / **Pacient preluat**). | "Rulam aplicatia echipajului in modul de test local, care arata exact traseul pana la farul dronei si confirmarile in 3 pasi." |
| **Browserul ingheata / tabul se blocheaza** | `Ctrl+R` (refresh rapid pe Tab 2), click **Start** si lasa pe **x120** (seed 42 reporneste identic in 1 secunda). Daca laptopul se blocheaza complet, reda **video-ul backup** de pe telefon / stick USB sau deschide `index.html?auto=1` pe al doilea laptop. | "Simularea este 100% determinista pe seed 42, asa ca reporneste identic in o secunda; intre timp va arat si rezultatele complete ale zilei in raport." |
| **Proiectorul are rezolutie mica (1366x768 / 1280x720) si taie antetul** | Apasa **`Ctrl+-`** (sau **`Cmd+-`** pe Mac) o data (zoom 90%) sau de doua ori (80%), apoi **`F11`** (fullscreen browser). | *(Nu mentiona nimic — ajusteaza discret in 1 secunda inainte sa apesi Start.)* |
| **Am apasat gresit (ex. `Alarma falsa` la cazul real de la 14:02) sau am trecut de 15:00** | Nu te intoarce inapoi in timpul prezentarii: schimba direct pe **Tab 4 (`raport.html`)** unde toate incidentele, timpii (`gasit in 1 min, medici in 7 min`) si graficele sunt deja calculate corect pe seed 42. | "Aici in raportul zilei vedem exact rezultatul complet al interventiei: detectie in 1 minut, echipaj SMURD ajuns in 7 minute, acoperire medie 99,6%." |
| **Nu se aude beep-ul farului in sala** | Verifica volumul laptopului (tasta de volum sus) si arata vizual girofarul rosu-albastru care clipeste pe harta si in panoul **Incidente -> Monitorizare**. | "Pe teren drona are atat girofar vizual rosu-albastru la 8 metri inaltime, cat si semnal acustic; aici vedeti lumina de far si distanta in metri a echipajului SMURD." |
