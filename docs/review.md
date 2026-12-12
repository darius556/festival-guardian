# Review tehnic - Festival Guardian

Audit complet pe codul actual (`index.html`, `lume.js`, `risc.js`, `drona.js`, `camera.js`, `decor.js`, `dispecerat.js`, `stil.css`, `telefon.html`, `raport.js`, `ecran.js`, `tests/run.html`).
Prioritizat P0 -> P2, 24 de puncte.

---

## P0 - Poate strica demo-ul live

1. **`camera.js:56-65`**
   - Problema: In `?auto=1`, `operatorAuto()` nu seteaza `a.tConfirmat = Festival.timp.min` (deci `medici in X min` include asteptarea) si foloseste `performance.now()`, asa ca o Pauza de 3 s declanseaza auto-click instant la Continua.
   - Fix: Seteaza `a.tConfirmat = Festival.timp.min` si contorizeaza cele 3 s doar cand `!Festival.timp.pauza`.

2. **`dispecerat.js:332-337` + `dispecerat.js:471-475`**
   - Problema: Dupa `15:00` (`MINUT_FINAL`), bucla din `lume.js:205-213` continua sa apeleze `Festival.deseneaza()` de 10 ori/s, deci beep-ul farului (`suna()`) si soneria apelului (`sunaApel()`) nu se opresc niciodata la finalul demo-ului.
   - Fix: Iesi imediat din `suna()` si `sunaApel()` cand `Festival.timp.min >= MINUT_FINAL`.

3. **`dispecerat.js:237-238`**
   - Problema: `deseneazaDirectii()` acceseaza `tinta.x` fara verificare; daca `d.traseu[d.punctCurent]` sau docul lipseste intr-un pas de tranzitie, arunca `TypeError` si ingheata tot canvas-ul.
   - Fix: Adauga `if (!tinta) return;` inainte de `const dx = tinta.x - d.x;`.

4. **`dispecerat.js:502-520`**
   - Problema: `deseneazaLivestream()` schimba globalul `ctxDesen = v` si `Festival.decor.arataOameni = true` fara `try/finally`; orice eroare in `deseneazaTeren()` blocheaza definitiv desenarea hartii principale.
   - Fix: Inveleste apelul `deseneazaTeren()` intr-un bloc `try { ... } finally { Festival.decor.arataOameni = arata; ctxDesen = ctxHarta; }`.

5. **`camera.js:67-74` + `camera.js:176-186`**
   - Problema: In `?auto=1`, `regizorAuto()` forteaza `cam.vedere = 'drona'` la fiecare cadru blocand zoom-ul/tastele manuale in timpul alertei, iar tastele `1`/`2`/`3`/`T` raman active chiar cand apelul acopera ecranul.
   - Fix: Aplica focusul auto o singura data per alerta (`a.focusatDeCamera = true`) si ignora tastele de camera cat timp exista un apel activ.

6. **`dispecerat.js:612-619`**
   - Problema: `trimiteSemnale()` depinde de `protocolActiv()` (unde `cazut`/`rotatie` au prioritate peste `culoar`/`ceata`), deci semnalele spre `ecran.html` pot fi ratate la suprapuneri, iar cheia fixa `'caldura'` blocheaza orice alerta de caldura dupa prima.
   - Fix: Verifica direct `Festival.alerte` (`tip === 'densitate'`) si `Festival.turnuri` (`pornit`) si foloseste chei per alerta/zona (`'caldura-' + zona`, `'culoar-' + a.id`).

7. **`dispecerat.js:600-605`**
   - Problema: `trimiteSemnal()` creeaza un `new BroadcastChannel(CANAL_LOCAL)` la fiecare mesaj fara `close()` si depinde de `Festival.audio` (daca AudioContext lipseste/e blocat, nu trimite nimic spre telefon sau ecran).
   - Fix: Creeaza un singur `BroadcastChannel` la incarcare si verifica `!document.getElementById('start')` in loc de `!Festival.audio`.

8. **`drona.js:119` + `lume.js:86-96`**
   - Problema: In `largesteVecinii()`, `d.fasie.x0` presupune `d.fasie` nenul, iar la schimbarea vitezei pe `x1` in timpul alertei `VITEZA_MISCARE` ramane 3x fix, facand medicii sa ajunga in ~0 min sim in loc de 7 min.
   - Fix: Adauga garda `if (!d.fasie)` in `largesteVecinii()` si scaleaza miscarea sau afiseaza clar ca durata de 7 min e calibrata la `x120`.

9. **`risc.js:196-199`**
   - Problema: In `amplaseazaTurnuri()`, daca lista `locuri` devine goala (de ex. la modificarea `NR_TURNURI` sau a razei), `cel` este `undefined` si `t.x = cel.x` opreste intreaga aplicatie la pornire.
   - Fix: Adauga `if (!cel) return;` inainte de atribuirea `t.x = cel.x`.

---

## P1 - Juriul poate vedea

10. **`stil.css:42-50` + `dispecerat.js:126-135`**
    - Problema: Bara `#antet` are 14 blocuri intr-un singur rand cu `gap: 24px` si `height: 56px` fara wrap: la **1366x768** linkurile `Ecran scena`/`Telefon`/`Raport` si pastila `LIVE` ies din ecran sau se inghesuie.
    - Fix: Redu `gap` la `12px`, pune `white-space: nowrap` pe linkuri/butoane si ascunde subtitlul `Centru de comanda SMURD` sub `1440px`.

