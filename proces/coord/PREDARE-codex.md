# Predare Codex — Festival Guardian

Actualizat: 12 decembrie 2026. Acest document pastreaza cererile utilizatorului din conversatie, rezultatele si regulile necesare continuarii. Nu inlocuieste AGENTS.md. Cererile explicite ale utilizatorului au prioritate fata de proprietarii vechi ai fisierelor.

## Cererea activa si feedbackul care are prioritate

Utilizatorul a respins prima versiune a dashboard-ului: nu ii place UI-ul, butonul Start era in mijlocul ecranului, butoanele pareau sa se deplaseze. A cerut inspiratie din UI-ul aplicatiei Beach, Please!, pornirea demo-ului intr-un colt separat si o delimitare clara ca aceasta comanda apartine demonstratiei.

Mesajul exact:

> ok deci nu imi place absolut deloc ui in primu rand butonu de start in mijloculu nicaierului fa-l undeva intr-un colt sa stea separat butoanele se misca ciudat si in mare parte arata ca pula inspirate din ui-ul aplicatiei beach please fa butonul de start pt demo undeva separat ca sa se intelega ca acela este doar petru demo de altfel cand esti la 90% usage fa un fiser .md cu absolut toate instructiuniile pe care ti l-eam dat si ce ai facut hai dai bataie

Documentul este creat preventiv, inainte de pragul de 90%. Ultima citire reusita la finalul acestei revizii: 97% utilizat din fereastra de 5 ore si 15% din cea saptamanala. Pragul de 90% a fost depasit intre doua verificari (75% -> 97%); predarea a fost actualizata imediat. Limitele sunt comune contului, nu doar acestui task. Verifica din nou utilizarea cand continui si actualizeaza aceasta predare la 90%.

## Toate solicitarile de lucru din conversatie, in ordine

### 1. Identitatea vizuala si imaginile

> Esti designerul brandului "Festival Guardian" (drone de siguranta pentru festivaluri). Stil unitar pentru toate imaginile: flat, minimal, ca iconitele iOS, colturi rotunjite, paleta: navy #0B1B3A, alb, rosu medical #E5484D, accent albastru #2F80ED. Fara text in imagini decat unde cer. Genereaza pe rand, fiecare PNG separat:
>
> 1. Logo: scut stilizat + silueta de drona deasupra unei multimi, fundal transparent, 1024x1024.
> 2. Iconita aplicatie (app icon) din logo, fundal navy, 1024x1024.
> 3. Set de 4 pini de harta rotunzi, fundal transparent, 256x256 fiecare: drona (albastru), echipaj medical cu cruce (rosu), turn de ceata cu picaturi (albastru deschis), persoana cazuta (rosu cu puls).
> 4. Poster vertical A4 pentru masa juriului: titlul "Scaneaza. Asteapta alerta." sus, spatiu alb patrat gol in centru pentru codul QR, jos "Festival Guardian - DMT".
> 5. Imagine 16:9 pentru slide-ul de deschidere: vedere izometrica a unui festival noaptea cu 3 drone deasupra si un cerc rosu pe un om cazut, stil flat.
> Dupa fiecare, intreaba-ma daca e ok inainte de urmatoarea.

Rezultat: exista `../outputs/01-festival-guardian-logo.png`. Conversatia a trecut la cod; celelalte imagini nu sunt declarate finalizate si nu trebuie generate automat fara revenirea la aceasta cerere si aprobarea fiecarei imagini.

### 2. Pregatirea repository-ului

Utilizatorul a indicat:

```sh
cd ~/hack
git clone https://github.com/darius556/festival-guardian fg-codex
cd fg-codex
codex
```

Clona folosita efectiv este in workspace-ul Codex, la calea absoluta de mai jos; nu presupune ca lucrezi in clona altui AI din `~/hack`.

### 3. Aplicatia echipajului SMURD

