# Text formular submit - HACKSTAGE 2026

Text gata de copiat direct in formularul oficial de inscriere / submit.

---

## Nume proiect

Festival Guardian

## Tagline (1 rand)

Flota autonoma de drone termice si turnuri de ceata care gasesc persoanele cazute si previn strivirea la festivaluri mari, cu decizie umana SMURD.

## Descriere scurta (sub 300 de caractere)

Festival Guardian foloseste drone termice autonome si turnuri de ceata la sol pentru a monitoriza caldura WBGT si densitatea la festivaluri de 100.000 de oameni. AI-ul semnaleaza persoanele cazute si riscul de strivire (>3/m2), iar operatorul SMURD confirma si ghideaza medicii prin far aerian.

---

## Descriere lunga

### Problema
La festivalurile mari de vara din Romania, caldura extrema si aglomeratia pun presiune uriasa pe echipele medicale: la **Beach, Please 2024** au fost peste **1.500 de interventii medicale** si **99 de cazuri de lesin**, iar la **Untold 2016** au fost **1.640 de persoane asistate** si **35 spitalizate**. Cea mai grea parte pentru echipajele SMURD nu este tratamentul, ci sa gaseasca rapid un om lesinat intr-o multime compacta si sa identifice o zona de strivire inainte sa degenereze intr-o busculada.

### Solutia
**Festival Guardian** combina supravegherea termica din aer cu racirea controlata de la sol si decizia umana in bucla (**human-in-the-loop**):
1. **Detectie continua din aer:** o flota autonoma de drone termice imparte festivalul in sectoare si zboara in benzi paralele (boustrophedon) doar deasupra multimii din fiecare sector (in fata scenelor, la baruri, food court), la 6 m in interiorul gardului si ocolind acoperisul scenei; traseul se recalculeaza la 10 minute dupa unde s-a mutat lumea. Asa construieste in timp real harta de risc. Rezervele din docuri de incarcare preiau sectoarele din zbor cand bateria scade, mentinand acoperirea continua.
2. **Racire la sol, niciodata in strivire:** dronele nu cara niciodata apa. Zonele fierbinti pornesc automat turnuri de ceata la sol amplasate matematic prin algoritm greedy de acoperire maxima. Daca densitatea trece de **3 oameni/m2**, ceata este blocata automat si sistemul ridica alerta **Deschideti culoar** (inclusiv pe ecranele LED de langa scena).
3. **Om in bucla + far aerian SMURD:** AI-ul doar semnaleaza persoanele culcate si nemiscate (>= 3 min in zone cu risc >= 40), fara recunoastere faciala. Operatorul SMURD vede livestream-ul dronei (in consola si pe telefonul de alerta) si apasa **Confirma** sau **Alarma falsa**. La confirmare, drona coboara ca far luminos (rosu/albastru) si sonor, ghidand cel mai apropiat echipaj SMURD direct la pacient.

### Cum functioneaza
- **Formula de risc (0-100):** `50% caldura WBGT` (aproximare BoM din temperatura si umiditate, ajustata +2 C soare, -3 C umbra, -3 C ceata) + `30% densitate` (0-4 oameni/m2) + `20% timp de stationare` (0-120 min).
- **Amplasarea turnurilor:** algoritm greedy de acoperire maxima care protejeaza cei mai multi oameni neacoperiti in raza de ~30 m (~4.600 m2 / tun 30 m), cu pondere 0,5 la umbra si 0 in zonele de strivire (>3/m2), fara suprapunere de raze.
- **Rotatia flotei:** 6 drone active + 2 rezerve in docuri autonome, schimb din zbor la 30% baterie si acoperire medie a multimii de ~99,8% (minima 96%) pe durata simularii.
- **Ecosistem complet:** consola SMURD (`index.html`), apel pe telefonul juriului (`telefon.html`), aplicatia echipajelor SMURD cu cheie de acces (`echipaj.html`), raport automat de final de zi cu export PDF (`raport.html`) si suita automata de 13 verificari (`tests/run.html`).

### Impact si fezabilitate in lumea reala
- **Reducerea timpului de interventie:** detectie in ~1-2 min de la alerta si ghidare directa a echipajului SMURD la pacient (~7 min in scenariul demo), plus prevenirea lesinurilor prin racire tintita si a busculadelor prin detectia timpurie a pragului de 3 oameni/m2.
- **Hardware existent:** dimensionat pe **DJI Dock 3 + Matrice 4TD** (pana la 54 min zbor in conditii de laborator, incarcare 15-95% in 27 min, camera termica 640x512, IP55) si tunuri de ceata la sol (raza ~30 m, ~4.600 m2 per tun 30 m). Estimare pentru un festival real: ~7 drone + 7 docuri per 10 ha.
- **Implementare legala in 2 faze:** **Faza 1** (imediat, fara aviz aviatic) foloseste camere termice fixe + turnuri de ceata + consola SMURD; **Faza 2** adauga flota autonoma dupa autorizarea **AACR** (categoria Specifica, **EU 2019/947**) si realizarea evaluarii **GDPR DPIA** (fara recunoastere faciala, inregistrare doar la incident).

### Ce este real vs. ce este simulat
- **Ruleaza real in browser:** calculul WBGT, harta de risc pe grila 20 x 12, algoritmul greedy de plasare a turnurilor, ciclurile de ceata, regula anti-strivire (>3/m2), patrularea boustrophedon tintita pe multime, rotatia bateriilor, acoperirea reala (cati oameni din multime au fost vazuti de o camera), consola SMURD, comunicarea in timp real (`BroadcastChannel` + `ntfy.sh`) spre telefon si ecranul LED, raportul zilnic cu grafic canvas si suita de 8 teste automate.
- **Simulat:** multimea de 100.000 de oameni (1.500 puncte la scara 1:3, `SEED: 42`), cresterea temperaturii 28 -> 36 C (ceas 120x: 12:00-15:00 in 90 s), 5 momente cheie programate pentru reproductibilitate si eventualele clipuri b-roll video etichetate "Generat cu AI (Veo)".

---

## Tehnologii

HTML5, CSS3, JavaScript pur (ES6, scripturi clasice, zero librarii externe, fara build step), Canvas 2D API, Web Audio API, BroadcastChannel API, Server-Sent Events (`EventSource` + `ntfy.sh` pentru sincronizare optionala intre dispozitive). Functioneaza offline in Chrome (Windows) si Safari (Mac).

## Echipa

**Echipa DMT** · HACKSTAGE Bucuresti, 12-13 Decembrie 2026 · Track: Live & Festivals

## Link-uri demo si repository

- **Pagina de start (juriu):** https://darius556.github.io/festival-guardian/prezentare.html
- **Demo automat (90 s):** https://darius556.github.io/festival-guardian/index.html?auto=1
- **Telefon juriu:** https://darius556.github.io/festival-guardian/telefon.html
- **Aplicatia SMURD (cheie de acces de la echipa):** https://darius556.github.io/festival-guardian/echipaj.html
- **Raport organizator:** https://darius556.github.io/festival-guardian/raport.html
- **Slide-uri prezentare:** https://darius556.github.io/festival-guardian/slides.html
- **Teste automate:** https://darius556.github.io/festival-guardian/tests/run.html
- **Repository GitHub:** https://github.com/darius556/festival-guardian
- **Video demo (2 min):** *(de completat la submit, Duminica 09:30)*