11. **`decor.js:92` + `decor.js:599-625`**
    - Problema: Legenda mutata in dreapta jos (`x: 802, y: 560`) se suprapune peste Cortul medical (`850..950 px, 500..560 px`), acoperind pinul crucii rosii SMURD si eticheta `SMURD 1`.
    - Fix: Muta legenda in coltul stanga jos deasupra butoanelor (`x: 18, y: 500`) sau in panoul din stanga.

12. **`decor.js:594-595`**
    - Problema: Eticheta sectorului arata mereu `d.id` chiar cand drona e plecata la o alerta (ignorand `sec.acoperitDe` din `drona.js:249`), iar inainte de Start afiseaza `fara drona`.
    - Fix: Afiseaza `sec.acoperitDe.length ? sec.acoperitDe.join('+') : (d ? d.id : 'in doc')`.

13. **`stil.css:11` + `stil.css:288-290`**
    - Problema: Contrast slab pe fundal alb: `--text-slab: #8e8e93` (3,1:1), `.risc-verde` `#34c759` (2,1:1) si `.risc-galben` `#ff9500` (2,2:1) se citesc greu pe proiector de la 3 m.
    - Fix: Foloseste nuante mai inchise pentru text (`--text-slab: #5c5c61`, verde `#1e7e34`, portocaliu `#b25000`).

14. **`stil.css:209-216` + `dispecerat.js:438-450`**
    - Problema: Cardul `.telefon` are inaltime fixa mare (~520 px) si fara `max-height`; pe ecrane **1366x768** cu bara de adrese, etichetele butoanelor `Alarma falsa` / `Confirma` ajung la limita de jos.
    - Fix: Adauga `max-height: calc(100vh - 80px); overflow-y: auto;` si redu padding-ul `.telefon` la `18px 20px`.

15. **`dispecerat.js:388-391` + `decor.js:570-580`**
    - Problema: Etichetele turnurilor (`T1..T10`), cifrele de densitate si `Deschideti culoar` (`dx: 40`) se pot suprapune pe harta la 1366x768, iar la `x` mare eticheta de alerta poate iesi in afara canvas-ului.
    - Fix: Limiteaza `p.x + dx` in `eticheta()` intre `4` si `1000 - latime - 8` si scurteaza etichetele de sector la `S1 · D1`.

16. **`decor.js:601`**
    - Problema: `if (Festival.camera.vedere === 'drona') return;` sare si peste `deseneazaIconite(ctx)` si `deseneazaSectoare(ctx)`, lasand vederea drona (tasta `3`) fara pinii de repere (scena, baruri, cort).
    - Fix: Muta `if (Festival.camera.vedere === 'drona') return;` dupa `deseneazaIconite(ctx)` ca sa ascunda doar caseta legendei.

---

## P2 - Calitate cod

17. **`raport.js:180-220` + `raport.js:243-284`**
    - Problema: Functii peste pragul de 40 linii (`deseneazaGrilaSiAxe`: 41 linii, `deseneazaGrafic`: 42 linii), depasind recomandarea din AGENTS.md 5b.
    - Fix: Extrage `deseneazaAxaOre()` si `deseneazaPragStrivire()` in functii separate sub 20 linii.

18. **`dispecerat.js:83-85`**
    - Problema: Functia `randValoare()` este cod mort (nu e apelata nicaieri in proiect).
    - Fix: Sterge `randValoare()`.

19. **`stil.css:115-135,199-216` vs `stil.css:256-291`**
    - Problema: Zeci de reguli CSS ale vechii teme dark (`.butoane-harta`, `.telefon`, `.apel`, `#panou`, `.segmente`) sunt declarate sus si suprascrise complet jos.
    - Fix: Comaseaza fiecare selector intr-o singura regula curata pentru tema luminoasa.

20. **`lume.js:178-202`**
    - Problema: `deseneazaHartaProvizoriu()` este cod mort in aplicatia finala, dar ruleaza o data inutil la incarcare (desenand 1.500 puncte chiar si in `raport.html`).
    - Fix: Inlocuieste cu `Festival.deseneaza = function () {};` acum ca `dispecerat.js` gestioneaza desenul.

21. **`dispecerat.js:77` + `dispecerat.js:400`**
    - Problema: Comentariu dublu decalat pe linia 77 (`// rescriem jurnalul...` apartine liniei 75) si comentariu invechit la linia 400 (`Text cu fundal inchis`, desi fundalul e alb).
    - Fix: Muta comentariul pe linia 75 si actualizeaza comentariul de la linia 400.

22. **`decor.js:158-167,334-352` + `dispecerat.js:388-405`**
    - Problema: Constante magice in codul de desen (`0.8`, `40`, `60`, `0.35`, `0.12`, `-28`, `22`, `20`) fara nume in blocul de constante.
    - Fix: Muta valorile tunabile in blocul de constante UPPER_CASE din antetul fiecarui fisier.

23. **`dispecerat.js:64-65,458-468` + `telefon.html:84-85,104-113` + `ecran.js:5-6`**
    - Problema: Duplicare a topicului ntfy (`festival-guardian-hs26-k7q9`), a `BroadcastChannel` (`festival-guardian`) si a functiei audio `ton()`, plus `ceasText`/`formateazaOra` in `lume.js:67` si `raport.js:24`.
    - Fix: Foloseste `ceasText()` din `lume.js` in `raport.js` si pastreaza un singur comentariu de sincronizare pentru topicul ntfy.

24. **`decor.js:585`**
    - Problema: `deseneazaSectoare()` citeste direct constanta globala `SECTOARE` din `drona.js` in loc de proprietatea publica `Festival.sectoare` (`drona.js:259`).
    - Fix: Inlocuieste `SECTOARE` cu `Festival.sectoare` in `decor.js:585`.