> git pull --rebase. Read AGENTS.md, telefon.js, dispecerat.js (read only). Create ONLY echipaj.html, echipaj.js, echipaj.css. Mobile-first (iPhone Safari + Android Chrome), Find My style (light, rounded cards, system-ui), Romanian without diacritics, no libraries.
> This is the phone of SMURD crew 1 on site:
> 1) Idle: "Echipaj SMURD 1 - Disponibil", big status toggle Disponibil/Ocupat.
> 2) Listen on the same ntfy topic constant as telefon.js. On message "misiune:<zona>:<x>:<y>" show full-screen mission card: "Persoana cazuta - Zona <zona>", distance + ETA, big green "Accept misiunea".
> 3) After accept: mini map (canvas) of the festival outline with the crew dot moving along the shortest path to the target, a pulsing beacon at the target labeled "Drona D6 - girofar activ", live ETA countdown, buttons "Am ajuns" and "Pacient preluat".
> 4) Each button posts "echipaj:accept|ajuns|preluat" to the same topic.
> 5) ?test=1 runs the whole flow without the dashboard.
> Put at the end of echipaj.js a comment with the exact fetch lines the dashboard must send/listen to. Commit "codex: aplicatie echipaj", git pull --rebase, git push.

Rezultat: commit `febbbc2 codex: aplicatie echipaj` in istoricul main. Cele trei fisiere exista.

### 4. Design unitar pentru paginile secundare

