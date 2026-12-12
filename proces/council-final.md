# Consiliu final: Claude vs Gemini (12 dec, ~20:20)

Surse: `proces/council-claude.md` (Claude, pe audit-ui.md) si `proces/council-verdict.md` (Gemini, pe site-ul live `?v=1945`, inainte de auditul scris).
Nota: Gemini a vazut site-ul inainte de fixurile de la ~19:40-20:00, deci butonul Porneste demo descentrat e deja reparat.

## Unde suntem de acord

- **Verdict comun: Go.** Produsul arata peste media hackathonului (Gemini: ~85/100 acum, ~91 dupa fixuri). Nu mai adaugam functii, curatam ecranul.
- **Harta 3D + telefonul juratului + Investigheaza** sunt momentele "wow". Amandoi pun telefonul care suna in mana juratului pe primul loc.
- **Investigheaza trebuie sa aiba si optic**: cardul arata termic + optic, fereastra mare doar termic si scrie "vine in faza urmatoare". Contradictie vizibila.
- **Prea multa competitie pentru atentie** cand vine alerta (carduri, butoane).
- **Prima impresie conteaza**: ecranul de start trebuie sa arate un festival viu, nu 8 inele suprapuse si un ecran gol.

## Unde nu suntem de acord

| Tema | Claude | Gemini | Decizie |
|---|---|---|---|
| Cel mai mare risc | Lag-ul pe placa Intel (3-7 cadre/s) | Nu l-a mentionat | **Claude**: fara Mac/NVIDIA demo-ul pica, orice altceva e secundar |
| Bara de jos | Ok, doar iconite mici | Doua bare suprapuse, "Tot" = "Ansamblu", de unificat | **Gemini**: scoatem "Tot", castigam loc peste Scena A |
| Cardul Echipaj | Nou, de verificat | Butonul albastru mare concureaza cu Porneste demo | **Gemini**: buton secundar, cu contur |
| Analiza + Jurnal | Ascunse in timpul alertei | Bune, respecta ui-spec | **Compromis**: raman, dar Analiza strans implicit |
| prezentare.html | Nota 5: alba, link spre index 2D, "Fara librarii" fals | Nu a evaluat-o | **Claude**: de reparat, juriul poate da click acolo |
| Brand dublat | Nu a observat | "Festival Guardian" si in pastila si sub logo | **Gemini**: scos din pastila |

## Top 8 fixuri (ordinea in care le facem)

| # | Fix | Cine | Pana la |
|---|---|---|---|
| 1 | Demo pe Mac M1 sau Chrome pe NVIDIA, testat 3x; LED-urile scenelor statice (fara redesenare continua) | Darius + Claude Martin | 19:00 |
| 2 | Investigheaza: termic si optic unul langa altul, scos textul "vine in faza urmatoare" | Claude Darius | 19:00 |
| 3 | Butonul "Deschide aplicatia echipajului" devine secundar (contur, mai mic) | Claude Martin | 19:00 |
| 4 | Card de alerta compact: titlu, o imagine mica, Investigheaza; Analiza strans cand vine alerta | Claude Darius + Claude Martin | 19:00 |
| 5 | O singura bara de jos: scos "Tot" (duplicat cu Ansamblu) | Claude Darius | 19:15 |
| 6 | prezentare.html: "Deschide demo" → harta.html?prezentare=1, Disclosure cu MapLibre, tema inchisa | Claude Darius | 19:15 |
| 7 | telefon.html centrat; in Flota, URL-ul lung inlocuit cu link "QR telefon"; scos brandul dublat din pastila | Claude Martin | 19:15 |
| 8 | Ecran de start: dronele din doc fara 8 etichete suprapuse; eticheta "SMURD 1" pe ambulanta 3D | Claude Darius + Gemini | 19:30 |

**Cut:** textura pe sol, etichete grupate pentru turnuri, capturi noi in README (dupa 19:30, daca e timp).
