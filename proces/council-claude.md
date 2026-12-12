# Consiliul Claude pe proces/audit-ui.md (12 dec, ~20:10)

Skill: `.claude/skills/council` (rubrica: Impact 30, Functionalitate 25, Originalitate 20, Aplicabilitate 15, Prezentare 10).
Scris fara sa citesc verdictul Gemini (proces/council-verdict.md).

## 1. Judecatorul: cum se schimba scorul

- **Harta 3D + risc dupa scor + racire vizibila**: Functionalitate +2, Prezentare +2. E nucleul; arata ca un produs, nu ca un prototip.
- **Telefonul juratului care suna**: Originalitate +3, Impact +1. Nimeni altcineva nu pune produsul in mana juriului.
- **Investigheaza (70%)**: Functionalitate +1, Aplicabilitate +1 (arata ca omul decide, nu AI-ul).
- **prezentare.html alba, link spre index 2D, "Fara librarii"**: Prezentare -2. Juriul care da click vede alt produs, mai slab, si o afirmatie falsa.
- **Lag pe placa Intel**: Functionalitate -3 daca se intampla live. Cel mai mare risc din toata lista.

## 2. Juratul din sala

- **Andrei Șelaru (Beach, Please!)**: vrea harta lui, cifrele lui (1.500 interventii, 155.000 la varf) si costul pe bilet. Raportul cu BP 2027 il atinge direct.
- **Dan Oros (Google)**: se uita la cat de lin merge si daca AI-ul e onest. Human-in-the-loop + zoom pe imaginea termica.
- **Andrei Pitiș (Genezio)**: aplicabilitate si business: 11 seturi, ~0,24 EUR pe intrare, faze (camere fixe acum, drone dupa AACR).
- **Global Records / The Motans**: momentul emotional: telefonul suna, ambulanta pleaca.

## 3. Contrarianul: cum pica pe scena

1. **Lag / ecran gol** pe laptopul Windows (Intel UHD): 3-7 cadre/s. Fara Mac sau NVIDIA, demo-ul arata stricat.
2. **Prea multe carduri peste harta** cand vine alerta: Flota, Analiza, Jurnal, Echipaj, alerta cu doua imagini. Juratul nu stie unde sa se uite.
3. **Juratul da click pe "Deschide demo"** in prezentare.html si ajunge la harta 2D veche.

## 4. Executantul: ore, proprietar, se incadreaza?

| Fix | Ore | Cine | Pana la 19:30? |
|---|---|---|---|
| Demo pe Mac M1 sau Chrome pe NVIDIA, testat 3x | 0,3 | Darius | da |
| LED-uri scena statice (scena3d.js) | 0,2 | B | da |
| Card de alerta compact (titlu + imagine mica + Investigheaza) | 0,5 | A + B | da |
| prezentare.html: link harta.html, Disclosure corect, tema inchisa | 0,5 | A | da |
| telefon.html centrat pe 390 px | 0,2 | B | da |
| Optic langa termic in Investigheaza | 0,5 | A | da, dupa cele de sus |
| Ascunde Analiza + Jurnal in timpul alertei | 0,3 | B | da |
| qr.html "Apasa Activeaza", slides fara "20" fara sursa | 0,1 | A | da |

## 5. Delusional mode

- **Taie 50%**: pe ecranul de demo nu trebuie Analiza, Jurnal si Echipaj deschise permanent. Harta + Flota + alerta ajung. Restul in raport.
- **Versiunea 1000%**: in ?prezentare=1, cand vine alerta, totul dispare, camera coboara cinematic pe drona, se deschide singur Investigheaza, telefonul juratului suna in aceeasi secunda. Un singur moment, fara click, pe care juriul il tine minte.

## Verdict

**Go**: produsul e bun. Nu mai adaugam functii, curatam ecranul si eliminam riscurile de scena.

**Score delta estimat dupa fixuri:** Functionalitate +3 (fara lag), Prezentare +3, Originalitate +1 (momentul alertei regizat).

**Do (top 8, in ordine):**
1. Demo pe Mac M1 / NVIDIA, testat de 3 ori cap-coada (Darius, 19:00).
2. LED-uri scena statice, fara redesenare continua (B, 18:45).
3. Card de alerta compact; imaginile mari doar in Investigheaza (A + B, 19:00).
4. In timpul alertei se ascund Analiza si Jurnalul (B, 19:00).
5. prezentare.html: "Deschide demo" → harta.html?prezentare=1, Disclosure corectat cu MapLibre, tema inchisa (A, 19:00).
6. telefon.html centrat pe telefon (B, 19:00).
7. Investigheaza: optic langa termic (A, 19:15).
8. Text identic qr/telefon ("Activeaza") si scos "20 spitalizati" fara sursa din slides (A, 19:15).

**Cut:** index.html 2D din orice link vizibil; textura pe sol; etichete grupate pentru turnuri (frumos, dar nu schimba scorul).