> git pull --rebase. Touch ONLY telefon.css, echipaj.css, ecran.css, raport.css, prezentare.css, slides.html. Make all secondary pages one consistent design system: same colors (navy #0B1B3A, white, red #E5484D, blue #2F80ED), same radius, spacing, font stack, buttons, use assets/ logo where it fits. Check every page at 390x844 and 1920x1080: no overflow, no clipped text, Romanian without diacritics. Commit "codex: design unitar", pull --rebase, push.

Rezultat: commit `41c9f27 codex: design unitar`. Prima executie a pastrat strict lista de fisiere; telefon.css nu era initial legat de HTML. Cererea urmatoare a autorizat separarea si legarea explicita a resurselor telefonului.

### 5. Canal comun intre telefon, echipaj si ecran

> git pull --rebase. Touch ONLY telefon.js, echipaj.js, ecran.js and a new comun.js. Extract the duplicated ntfy logic (topic constant, subscribe with auto-reconnect + backoff, publish with retry, local BroadcastChannel fallback between tabs) into comun.js as window.FG.canal, used by all three pages. Same behaviour, less code, file header + constants block per AGENTS.md. Test each page with ?test=1. Commit "codex: canal comun", pull --rebase, push.

La pull, telefon.js nu exista: logica era inline in telefon.html. Codex a cerut o exceptie pentru inlocuirea blocului inline cu `<script src="telefon.js"></script>`. Raspunsul utilizatorului:

> fa ce crezi ca e mai bine pentru logevitatea codului si ca celelalte 3 ai uri conectate sa inteleaga si ele ce se intampla

Apoi:

> continue

Rezultat: commit `3987291 codex: canal comun`, publicat. A introdus `comun.js`, a extras `telefon.js`, a conectat scripturile celor trei pagini si a aliniat subiectul echipajului din dispecerat cu subiectul comun. Verificari efectuate atunci: test local al transportului, reconectare/retry, paginile cu `?test=1`, fluxul intre taburi prin BroadcastChannel. Scratch-ul de test este in `../work/test-canal.cjs`, nu in produs. Codul transportului nu a fost modificat de reviziile UI ulterioare.

### 6. Prima cerere pentru dashboard

> git pull --rebase. You now own the dashboard look: stil.css, the header/panel markup in index.html, and only the rendering parts of dispecerat.js (do not change logic, events, ntfy, timings). Goal: Apple Find My quality. Left/right panel with segmented control, list rows with round icons, battery, status; clean header with 5 key metrics; incident card; consistent with design system (navy #0B1B3A, white, red #E5484D, blue #2F80ED, system-ui). Test 1366x768 and 1920x1080, index.html?prezentare=1, and tests/run.html must stay all PASS. Commit in small steps "codex: UI ...", pull --rebase, push.

Rezultat publicat: `225a44f codex: UI antet si panou unitar`, `fec7da7 codex: UI pictograme si card incident`. Au schimbat stil.css, markup-ul de randare din dispecerat.js si meta viewport/eticheta accesibila din index.html. Cinci indicatori, lista cu SVG-uri locale, card de incident. Testele au ramas 13/13 PASS dupa rebase. IMPORTANT: utilizatorul a respins aspectul acestei versiuni; nu o considera directia vizuala aprobata.

### 7. Revizia actuala

Mesajul integral este in prima sectiune. Inlocuieste directia Find My luminoasa a dashboard-ului cu inspiratie din Beach, Please!, mentinand paleta brandului si limitele asupra logicii. Nu autorizeaza rescrierea simularii sau a transportului.

## Ce s-a schimbat in revizia actuala

- `130cbb2 codex: UI comenzi demo separate in colt`: muta nodul existent `#start` intr-un footer creat de randare; textul devine `Porneste demo`. Handler-ul din lume.js ramane atasat aceluiasi nod.
- Footer separat cu eticheta DEMO, explicatia `Date fictive · control pentru prezentare`, vitezele existente si Start/Pauza/Continua in acelasi loc din coltul dreapta-jos.
- `b896341 codex: UI festival cu panouri si comenzi stabile`: revizia vizuala descrisa mai jos; teste finale 13/13 PASS si consola browserului fara erori.
- Tema inchisa navy, inspirata de lista si harta din capturile aplicatiei Beach, Please! de pe Google Play: https://play.google.com/store/apps/details?id=ro.beachplease.beachplease . Nu s-au copiat brandul sau asset-urile lor.
- Harta in stanga, resursele in dreapta. Titlul, filele si subsolul panoului raman fixe; se deruleaza numai lista activa.
- Protocolul demonstratiei este mutat in `Scenariul demo`, un element details din footer. ID-urile `pasi` si `descriere-pas` raman disponibile actualizarilor existente.
- Butoanele de zoom si straturile sunt in bara de sub harta, in afara cadrului canvasului. Nu se mai deplaseaza la redimensionarea imaginii.
- CSS-ul acumulat a fost inlocuit cu reguli coerente; au disparut suprascrierile contradictorii.
- Cardul incidentului este navy, are actiuni textuale si imagine incadrata fara deformare. La 1366x768 incape integral, fara scroll intern.
- Nu s-au schimbat functiile de decizie, handler-ele, ntfy, constantele de simulare sau temporizarile. `potrivesteHarta` pastreaza formula existenta.
- Fisiere produs atinse in aceasta revizie: numai `stil.css` si partea de randare din `dispecerat.js`. Acest document .md este exceptia ceruta explicit de utilizator.

## Verificari si cum continui

- `tests/run.html`: 13/13 PASS dupa separarea demo-ului si dupa noua structura. Se repeta dupa modificari noi sau dupa integrarea codului echipei.
- Browser: verificat 1366x768; 1920x1080; suplimentar 390x844 fara overflow orizontal sau texte care depasesc butoanele.
- Start -> Pauza -> Continua: loc identic. La 1366x768, in primul pas, Start si Pauza au avut aceleasi coordonate si dimensiuni.
- Masurare dupa noua structura la 1920x1080: pozitiile pentru `#file`, `#start`, `#comuta-caldura`, `#ansamblu` au fost identice inainte/dupa zoom si schimbarea filei.
- Toate filele (Drone, Zone, Echipaje, Incidente) au fost deschise. Confirmarea incidentului afiseaza pacientul in fila Incidente.
- Scenariu de incident: `index.html?prezentare=1&sari=6`, apoi Porneste demo. Butonul Pauza ramane accesibil chiar cand cardul este deschis.
- `node --check dispecerat.js` si `git diff --check` trecute.
- Nu declara ca ai testat pe un iPhone fizic sau in Safari nativ: verificarile acestei revizii sunt in browserul integrat cu dimensiuni de viewport controlate.

## Workspace si reguli de colaborare

- Repository: `https://github.com/darius556/festival-guardian`, branch `main`.
- Clona activa: `/Users/martin/Documents/Codex/2026-12-12/esti-designerul-brandului-festival-guardian-drone/fg-codex`.
- Serverul local folosit: `http://127.0.0.1:8768`, pornit cu `python3 -m http.server 8768 --bind 127.0.0.1` din clona. Daca sesiunea a expirat, reporneste-l.
- Citeste AGENTS.md. Sunt aplicabile skill-urile locale `.claude/skills/frontend-ui-engineering/SKILL.md` si `.claude/skills/incremental-implementation/SKILL.md`.
- JavaScript clasic, fara librarii/build. UI in romana fara diacritice. Foloseste system-ui, paleta brandului si logo-ul existent din assets/.
- Commit-uri mici `codex: UI ...`, pull --rebase, apoi push. Alti trei AI lucreaza in paralel: nu rescrie fisierele lor si nu amesteca modificarile lor in commit-urile tale.
- In timpul reviziei s-a integrat upstream `aee7cd4`, care aduce schimbari in decor.js, film.html/film.js si predarea lui B. Nu modifica aceste fisiere pentru acest task.
- `film.html` si testele construiesc propriul schelet cu #start. De aceea footer-ul se construieste in dispecerat.js, folosind butonul existent, fara sa ceara markup nou in fiecare consumator.
- Pentru istoricul final al commit-urilor dupa rebase, foloseste `git log --oneline --grep='codex:'`; hash-urile locale pot fi schimbate de rebase.
- Comunica simplu in romana. Nu opri lucrul pentru confirmari inutile. Daca apare o problema reala, explica exact ce ramane de rezolvat.


## 8. Rafinare tipografica si de layout — ultima cerere

Mesajul exact al utilizatorului:

> ok e top asa de inceput dar vreau sa facem si mai bine cu 30% pe care il mai ai adica sa folosim un font si o aranjare in pagina mai profesionista pt ca arata foarte gay

Directia navy precedenta este acum acceptata ca punct de plecare. Cererea este pentru tipografie si compozitie mai profesionista, nu pentru schimbarea logicii.

Rezultatul acestei etape:
- Inter Variable 4.1 inclus local in `assets/fonts/InterVariable.woff2` (352240 bytes); nu necesita internet la rulare. Sursa: https://rsms.me/inter/font-files/InterVariable.woff2?v=4.1 . Licenta SIL OFL in `assets/fonts/Inter-LICENSE.txt`, descarcata din https://raw.githubusercontent.com/rsms/inter/v4.1/LICENSE.txt .
- Preload in index.html; @font-face si familia comuna in stil.css. Greutati mai discrete, cifre tabulare, titluri si etichete aliniate.
- Antet redus de la 144 la 124 px, footer demo de la 88 la 72 px, barele hartii de la 52/64 la 44/52 px.
- Panou de 360 px, liste cu separatoare fine in loc de carduri suprapuse, randuri de minimum 64 px, iconite de 32 px.
- La 1366x768, canvasul are aproximativ 737x442 px fata de 643x386 px anterior: aproximativ 31% mai multa suprafata. Cinci drone vizibile integral in panou.
- Start/Pauza au exact aceleasi coordonate si dimensiuni dupa schimbare (148x40 px).
- Verificat 1366x768, 1920x1080 si 390x844: fara overflow orizontal sau texte care depasesc comenzile. Modul prezentare si pornire/pauza verificate.
- `tests/run.html`: 13/13 PASS; consola dashboard fara erori; `git diff --check` si verificarea sintactica trecute.
- Fisiere atinse: stil.css, index.html, cele doua asset-uri de font si aceasta predare. Nicio modificare JS in aceasta etapa.
- La reluare verifica `git status` si `git log`: commit-ul etapei se numeste `codex: UI tipografie Inter si layout rafinat`. Commit/pull/push sunt ultimii pasi ai acestei sesiuni; verifica remote-ul daca sesiunea s-a intrerupt in timpul sincronizarii.
