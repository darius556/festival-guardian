# EXPLAINED: the code in plain words (newest at the bottom)

Every AI adds an entry after every change. Humans read this to understand the code and to answer the jury.
Format (English, Romanian if the human prefers):

## HH:MM  A|B  file.js  short title
- **What changed:** 1-2 sentences, no jargon.
- **Why:** which part of the demo it makes possible.
- **Test it:** what to click / what you should see in the browser.
- **Key words:** the 1-3 function or variable names worth knowing (e.g. `calculeazaScorZona`: gives each 10 m square a 0-100 risk score).

---

## 10:50  A  index.html + lume.js  base page and loop
- **What changed:** A page with the 1000x600 map canvas, a side panel and a Start button. lume.js creates `Festival`, a seeded random generator, the day clock (12:00 to 15:00) and one loop that runs 10 times a second.
- **Why:** B and every other file plug into this loop; nothing moves without it.
- **Test it:** double-click index.html in Chrome, click Start, F12 Console: type `Festival.timp.min` twice a few seconds apart, the number grows (720 = 12:00).
- **Key words:** `Festival.pasi`: list of update functions the loop calls each step; `Festival.rand`: seeded random, use instead of Math.random.

## 10:53  B  stil.css + dispecerat.js  layout and draw loop skeleton
- **What changed:** stil.css gives the page the dark dispatch-console look: map on the left, operator panel on the right, a big Start button in the middle. dispecerat.js draws the empty map (muted ground + a faint 10 x 10 m grid) and shows the clock and temperature in the panel, refreshed by A's loop 10 times a second.
- **Why:** every later drawing (people, zones, drones, alert cards) plugs into this one draw function.
- **Test it:** open index.html in Safari: dark page, grey map with grid, panel showing 12:00 and 28.0 °C. Click Start: the clock runs (about 2 minutes per second) and the console has no red errors.
- **Key words:** `deseneazaTot`: redraws the whole screen each step; `Festival.deseneaza`: the slot the loop calls, filled by this file.

## 11:00  A  lume.js  festival map
- **What changed:** lume.js now knows where the stage, front pit, two bars, shade, medical tent, 3 docks (K1-K3) and 3 misting towers (T1-T3) are, in metres. It draws them in grey until B's dispecerat.js takes over drawing.
- **Why:** drones, risk zones and towers all need these positions.
- **Test it:** reload index.html: grey blocks, labels T1-T3 and K1-K3, clock 12:00 top left; click Start, the clock runs.
- **Key words:** `Festival.harta`: the fixed places; `Festival.turnuri` / `Festival.docuri`: towers and docks.

## 11:10  A  lume.js  600 people + heat
- **What changed:** 600 dots (each = 10 people) walk around at random; 30 of them stay packed in front of the stage. Temperature climbs from 28 to 36 C between 12:00 and 15:00.
- **Why:** the crowd and the heat are what the drones watch and what the risk map scores.
- **Test it:** reload, click Start: light dots wander, a cluster stays at the stage, temperature next to the clock rises.
- **Key words:** `mutaOm`: moves one dot; `pasLume`: runs every step (temperature + all dots).

## 11:20  A  risc.js  risk score per zone
- **What changed:** new file risc.js. The map is cut into 240 squares of 10 x 10 m; each gets a 0-100 risk score from heat (WBGT, shade/sun/mist), how crowded it is, and how long the crowd has stood there. Green under 40, yellow 40-70, red over 70. index.html now loads risc.js after lume.js.
- **Why:** the colours tell the drones and the towers where it is dangerous.
- **Test it:** reload, Start: squares tinted green, turning yellow as it gets hotter. Console: `Festival.zone[1][9]` shows one square's numbers.
- **Key words:** `calculeazaScorZona`: the 50/30/20 formula; `wbgtDinAer`: heat-stress number from temperature + humidity.

## 11:30  A  risc.js  misting towers + "never mist a crush"
- **What changed:** when a square turns red and a tower is within 30 m, the tower switches on (the square cools 3 degrees). If the red square is packed with more than 3 people/m², no mist: a density alert "Deschideti culoar" is raised instead.
- **Why:** this is the demo beat at 13:00 (left bar, T2 mists) and 13:30 (front pit, open a corridor).
- **Test it:** for now red appears only late; `Festival.turnuri` in Console shows `pornit`. The scripted crowd beats come in the next step.
- **Key words:** `actualizeazaTurnuri`; `DENSITATE_FARA_CEATA = 3`.

## 11:06  B  drona.js + dispecerat.js  drones take off and patrol in lanes
- **What changed:** drona.js creates 3 drones in the docks (D1 100%, D2 67%, D3 95%). On Start, D1 and D2 take off and fly zig-zag lanes 20 m apart: D1 the left half of the map, D2 the right half. D3 waits in its dock. "Acoperire" in the panel = how many halves have a drone in the air (2 of 2 = 100%). dispecerat.js now also draws A's map (stage, bars, shade, tent, towers, docks), the risk colours of the zones, towers that mist ("T2 ceata"), the people dots and the drones.
- **Why:** this is the first thing the jury sees (demo 0-8 s): drones leave the docks and cover the whole festival.
- **Test it:** open index.html, click Start: two blue dots leave the docks at the bottom, D1 sweeps left, D2 sweeps right, back and forth, up to the stage and back down. Panel shows Acoperire 100%. Console has no red errors.
- **Key words:** `calculeazaBenzi`: makes the zig-zag route for one half; `zboaraSpre`: moves a drone a little toward a point each step; `Festival.acoperire`: the % shown in the panel.
## 11:40  A  lume.js + risc.js  demo beats + person down
- **What changed:** the story is forced at fixed times: 12:30 someone naps in the sun (planted false alarm) and someone rests in the shade; 13:00 a group gathers at the left bar (T2 mists); 13:30 the front pit packs too tight (open a corridor); 14:00 a person falls near the right bar. risc.js raises a "cazut" alert when someone lies still 3+ minutes in a zone scoring 40+.
- **Why:** the demo must be identical every time, not luck.
- **Test it:** Start, watch the log in Console: `Festival.jurnal` at the end shows 12:32 person, 13:11 T2, 13:30 corridor, 14:02 person.
- **Key words:** `SCENARIU`: list of timed beats; `cautaPersoaneCazute`: the person-down rule.

## 11:50  A  lume.js  medics walk to the patient
- **What changed:** two SMURD crews wait in the medical tent. When the operator confirms an alert (stare 'confirmat'), the nearest free crew walks to it; on arrival the alert becomes 'rezolvat' and the log says "Rezolvat: gasit in X min, medici in Y min".
- **Why:** closes the loop: detect, human confirms, medics arrive.
- **Test it:** after B's CONFIRM button works: confirm the 14:00 alert, watch `Festival.jurnal` in Console for the Rezolvat line.
- **Key words:** `trimiteMedici`, `mutaMedic`, `Festival.medici`.


## 11:09  B  dispecerat.js  labels readable on the projector (Codex review fixes)
- **What changed:** map labels (Scena, Bar, T2, D1...) are now drawn last, on top of the coloured zones and the people, at the same 16 px size as the panel text. Label distances got a named constant instead of loose numbers.
- **Why:** Codex's review: labels were hidden under red zones, and a 4th text size broke the "max 3 sizes" rule.
- **Test it:** reload, Start, wait until zones turn yellow/red: "Bar", "Cort medical" and drone names stay readable.
- **Key words:** `deseneazaEtichete`: draws all map text last.

## 12:00  A  camera.js  camera views
- **What changed:** new camera.js with 3 views that glide into each other (Overview, Follow a drone, Drone view that turns with the drone) and a Thermal layer (crowd as warm amber blobs). Keys: 1, 2, 3, T, and D to switch drone. With `?auto=1` the camera moves by itself: alert being checked -> Drone view; false alarm / resolved -> Overview.
- **Why:** the camera tells the demo story (AGENTS.md section 8).
- **Test it:** once B adds the 2 calls in dispecerat.js: Start, press 2 (zoom on D1), 3 (rides the drone), T (thermal), 1 (back).
- **Key words:** `Festival.camera.aplica(ctx)`: moves the view before drawing the map; `gata(ctx)`: thermal layer + undo the move.

## 11:10  B  dispecerat.js + stil.css  speed buttons, pause, medics on the map
- **What changed:** the panel has buttons x1 / x30 / x60 / x120 (how fast the day clock runs; the chosen one is blue) and Pauza / Continua, which freezes everything. The two SMURD crews are drawn as small white squares by the medical tent.
- **Why:** the presenter can slow down the important moments and pause to explain; medics walking to the beacon end the demo.
- **Test it:** Start, click x30: the clock slows to half a minute per second; x120: fast again. Pauza: everything stops and the button says Continua. White squares sit in the Cort medical.
- **Camera:** dispecerat.js now calls A's camera (`Festival.camera.aplica` before the map, `gata` after), so keys 1 / 2 / 3 / T change the view.
- **Key words:** `apasaButonViteza`: changes `Festival.timp.viteza` or `Festival.timp.pauza`; `deseneazaMedici`.

## 11:11  B  drona.js + dispecerat.js + stil.css  battery, return home, D3 takes over
- **What changed:** flying drains the battery 0.4% per sim-minute. Below 25% a drone hands its half of the map to the fullest drone waiting in a dock and flies home; in the dock it recharges up to 95% (about 27 sim-minutes). The panel shows each drone's state (Patrulare, Se intoarce, In doc) and a battery bar: green, amber under 50%, red under 25%.
- **Why:** demo 52-60 s: D2 starts at 67%, hits 25% around 13:45, flies home and D3 takes off; coverage stays 100%.
- **Test it:** Start and wait ~55 s (or click x120): at 13:46 D2's bar is red, it says "Se intoarce", D3 takes off and patrols the right half. Acoperire stays 100%. The log line "D2 baterie 25%, se intoarce la doc; D3 preia sectorul" is in `Festival.jurnal`.
- **Key words:** `predaSector`: hands the sector to the fullest docked drone; `PRAG_INTOARCERE = 25`; `actualizeazaBaterie`.

## 11:14  B  drona.js + dispecerat.js  Codex review fixes for steps 3-4
- **What changed:** a free half of the map is now picked up by any docked drone as soon as it has 90% battery (before, if no drone was ready at that moment, the half stayed empty forever). The Pauza button is greyed out until Start. The red battery bar uses the same 25% number as the return rule.
- **Why:** Codex's review: coverage could get stuck at 50%; Pauza before Start did nothing.
- **Test it:** same as step 4: at 13:46 D2 goes home, D3 takes over, Acoperire stays 100%. Before Start, Pauza is grey.
- **Key words:** `acoperaSectoareLibere`: every step, gives any uncovered half to the fullest ready drone.

## 12:20  A  decor.js  night festival look + smooth heat map
- **What changed:** new file decor.js. The map now looks like a festival at night seen from above: dark ground, stage with moving spotlights, warm-lit bars, red-lit medical tent, a ferris wheel, blue mist circles around towers that are on. The square risk tiles are replaced by a smooth heat map (blue -> purple -> green -> yellow -> red) with a legend.
- **Why:** Darius wants the map to look like a real festival (Beach, Please! style) and the risk to read at a glance.
- **Test it:** once B swaps 3 lines in dispecerat.js (see asks in proces/coord/status/A.md): reload, Start, watch the heat build at the stage and the left bar.
- **Key words:** `Festival.decor.fundal`, `Festival.decor.caldura` (each dot leaves a soft warm spot, coloured by risk), `Festival.decor.legenda`.

## 11:21  B  drona.js + dispecerat.js + stil.css  person down: drone flies there, alert card, Confirma / Alarma falsa
- **What changed:** when risc.js raises a 'cazut' alert, the nearest patrolling drone flies to the person and hovers ('verificare'). The panel shows a red card "Persoana cazuta" with a zoomed "livestream" of the spot and two big buttons. Confirma: the drone stays as a beacon and lume.js sends medics. Alarma falsa: the drone goes back to its lane. People lying down are drawn as longer marks; active alerts get a ring on the map. The last 6 log lines are shown in the panel. The map now uses Darius's night look (decor.js).
- **Why:** demo 20-35 s (false alarm, D1) and 60-90 s (real person down, D3, medics): the heart of the pitch. The human decides, the AI only flags.
- **Test it:** Start, x120. Around 12:36 D1 stops above a person, the card appears: click Alarma falsa, D1 resumes. Around 14:07 D3 stops near the right bar: click Confirma, a white square (medics) walks there, the log says Rezolvat.
- **Key words:** `trimiteDroneLaAlerte`: picks the nearest drone; `urmeazaAlerta`: hover, then beacon or back to patrol; `decideAlerta`: what the two buttons do; `deseneazaLivestream`: the zoomed view in the card.

## 12:40  A  lume.js + risc.js + decor.js  map v2: grid, 5 towers, droplets, protocol banner
- **What changed:** the map is now a clear grid of 10 x 10 m cells, each coloured by its risk (calm night when low, yellow, red when dangerous). 5 misting towers sit where Darius drew them; a tower that is on sends rings of water droplets out to 30 m. A banner at the top says which protocol the demo is showing now (heat map, misting tower, corridor, person down, false alarm, drone rotation). The "gasit in X min" timer now counts from alert to drone above the person (B's ask).
- **Why:** Darius wants the map structured, readable from 3 m, and the jury to always know which protocol they are watching.
- **Test it:** reload, Start: at ~35 s T2 sprays droplets and the banner says "Turn de ceata"; at ~45 s "Culoar de evacuare"; when a drone reaches a person, "Persoana cazuta".
- **Key words:** `protocolActiv`: picks the protocol from what is happening; `deseneazaPicaturi`: the droplet rings; `TURNURI` in lume.js.

## 11:27  B  dispecerat.js + drona.js  reviewer fixes: labels, speed highlight, instant takeover
- **What changed:** map labels are now drawn after the camera, so in Drone view they stay 16 px and upright instead of growing and turning with the map. While drones sit in the docks, their names are centred under each dock so they don't overlap. Clicking a speed before Start highlights it straight away. The drone that takes over a free half takes off in the same step. The header of dispecerat.js lists what it borrows from the other files.
- **Why:** reviewer B's 5 points on commit 90b1825 (the 30 m mist glow around a tower was already drawn by decor.js).
- **Test it:** press 3 (Drone view): names stay small and straight. Before Start: D1 D2 D3 readable under the docks; click x30, it turns blue.
- **Key words:** `deseneazaEtichete(vedere)`: places text using the camera's position without zooming it.

## 12:50  A  risc.js  tower no longer stuck on
- **What changed:** a misting tower now sprays for one cycle (20 sim-minutes, ~10 s), switches off, rests 20 sim-minutes, and only restarts if its zone is still red.
- **Why:** before, a tower that switched on never switched off (Darius saw the sprinkler stuck forever).
- **Test it:** Start: T2 sprays at ~35 s, stops at ~45 s ("Turn de racire T2 oprit" in the log), may restart at ~55 s.
- **Key words:** `actualizeazaCicluTurn`, `CICLU_CEATA`, `PAUZA_CEATA`.

## 13:00  A  camera.js + decor.js  zoom with detail
- **What changed:** scroll the mouse wheel on the map to zoom toward the cursor (up to 8x), drag to move; key 1 goes back to the whole map. Zoomed in (2x and more) the map shows detail: people as little figures with coloured shirts (lying people stretched out), grass, towers with a base and a rotating mist cannon, drones with 4 arms, spinning rotors, red/green lights and a dashed circle showing what their camera sees.
- **Why:** "wow" when the presenter zooms in during the pitch.
- **Test it:** after B swaps 2 calls (asks in A.md): Start, scroll in on the left bar.
- **Key words:** `zoomCuRotita`, `Festival.decor.oameni`, `Festival.decor.drone`, `ZOOM_DETALIU`.

## 11:32  B  dispecerat.js  beacon (red/blue + beep) and bigger, clearer drones
- **What changed:** after Confirma the drone becomes a beacon: a light around it switches red/blue 4 times a second and the laptop beeps once a second until the medics arrive. Drones are now bigger (white outline), with a dashed circle showing what the camera sees (20 m wide) and their name on a dark label. People dots are a bit bigger. Tower circles are gone from this file; decor.js draws the towers and mist.
- **Why:** demo 75-90 s: the beacon is what medics walk to, and what the jury remembers. Darius's visibility asks.
- **Test it:** Start, x120, at 14:07 click Confirma: D3 flashes red/blue and beeps (sound on) until "Rezolvat" in the log. Pauza stops the beep.
- **Key words:** `deseneazaFar`: the flashing light; `suna` / `beep`: one short 880 Hz tone per second (Web Audio).

## 13:10  A  decor.js  map badges
- **What changed:** badge icons (rounded square, thick outline, pastel fill, black symbol) over the stage (headphones), both bars (cocktail glass), the shade (umbrella) and the medical tent (cross, red outline because it matters most). Same size on screen at any zoom. Our own drawings, styled like modern game maps.
- **Why:** the jury reads the map in one glance.
- **Test it:** reload, the 5 badges sit on the places; zoom with the wheel, they stay the same size and follow.
- **Key words:** `ICONITE`, `GLIFE`, `peEcran` (where a map point lands on screen after the camera).

## 11:33  B  dispecerat.js  people and drones drawn by decor.js (detail when zoomed), beacon kept
- **What changed:** dispecerat.js no longer draws its own people dots and drone circles: it calls Darius's `Festival.decor.oameni` and `Festival.decor.drone`, which show little figures and drones with rotors when you zoom in. The red/blue beacon light is still drawn here, under the drone.
- **Why:** Darius's DETAIL ask; one look for the whole map.
- **Test it:** scroll to zoom in on a drone: arms and rotors. Confirma an alert: the beacon still flashes and beeps.
- **Key words:** `deseneazaFaruri`: beacon light for drones in 'far' mode.

## 11:36  B  dispecerat.js + stil.css  professional dispatch-console look
- **What changed:** a header bar across the top: "Festival Guardian - Centru de comanda SMURD", live clock, temperature, coverage and a green LIVE pill (amber PAUZA when paused). The right panel is split into titled sections: ALERTE, FLOTA DRONE, TELEMETRIE (air temperature, WBGT heat-stress, 6.000 people), SIMULARE (speeds), JURNAL. Darius's exact palette, 3 text sizes (12/14/22), numbers in fixed-width digits. Buttons + / - / Ansamblu sit on the bottom-right of the map.
- **Why:** Darius's PRO UI ask: it should look like real control-room software when the jury sees it.
- **Test it:** reload: header on top, sections on the right. Click + and - on the map (zoom), Ansamblu (back to the whole map). Pause: the pill turns amber.
- **Key words:** `construiesteAntet`, `construiesteButoaneHarta`, `sectiune`: builds one titled block of the panel.

## 11:38  B  dispecerat.js  step 6b: lane direction lines, docks opening, HUD in drone view
- **What changed:** each flying drone has a short dashed line in front of it pointing where it goes next (its lane, the person, or home). Each dock has a two-part lid that slides open when its drone leaves and closes when it is back. In Drone view (key 3) a HUD shows a crosshair in the middle and, top-left, the drone's name, state, altitude (40 m patrol, 15 m as a beacon), battery and speed.
- **Why:** demo 0-8 s (docks open, lanes visible) and the Drone view moments (20-35 s, 60-75 s).
- **Test it:** reload, Start: lids slide open, dashed lines lead the drones. Press 3: crosshair + data top-left; D to switch drone.
- **Key words:** `deseneazaDirectii`, `deseneazaDocuri` (lids), `deseneazaHud`.

## 13:25  A  decor.js + lume.js  illustrated festival map (day) + drone badges
- **What changed:** the map is now drawn like an official festival map, by us: mowed green lawn, cream curved paths meeting at a central plaza, tree clusters on the edges, a purple stage with a screen, striped bars, a wooden pergola for the shade, a white medical tent, an orange frame titled "HARTA FESTIVALULUI". Every flying drone carries a badge icon with its id. Key N switches to the night look. The protocol banner moved to the bottom so the stage stays visible; the drone docks moved up to y = 100 m so the banner does not hide them.
- **Why:** the client is a festival organiser; the map must look like their own maps.
- **Test it:** reload, Start; press N for night, N again for day; scroll to zoom.
- **Key words:** `deseneazaFundalZi`, `ZI` (the colour set), `deseneazaInsigneDrone`.

## 13:35  A  camera.js + lume.js  ?auto=1 operator + denser crowd
- **What changed:** with `?auto=1` in the address the operator "presses" by itself 3 s after a card appears: Alarma falsa for the person napping on the blanket, Confirma for the real one. The crowd is now 1,500 dots of 4 people each (still 6,000 people, same densities), so the field looks full.
- **Why:** auto mode is for recording the video; the denser crowd makes the map readable as a festival.
- **Test it:** open index.html?auto=1, Start, do not click anything: the false alarm and the confirm happen alone.
- **Key words:** `operatorAuto`, `NR_PUNCTE`, `OAMENI_PE_PUNCT`.

## 13:55  A  stil.css + dispecerat.js + decor.js  clean dispatch-console layout
- **What changed:** A took over the UI (DECISIONS 11:50). One header bar (title, clock, temperature, WBGT, people, coverage, speed buttons, LIVE). The map fills all free space and keeps its shape; zoom buttons sit on its top-right corner. One right panel, top to bottom: the demo protocol steps (active one in blue + one-line explanation), the alert card (livestream + Confirma / Alarma falsa side by side), the drone fleet, the SMURD crews (in tent / on the way, X m / at the patient), the log. Removed: duplicate labels, telemetry block, the protocol banner over the map. SMURD crews now show on the map as a red-cross badge "SMURD 1" with a dashed red route line to the patient.
- **Why:** Darius: the old UI was cluttered and you could not see the medics.
- **Test it:** reload, Start; at ~60 s confirm the alert: SMURD 1 walks with a red dashed line to the drone beacon, the panel says "Spre pacient, 40 m".
- **Key words:** `construiestePanou`, `potrivesteHarta`, `actualizeazaMediciPanou`, `deseneazaMedici`.

## 14:10  A  colours, sprinklers, corridor, Veo slot
- **What changed:** people are light cream dots with a dark outline (high contrast on grass and on hot zones). The heat map uses a warm ramp only (yellow -> orange -> red, transparent below score 45), stretched over 45-80 where the differences are, so hot spots stand out. Towers now start from score 55 (not only red), so several towers mist when it gets hot (T3 + T5 at ~14:04). The front-pit crush shows a pulsing red ring with "Deschideti culoar"; after 15 sim-minutes the corridor is open, the crowd there spreads out and the alert clears. With `?video=1` the alert card plays `video/drona-live.mp4` (Veo clip, labelled "Generat cu AI (Veo)") instead of the drawn livestream.
- **Why:** Darius: people were invisible, heat map unreadable, the red square at the stage did nothing, one sprinkler was not enough; and the Veo footage should appear in the live demo.
- **Test it:** Start: dots clearly visible; at ~45 s the pulsing ring at the stage, gone at ~52 s; at ~65 s T3 and T5 mist too. Drop a clip in video/ and open index.html?video=1.
- **Key words:** `culoareRisc`, `PRAG_CEATA`, `deschideCulare`, `deseneazaPulsDensitate`, `arataVideoDacaExista`.

## 14:20  A  camera.js  thermal view fixed
- **What changed:** in thermal view (key T) each person is a small warm spot (1.2 m) and the spots add up, so crowded places glow brighter instead of the whole map turning into orange discs.
- **Why:** with 1,500 dots the old 3 m spots covered everything (Darius: "map completely bugged").
- **Test it:** Start, press T: dark map, small orange dots, the stage pit glows; T again to switch off.
- **Key words:** `RAZA_TERMIC`, `globalCompositeOperation = 'lighter'`.

## 14:30  A  decor.js  heat map you can see
- **What changed:** the base map is now dark and muted (dark lawn, grey-beige paths, dark trees), and every cell is filled with its risk colour at 35-70% opacity: green (low) -> yellow -> orange -> red (danger), same thresholds as risc.js. Cooled cells around a misting tower turn back to green.
- **Why:** Darius could not see the heat map at all on the bright green lawn.
- **Test it:** Start: at 12:00 the field is yellow-green; by 13:10 it is orange, the left bar is red, the area around T2 goes green while T2 mists.
- **Key words:** `GRADIENT_CALDURA`, `culoareRisc`, `ZI` colours.

## 14:45  A  real-festival scale + heat toggle
- **What changed:** the venue now holds 100,000 people. The map is drawn at scale 1 map metre = 3 real metres (`cfg.SCARA`), so each grid cell is 30 x 30 m and density is real people/m2. The crowd is no longer drawn as wandering dots (button "Puncte multime" shows them again); instead each crowded cell (1+ person/m2) shows its density number. "Harta de caldura" (or key H) hides/shows the heat colours for the presentation; the risk calculation keeps running all the time. Mist threshold tuned to 60 so towers start one after another (T2 13:00, T1 13:29).
- **Why:** Darius: a real festival is about 100,000 people; the drones watch density, not individual dots.
- **Test it:** Start: header shows 100.000; cells with numbers like 2.4 (left bar) and 7.1 (front pit, "Deschideti culoar"); click "Harta de caldura" to hide/show.
- **Key words:** `SCARA`, `OAMENI_PE_PUNCT`, `deseneazaDensitati`, `comutaStrat`.

## A, ~12:00: om cazut ca apel iPhone + lista Monitorizare
- Ce: cand drona ajunge deasupra unui om cazut apare un ecran ca un apel care suna (livestream, butoane rotunde Alarma falsa / Confirma, ton de apel). Pacientii confirmati raman in "Monitorizare" cu minute, drona si distanta echipajului.
- De ce: operatorul nu poate rata alerta, si vede tot timpul cine e in grija SMURD.
- Test: Start, x120, la ~12:36 suna apelul; Confirma → pacientul apare in Monitorizare.

## 12:13  B  drona.js  review fixes (Codex + Gemini): battery at an alert, the right drone for the alert
- **What changed:** a drone waiting over a person now still watches its battery: below 25% it leaves (an unconfirmed alert goes back to 'nou' so another drone takes it; a confirmed one keeps its medics) and goes home. A new alert goes first to the drone that patrols that half of the map, then to the nearest. "Acoperire" counts a half only when its drone is in the air.
- **Why:** Codex and Gemini both found a drone could hover at 0%; Gemini found D1 could steal the 14:00 alert from D3 and break the demo script.
- **Test it:** demo as usual: D1 takes the 12:36 false alarm, D3 the 14:06 person near the right bar.
- **Key words:** `inSector`, `lasaAlerta`.
## A, ~12:20: aspect luminos stil aplicatie de localizare
- Ce: harta luminoasa (iarba verde deschis, alei albe), pini rotunzi pentru locuri si drone (inel de baterie in jurul pinului), panou in stanga cu file Drone | Echipaje | Incidente si randuri cu avatar rotund, stare, baterie.
- De ce: arata ca o aplicatie reala, curata, usor de citit pentru juriu.
- Test: Start; in stanga vezi dronele cu baterie si sector; la Confirma panoul sare pe Incidente.

## A, ~12:35: reparatii din review-ul lui B
- Ce: apelul nu mai acopera antetul (Pauza merge), livestream-ul arata oamenii, soneria tace pe pauza, Confirma conteaza o singura data, "medici in X min" se numara de la Confirma, legenda nu mai acopera HUD-ul dronei, fara cuvantul "AI" pe ecran, CSS nefolosit sters.
- Test: Start, x120, la ~12:36 apasa Pauza in timpul apelului: soneria tace; Confirma apoi Alarma falsa repede: doar prima conteaza.

## A, ~12:40: turnuri ca pini
- Ce: turnurile de ceata sunt pini albi rotunzi, albastri cand pulverizeaza, gri cand sunt opriti.
- Test: Start, x120, la 13:00 T2 devine albastru.

## A, ~12:50: sectoarele dronelor pe harta
- Ce: fiecare sector din drona.js e un contur albastru punctat, cu eticheta "Sector 1 · D1" (drona care il acopera acum). La schimbul de baterie eticheta trece pe D3.
- Test: Start, x120; sus pe harta vezi "Sector 1 · D1" si "Sector 2 · D2"; dupa 13:45 Sector 2 arata D3.

## A, ~13:00: medici in 7 min + card telefon
- Ce: echipajul SMURD merge de doua ori mai repede (mesajul final: "medici in 7 min", ca in poveste). Jos in panou: card "Urmariti pe telefon" cu linkul paginii telefon.html; daca pui qr.png langa index.html apare si codul QR.
- Test: Start, x120, Confirma la 14:06 -> 14:14 Rezolvat ... medici in 7 min.

## A, ~13:15: turnuri amplasate matematic
- Ce: la pornire risc.js alege locul fiecarui turn cu un algoritm greedy de acoperire maxima: pe rand, locul care acopera cei mai multi oameni inca neacoperiti (la umbra conteaza pe jumatate, in strivire deloc), la minim 35 m intre turnuri, nu pe scena/baruri/cort. Discul albastru slab arata raza; in antet "Ceata" = % din multime in raza unui turn.
- Test: Start; antetul arata Ceata ~60%; discurile albastre acopera zonele cu multa lume.

## A, ~13:25: raza reala a tunului de ceata
- Ce: raza turnului = 30 m reali (10 m pe harta la scara 1:3), ca tunul real de la Electric Zoo; 10 turnuri amplasate de acelasi algoritm greedy, fara sa se suprapuna. Antetul "Ceata" arata cat din multime e in raza (~15-20%): turnurile tintesc punctele fierbinti, nu tot festivalul.
- Test: Start; vezi T1..T10 cu discuri mici; la 13:00 porneste turnul de langa bar.

## A, ~13:35: fila Zone
- Ce: in panou, fila Zone arata pentru fata scenei, cele doua baruri si umbra: cati oameni reali sunt acolo, oameni/m2 cu sageata de tendinta (fata de acum 10 minute sim) si riscul colorat verde/portocaliu/rosu.
- Test: Start, x120, apasa Zone; la 13:00 barul din stanga urca spre rosu.

## A, ~13:50: integrare 6 drone + Raport
- Ce: cu 6 sectoare, legenda s-a mutat in dreapta jos ca sa nu acopere etichetele; filele din panou nu se mai strivesc cand lista de drone e lunga; link "Raport" in antet catre raport.html.
- Test: Start; sus vezi Sector 1..6 cu drona fiecaruia; Raport deschide raportul intr-un tab nou.


---

## 13:20  AGY  Harta completa a codului (toate cele 8 fisiere + fluxul datelor)

Ghid rapid pentru echipa si juriu: ce face fiecare fisier in 3 propozitii simple, functiile lui principale si cum comunica prin obiectul comun `window.Festival`.

### 1. `lume.js` (lumea, ceasul si echipajele SMURD)
- **Ce face:** Creeaza obiectul global `window.Festival`, harta festivalului (scena, baruri, umbra, cort medical, docuri) si cei 100.000 de participanti (1.500 puncte la scara 1:3) care se plimba determinist dupa `SEED: 42`. Ruleaza bucla unica a simularii de 10 ori pe secunda, urca temperatura de la 28 la 36 C intre 12:00 si 15:00 si declanseaza momentele cheie ale scenariului. Cand operatorul confirma un caz, trimite cel mai apropiat echipaj SMURD liber pana la pacient si marcheaza incidentul ca rezolvat.
- **Functii principale:** `pas` (bucla principala), `pasLume` (meteo, scenariu, miscare oameni si medici), `ruleazaScenariu`, `mutaOm`, `trimiteMedici`, `mutaMedic`, `Festival.rand`.
- **Legaturi:** Creeaza `Festival` si apeleaza pe rand toate functiile din `Festival.pasi` (`lume -> risc -> drona`), apoi `Festival.deseneaza()` (`dispecerat`). Citeste alertele confirmate de `dispecerat.js`.

### 2. `risc.js` (harta de risc, turnurile de ceata si detectia)
- **Ce face:** Imparte festivalul intr-o grila de 20 x 12 celule (30 x 30 m reali) si calculeaza in fiecare pas un scor de risc de la 0 la 100 (50% caldura WBGT, 30% densitate, 20% timp de stationare). La pornire amplaseaza matematic cele 10 turnuri de ceata (algoritm greedy de acoperire maxima), apoi le porneste automat in cicluri de 20 de minute cand zona se incinge si densitatea este sub 3 oameni/m2. Peste 3 oameni/m2 blocheaza ceata si ridica alerta de densitate ("Deschideti culoar"), iar pentru orice om culcat si nemiscat peste 3 minute in zona cu risc >= 40 creeaza alerta `cazut`.
- **Functii principale:** `amplaseazaTurnuri` (greedy max-coverage), `wbgtDinAer`, `calculeazaScorZona`, `actualizeazaTurnuri`, `actualizeazaCicluTurn`, `deschideCulare`, `cautaPersoaneCazute`, `calculeazaAcoperireCeata`.
- **Legaturi:** Citeste `oameni`, `meteo`, `harta`, `turnuri` si `timp` din `lume.js`; scrie `Festival.zone`, `Festival.acoperireCeata`, `turnuri[].pornit` si adauga alerte noi (`stare: 'nou'`) in `Festival.alerte` pentru `drona.js` si `dispecerat.js`.

### 3. `drona.js` (flota de 6+2 drone, patrulare, vecini si baterii)
- **Ce face:** Gestioneaza 6 drone active care patruleaza in zig-zag (benzi verticale) pe 6 sectoare egale si 2 rezerve incarcate care asteapta in docuri. Cand o drona scade sub 25% baterie, preda sectorul celei mai apropiate rezerve (>= 90%) si se intoarce la doc unde se incarca pana la 95%, mentinand acoperirea. Cand apare o alerta `cazut`, drona sectorului zboara in linie dreapta deasupra persoanei (timp in care vecinii isi largesc fasiile sa ii acopere sectorul), asteapta decizia operatorului si devine far aerian daca alerta este confirmata.
- **Functii principale:** `calculeazaBenzi`, `zboaraSpre`, `trimiteDroneLaAlerte`, `urmeazaAlerta`, `largesteVecinii`, `predaSector`, `acoperaSectoareLibere`, `incarcaInDoc`, `calculeazaAcoperire`.
- **Legaturi:** Citeste `cfg`, `docuri`, `timp` si alertele din `risc.js`; scrie `Festival.drone`, `Festival.sectoare`, `Festival.acoperire` si schimba alertele din `nou` in `verificare` (cu `dronaId` si `tGasit`) pentru `dispecerat.js`.

### 4. `camera.js` (cele 4 vederi, zoom si regizorul auto)
- **Ce face:** Controleaza punctul de vedere asupra hartii (Ansamblu, Urmarire drona, Vedere drona rotita dupa directia de zbor si filtru Termic) cu tranzitii line intre vederi. Permite zoom cu rotita mouse-ului, tragere cu mouse-ul si scurtaturi de tastatura (`1`, `2`, `3`, `T`, `D`). In modul `?auto=1` muta singur camera pe drona care verifica o alerta si simuleaza click-urile operatorului pentru inregistrarea video.
- **Functii principale:** `tintaCamera`, `Festival.camera.aplica`, `Festival.camera.gata`, `regizorAuto`, `operatorAuto`, `zoomCuRotita`, `trageHarta`.
- **Legaturi:** Citeste `drone`, `oameni`, `alerte` si `cfg`; este apelat direct de `dispecerat.js` inainte (`aplica`) si dupa (`gata`) desenarea hartii.

### 5. `decor.js` (grafica hartii de festival si harta de caldura)
- **Ce face:** Deseneaza festivalul vazut de sus in stil luminos de aplicatie de harti (iarba tunsa, alei, scena, baruri, pergola, cort medical, roata, copaci), cu optiune de mod noapte pe tasta `N`. Coloreaza celulele dupa scorul de risc, afiseaza cifrele de densitate (oameni/m2), discurile si picaturile de ceata ale turnurilor, contururile sectoarelor si pinii cu inel de baterie pentru drone. De aproape (zoom >= 2x) deseneaza detalii fine: oameni cu tricouri, drone cu 4 rotoare care se invart si tunuri de ceata rotative.
- **Functii principale:** `deseneazaFundalZi`, `deseneazaCaldura`, `deseneazaTurn`, `deseneazaPicaturi`, `deseneazaFlota`, `deseneazaInsigneDrone`, `deseneazaLegenda`, `protocolActiv`.
- **Legaturi:** Citeste aproape tot obiectul `Festival` (inclusiv `SECTOARE` din `drona.js` si `camera` din `camera.js`); expune metodele de desenare pe `Festival.decor`, apelate de `dispecerat.js`.

### 6. `dispecerat.js` (consola SMURD, apelul de urgenta si sunetul)
- **Ce face:** Construieste interfata operatorului SMURD (bara de sus cu indicatori si viteze, panoul lateral cu filele Drone, Zone, Echipaje si Incidente) si orchestreaza desenarea completa a hartii in fiecare cadru. Cand o drona ajunge deasupra unei persoane cazute, deschide ecranul de apel cu livestream marit, sonerie audio si butoanele mari **Confirma** si **Alarma falsa**. Dupa confirmare deseneaza lumina rosu-albastru a farului, emite beep-ul sonor, urmareste distanta echipajului SMURD in Monitorizare si pastreaza jurnalul evenimentelor.
- **Functii principale:** `deseneazaTot`, `construiesteAntet`, `construiestePanou`, `actualizeazaPanou`, `creeazaCard`, `deseneazaLivestream`, `decideAlerta`, `deseneazaFaruri`, `suna`, `actualizeazaZone`.
- **Legaturi:** Se incarca ultimul in `index.html`, seteaza `Festival.deseneaza = deseneazaTot`, citeste datele din toate fisierele anterioare si scrie decizia operatorului in `alerte[].stare` (`confirmat` / `fals`), declansand miscarea medicilor in `lume.js`.

### 7. `telefon.html` (ecranul de urgenta pentru telefonul juriului)
- **Ce face:** Ofera o pagina de sine statatoare pentru mobil care se comporta ca un telefon de urgenta SMURD: utilizatorul apasa **Activeaza** pentru a debloca sunetul, apoi telefonul asteapta alerte. Cand apare o alerta `cazut`, ecranul trece pe apel de urgenta cu sonerie si vibratie (pe Android), afisand drona si scorul de incredere. La apasarea butonului **Accepta**, porneste transmisia live de la drona (clipul `video/drona-live.mp4` etichetat AI sau o simulare termica desenata pe canvas daca clipul lipseste).
- **Functii principale:** `activeaza`, `asculta`, `primesteAlerta`, `accepta`, `inchide`, `pornesteSimulareTermica`, `sunaOData`.
- **Legaturi:** Nu incarca scripturile simularii; primeste alertele extern pe doua cai — `BroadcastChannel` (`festival-guardian`, pentru acelasi browser) si `EventSource` prin `ntfy.sh` (pentru telefoane separate), iar cu `?test=1` ofera buton local de proba.

### 8. `raport.js` (raportul automat de final de zi pentru organizator)
- **Ce face:** Ruleaza intreaga simulare (12:00 - 15:00, `seed 42`, 900 de pasi) in cateva milisecunde fara sa deseneze harta, colectand toate metricile zilei. Afiseaza in `raport.html` cele 7 carduri KPI sus, un grafic linie pe canvas (WBGT si densitate maxima pe ore, cu pragul de 3 oameni/m2), tabelul tuturor incidentelor si Top 3 zone fierbinti. Pe baza datelor reale colectate, genereaza automat recomandari concrete pentru ziua urmatoare si permite exportul curat prin `window.print()`.
- **Functii principale:** `ruleazaSimularea`, `colecteazaPas`, `simuleazaOperator`, `calculeazaKpi`, `deseneazaGrafic`, `afiseazaIncidente`, `clasamentZone`, `afiseazaRecomandari`.
- **Legaturi:** Incarcat in `raport.html` imediat dupa `lume.js`, `risc.js` si `drona.js` (fara `camera.js`, `decor.js` sau `dispecerat.js`); apeleaza direct `Festival.pasi` si citeste rezultatele finale din `window.Festival`.

### Schema fluxului de date (senzor -> risc -> alerta -> operator -> medici)

```text
[1. SENZOR / LUME]      lume.js + drona.js
  100.000 oameni, meteo (28 -> 36 C), 6 drone pe benzi + 2 rezerve
            |
            v  (oameni[], meteo, harta -> Festival.pasi)
[2. RISC]               risc.js
  Grila 20x12 -> WBGT + densitate + stationare = scor 0..100
   |-- scor >= 60 si densitate <= 3/m2 ---> turn ceata PORNIT (raceste -3 C)
   |-- scor > 70  si densitate >  3/m2 ---> alerta 'densitate' ("Deschideti culoar")
   '-- om culcat >= 3 min si scor >= 40 --> alerta 'cazut' (stare: 'nou')
            |
            v  (Festival.alerte[])
[3. ALERTA IN AER]      drona.js
  Drona sectorului zboara in linie dreapta la pacient (vecinii ii acopera fasia)
  Ajunge deasupra -> stare: 'verificare', scrie dronaId si tGasit
            |
            v  (card apel + livestream in dispecerat.js; opt. telefon.html)
[4. OPERATOR SMURD]     dispecerat.js  (omul decide: human-in-the-loop)
   |-- click "Alarma falsa" --> stare: 'fals'      --> drona revine la patrula
   '-- click "Confirma" ------> stare: 'confirmat' --> drona devine FAR (rosu/albastru + beep)
            |
            v  (alerte[].stare === 'confirmat')
[5. MEDICI SMURD]       lume.js
  trimiteMedici() trimite cel mai apropiat echipaj liber spre coordonatele farului
  Ajunge la pacient -> stare: 'rezolvat' -> jurnal ("gasit in X min, medici in Y min")
            |
            v  (toate datele zilei -> raport.js)
[6. RAPORT ORGANIZATOR] raport.html + raport.js
  KPI zi, grafic WBGT/densitate, tabel incidente, Top 3 zone, recomandari PDF
```

## A, ~14:05: semnale spre telefon si ecranul scenei
- Ce: dupa Start, dashboard-ul trimite pe ntfy (si BroadcastChannel pe acelasi calculator), cate o data: "caldura:<zona cea mai fierbinte>" cand porneste protocolul de ceata, "culoar" la alerta de aglomerare, si alerta de om cazut (JSON) spre telefon.html. In antet: linkuri Ecran scena, Telefon, Raport.
- Test: deschide Ecran scena si Telefon in alte taburi, apoi Start in dashboard: la 12:33 ecranul arata caldura, la 13:31 culoar, la 12:35 telefonul suna.

## A, ~14:20: P0 din proces/review.md
- Ce: ?auto=1 numara cele 3 s doar fara pauza si noteaza ora Confirma; camera auto se muta o singura data pe alerta; tastele nu misca harta cat suna apelul; beep si sonerie tac dupa 15:00; garda pe tinta dronei si pe locul turnului; livestream cu try/finally; semnalele spre ecran/telefon pe un singur BroadcastChannel, cu chei per zona/alerta. P1: antet incape pe 1366 px, legenda stanga jos, sectoarele arata cine zboara acum peste ele. tests/run.html: 8/8 PASS.
- Test: deschide tests/run.html: trebuie sa scrie PASS 8 / 8.

## A, ~14:40: legatura cu aplicatia echipajului + vremea
- Ce: la Confirma, dashboard-ul trimite echipajului (echipaj.html, ntfy fg-smurd) "misiune:<zona>:<x>:<y>" o singura data, apoi asculta raspunsurile (a acceptat / a ajuns / a preluat), care apar in jurnal si in Monitorizare. In antet: "Zbor" arata vantul (sau ploaia) si "la sol" peste 12 m/s; link Echipaj.
- Test: deschide Echipaj pe telefon, Start, Confirma la 14:03: telefonul primeste misiunea; apasa Accept pe telefon: jurnalul scrie "SMURD 1 a acceptat misiunea". index.html?vant=13 arata "la sol".


---

## 13:55  AGY  Actualizare: echipaj SMURD, ecran LED scena si siguranta zborului

Completare la harta codului pentru cele 3 module noi adaugate:

### 9. `echipaj.html` + `echipaj.js` + `echipaj.css` (telefonul echipajului SMURD 1)
- **Ce face:** Este o aplicatie independenta de mobil pentru echipajul medical din teren, fara sa incarce `window.Festival`. Asculta misiunile trimise de consola dupa confirmarea operatorului (`misiune:<zona>:<x>:<y>`), afiseaza distanta ramasa, ETA si o harta simpla cu traseul pana la farul dronei. Echipajul confirma pe rand cele 3 etape (**Accept misiunea**, **Am ajuns**, **Pacient preluat**) care se intorc in consola, iar cu `?test=1` simuleaza o interventie locala fara retea.
- **Functii principale:** `parseazaMisiune`, `primesteMisiune`, `confirma`, `avanseaza`, `conecteaza`, `deseneazaHarta`, `deseneazaFar`, `seteazaDisponibil`.
- **Legaturi:** Comunica bilateral prin `ntfy.sh` (`fg-smurd-7x4k9m`) cu `dispecerat.js` (`trimiteSemnale` trimite misiunea o singura data la `confirmat`, iar `ascultaEchipaj` afiseaza raspunsurile `echipaj:accept` / `ajuns` / `preluat` in jurnal si Monitorizare).

### 10. `ecran.html` + `ecran.js` + `ecran.css` (ecranul LED 16:9 de langa scena)
- **Ce face:** Afiseaza informatii pentru public pe ecranele mari de langa scena, lizibile de la 50 m. In stare normala ramane discret (logo mic `Festival Guardian`, temperatura, `Hidrateaza-te`), iar la semnal comuta pe avertizare galben-portocalie (`ZONA <zona> - CALDURA MARE` cu sageata spre apa/umbra si `Turnurile de ceata sunt pornite`) sau rosie (`FACETI LOC - ECHIPAJ MEDICAL` cu sageti de eliberare), revenind automat la normal dupa 20 de secunde. Suporta `?test=caldura`, `?test=culoar` si tastele `1`/`2`/`3`/`F` pentru demo fara dashboard.
- **Functii principale:** `proceseazaMesaj`, `arataCaldura`, `arataCuloar`, `directiePentruZona`, `asculta`, `programeazaRevenire`.
- **Legaturi:** Asculta acelasi topic `ntfy.sh` (`festival-guardian-hs26-k7q9`) si `BroadcastChannel` (`festival-guardian`) ca `telefon.html`; primeste comenzile trimise de `dispecerat.js` (`trimiteSemnale`) si ignora pachetele JSON de tip `cazut` destinate telefonului.

### 11. Siguranta zborului (`drona.js` + `tests/run.html`)
- **Ce face:** Introduce 4 reguli reale de siguranta aeriana peste flota de 6+2 drone: la vant peste **12 m/s** sau ploaie (`?vant=13`, `?ploaie=1`), toate dronele aterizeaza si raman la sol (`La sol - vant/ploaie`); functia de **geofence** impinge plutirea de verificare (15 m) si farul (8 m) la cel putin **5 m reali** in afara scenei si a turnurilor de ceata (patrularea ramane la 40 m). Fiecare drona pastreaza o **rezerva de baterie** egala cu drumul pana la doc plus **15%**, schimbandu-se din zbor (inclusiv la far) astfel incat acoperirea ramane **>= 95%** toata ziua (medie ~99,6%, min 97%). Detectiile primesc o **incredere** 0-1 calculata din distanta pe oblic (sub `0.6` intra in starea `de verificat`, fara alarma falsa la operator pana nu ajunge drona de aproape).
- **Functii principale:** `zborPermis`, `aterizeazaToate`, `punctPermis` (`iesiDinScena`, `iesiDinTurn`), `altitudineDrona`, `bateriePentruDoc`, `cheamaInlocuitorFar`, `preiaFarul`, `incredereDetectie`, `actualizeazaFlota`.
- **Legaturi:** Scrie `Festival.vreme`, `Festival.flota`, `drone[].altitudine`, `drone[].status` si este verificat automat prin 13 teste PASS/FAIL in `tests/run.html` (inclusiv vant 13 m/s, geofence, rezerva baterie, acoperire >= 95% si mesaj misiune trimis o singura data).

## A, ~15:05: logo in antet
- Ce: logo-ul echipei (assets/logo.webp) apare langa "Festival Guardian" si ca iconita tab-ului (index.html: doar un link rel=icon adaugat).
- Test: reincarca pagina: logo sus stanga si in tab.

## A, ~15:20: mod prezentare
- Ce: index.html?prezentare=1 ascunde linkurile de dezvoltare. Shift+1..6 reporneste pagina chiar inainte de un moment (caldura 12:00, alarma falsa 12:25, turnuri 12:55, culoar 13:25, schimb baterie 13:32, om cazut 13:55); simularea se deruleaza fara desen, deci starea e aceeasi ca intr-o rulare completa. Tasta ? arata/ascunde lista. Cifrele simple 1/2/3 raman pentru camera.
- Test: deschide index.html?prezentare=1, apasa Shift+6, apoi Start: in cateva secunde cade omul de la bar.

## A, ~16:00: schelet harta 3D (harta.html + harta.js)
- Ce: pagina noua harta.html cu aceeasi simulare, dar harta e MapLibre 3D (scena, baruri, cort, docuri, turnuri la inaltimi reale), cercuri de risc pe 3x3 sub-sectoare, oameni, umbre de drone, trasee, markeri pentru drone/alerte/echipaje si camera care zboara lin. window.Harta = API pentru harta-ui.js si modele3d.js (map, onStep, laSelectie, zboaraLa, urmareste, comutaStrat). Asteapta MapLibre local in assets/vendor/maplibre/.

## A, ~16:15: MapLibre local + amenajare tip parc pe harta 3D
- Ce: am pus MapLibre GL JS 5.24.1 (BSD-3) local in assets/vendor/maplibre/ ca harta.html sa mearga fara internet. Harta nu mai e la mare: parc cu alei curbe si copaci (din decor.js), scenele B si C, intrare si food court, toate intr-un singur bloc AMENAJARE + LAT0/LNG0 in harta.js. Layout-ul e scris in docs/ui-spec.md sectiunea 11, pentru toti.
- Test: dublu-click harta.html, Start. Vezi scena mare jos-centru, alei, copaci, drone albastre.

## A, ~16:20: harta 3D vizibila
- Ce: pe harta.html cadrul hartii 2D (fundal verde pal) acoperea harta 3D. Acum e ascuns, panoul din dreapta ramane.

## A, ~16:30: harta termica reala pe harta 3D
- Ce: in loc de buline galbene, riscul e acum un camp termic continuu (albastru rece -> cyan -> verde -> galben -> rosu fierbinte), ca o camera termica adevarata. Fiecare sub-celula de 3 m are greutatea scorului ei, iar MapLibre le topeste intr-o singura pata.
- Test: harta.html, Start, la x120 vezi cum groapa din fata scenei si barurile se inrosesc.

## 16:20  B  harta-ui.js + harta.css  carduri de control-room peste harta 3D
- **What changed:** Pe harta.html, antetul mare, panoul lateral si bara demo sunt ascunse. In locul lor sunt carduri mici de sticla care plutesc peste harta: pastila de status sus (ceas, temperatura, WBGT, acoperire, drone in aer), cardul Flota sus stanga (bara de baterie pe drona, click = camera o urmareste), legenda de risc si jurnalul de 3 linii jos stanga, plus viteza si vederile jos dreapta. Alerta intra din dreapta cu livestream si butoanele Confirma (rosu) si Alarma falsa. Mesajele scurte (turn pornit, echipaj trimis, rezolvat) apar ca toast-uri sub pastila.
- **Why:** spec-ul UI (docs/ui-spec.md 2-5): harta e produsul, panourile doar plutesc peste ea, ca la Find My si FlightHub.
- **Test it:** dublu-click pe harta.html, Porneste demo. Click pe D1 in Flota: camera zboara la ea. La ~12:35 cardul de alerta intra din dreapta. Merge la 1440x900 si la 1280x800 (acolo vederile raman doar cu iconite).
- **Key words:** `actualizeazaUi` (ruleaza dupa fiecare pas prin `Harta.onStep`), `verificaAlerte` (toast cand o alerta isi schimba starea). dispecerat.js nu e modificat: butoanele lui de viteza/Start si cardul de alerta sunt doar mutate sau restilizate.

## A, ~16:40: zona prea densa + estimare multime pe harta 3D
- Ce: zonele cu peste 3 oameni/m2 (regula fara ceata) apar ca poligon rosu pe harta, iar deasupra plutește o eticheta de sticla "Estimare multime: N oameni, Densitate mare", legata cu o linie de zona. N = densitate x suprafata zonei (30 x 30 m reali).
- Test: harta.html?prezentare=1, Shift+4 (13:30), vezi groapa din fata scenei rosie si eticheta.

## A, ~16:45: campul vizual al dronelor
- Ce: fiecare drona in zbor are pe sol urma camerei termice (dreptunghi albastru punctat, ~50 x 40 m reali, din altitudine 40 m si unghi 64 grade, senzor 640x512), rotita dupa directia de zbor. Harta termica apare doar unde a privit o drona si ramane 30 min sim, deci se vede cum flota "picteaza" festivalul. Caldura e mai neteda (raza mai mare, contrast mai mare).
- Test: harta.html, Start, x120: urmele albastre maturand sectoarele, caldura aparand in urma lor.
## 16:28  B  scena3d.js  festivalul in 3D low-poly
- **What changed:** Un fisier nou care construieste festivalul din cutii 3D gri-grafit pe harta MapLibre: scena mare (podea 3 m, truss pana la 18 m, perete LED 24x10 m care trece lent prin mov, magenta si albastru, ecrane pe aripi, boxe line array), scenele B si C, turnul FOH, bariera, barurile cu acoperis, crucea rosie pe cortul medical, copertinele, roata panoramica, poarta, gardul de 2 m si copacii low-poly. Lumina e de seara. Volumele simple din harta.js (cutia scenei, barurile, copacii) sunt ascunse, nu sterse.
- **Why:** harta 3D trebuie sa arate ca un festival real vazut de sus, calm, cu un singur punct luminos (scena).
- **Test it:** dublu-click pe harta.html. Scena mare e jos in centru, cu peretele LED colorat. Dai zoom out: truss-ul, boxele si copertinele dispar treptat sub zoom 16, volumele mari raman.
- **Key words:** `cutie` (un dreptunghi rotit, ridicat intre doua inaltimi), `toateVolumele` (lista cu tot ce se deseneaza), `animaLed` (culoarea peretelui LED). Toate pozitiile vin din Festival.harta, AMENAJARE (harta.js), copaci si ROATA (decor.js).

## 16:45  AGY  modele3d.js  drone si ambulanta 3D detaliate la orice zoom
- **Ce s-a schimbat:** Modelele 3D din `modele3d.js` sunt acum vizibile la orice nivel de zoom (sub zoom 16 se scaleaza cu `2^(16-zoom)`, maxim 6x), iar markerul 2D al dronei ramane doar ca eticheta (`D1`, `D2`) deasupra la opacitate 1. Fiecare drona are corp octogonal gri inchis (`#2C2C2E`), capac alb (`#F2F2F7`), 4 brate subtiri in X (`#3A3A3C`), 4 elice semi-transparente (`0.35`, `#D1D1D6`) care se rotesc cu 30 grade pe pas, camera termica cilindrica dedesubt, LED verde in fata / rosu in spate, clipire rosu/albastru la 250 ms pe tot corpul in mod `far` si umbra eliptica pe sol mai mica si mai clara cand coboara. Ambulanta SMURD are cutie alba cu dunga rosie si cruce pe acoperis, cabina mai joasa cu parbriz inchis, girofar albastru care clipeste si interpolare lina intre pasii de 100 ms.
- **De ce:** Juriul vede obiecte 3D realiste si lizibile atat din vederea generala cat si de aproape, fara biblioteci externe (`three.js`).
- **Test:** Dublu-click pe `harta.html`, apasa Start, x120: dronele 3D se vad din ansamblu cu etichete `D1..D8` si elice care se invart, fara erori rosii in consola (F12). Apoi `Shift+6` (om cazut), confirma alerta si verifica ambulanta 3D cu girofar mergand lin spre pacient.
- **Cuvinte cheie:** `calculeazaScaraZoom` (scalare automata sub zoom 16), `adaugaCorpDrona` / `adaugaBrateSiElice` / `adaugaUmbraDrona` (modelul dronei + umbra), `adaugaCutieAmbulanta` / `adaugaCabinaAmbulanta` / `adaugaGirofarAmbulanta` (ambulanta 3D), `pornesteAnimatie` (interpolare lina 60 fps intre pasi).

## A, ~16:55: multime realista + perspective pe harta 3D
- Ce (lume.js): oamenii nu mai sunt imprastiati uniform. 40% stau in fata scenei principale, cate 12% la scenele B si C, restul la baruri, food court si pe iarba, iar 12% se plimba. Fiecare celula de 30 m are cel mult 32 de puncte (~2,4 oameni/m2): multimea e plina, dar sub pragul de strivire pana la scenariul de la 13:30. Teste 13/13.
- Ce (harta.js): chip-uri de sticla jos-stanga (Tot, Scena A, Scena B, Scena C, Baruri, De sus) care zboara camera acolo, plus busola MapLibre. Rotire libera: click dreapta + tras.

## A, ~17:05: turnurile de ceata se vad pe harta 3D
- Ce: un turn pornit are acum nor de ceata turcoaz (#5EF2E0) pe raza lui, cu margine difuza, iar turnul insusi se aprinde turcoaz. Campul vizual al dronelor ramane albastru (#0A84FF), deci nu se mai confunda.
## 16:36  B  harta-ui.js + harta.css  liquid glass + cardul Analiza
- **What changed:** Cardurile de pe harta.html arata acum ca sticla Apple (blur 24, saturatie 180, colturi de 20 px). Doar cardurile primesc click-uri; oriunde altundeva tragi, rotesti si maresti harta liber. Vederile (Ansamblu / Urmarire / Drona / Termic) sunt jos in centru. Jos in stanga e un card Analiza care se strange cu un click: legenda Scazut -> Ridicat, ora de varf (cand a fost cea mai mare densitate si cat), totalul de vizitatori si un grafic mic cu densitatea maxima din ultimele 60 de minute de simulare, cu pragul de strivire (3 oameni/m2) punctat.
- **Why:** juriul vede harta mare si libera, iar cifrele de analiza raman la un click distanta.
- **Test it:** harta.html, Porneste demo. Trage si roteste harta printre carduri. Click pe Analiza: se deschide graficul. Pe ecrane mici (sub 860 px inaltime) porneste strans.
- **Key words:** `noteazaTrend` (o masuratoare pe minut sim, maximul `densitate` din Festival.zone), `deseneazaTrend` (linia pe canvas), `alegeVedere` (butoanele de jos).

## A, ~17:15: rotire si fluiditate pe harta 3D
- Ce: butoane de rotire in bara de perspective si tastele Q / E (rotesc cu 45 grade, merge si pe touchpad). Pentru fluiditate: harta se deseneaza la cel mult 1.5x pe ecrane retina, fara antialias, iar harta 2D ascunsa nu mai deseneaza caldura si oamenii la fiecare pas.

## A, ~17:25: inel de drona in vederea generala + harta centrata
- Ce: modelele 3D raman la orice zoom; cand harta e departe (zoom sub 17.5) peste fiecare drona apare un inel albastru discret si eticheta, iar farul pulseaza rosu/albastru. Vederea generala lasa loc in stanga pentru cardul Flota si jos pentru bara de vederi, deci festivalul sta in centrul spatiului liber.
## 16:52  B  drona.js + harta-ui.js  benzi in interiorul gardului, fara acoperisuri; UI mai usor
- **What changed:** Benzile in zig-zag ale dronelor nu mai ating marginea hartii: raman la 6 m in interiorul gardului si intorc la marginea sectorului. O banda care ar trece peste acoperisul scenei sau al cortului medical se opreste inainte (cu 5 m marja, ca la geofence). Zona de sub acoperis si din spatele lui pana la gard (backstage, fara public) nu mai intra in calculul acoperirii. In harta-ui.js cardurile scriu in pagina doar cand o valoare chiar s-a schimbat (tin minte ultima valoare), iar graficul se redeseneaza doar la o masuratoare noua.
- **Why:** dronele nu zboara peste scena/cort si nici la gard; browserul lucreaza mai putin la fiecare pas (10/s).
- **Test it:** tests/run.html: 13/13 PASS (acoperire minima 96%, medie 99,2%). Pe harta.html liniile punctate ale dronelor nu mai urca peste scena.
- **Key words:** `capeteBanda` (de unde pana unde merge o banda la un x dat), `faraPublic` (ce nu se numara la acoperire), `seSchimba` (harta-ui.js: scrie doar ce s-a schimbat).

## 16:57  B  drona.js  dronele patruleaza unde e multimea
- **What changed:** Fiecare drona isi pastreaza sectorul (fasia verticala), dar face zig-zag doar peste dreptunghiul din fasie unde e lumea: zonele de public din lume.js (in fata scenelor, la baruri, food court, iarba din stanga) plus orice celula cu peste 0,5 oameni/m2. Marginile goale ale festivalului sunt traversate doar in drum. La fiecare 10 minute sim traseul se recalculeaza dupa unde e multimea acum. "Acoperire" inseamna acum cati oameni din multime au fost vazuti de o camera in ultimul ciclu, nu cata suprafata.
- **Why:** Darius: dronele trebuie sa stea deasupra oamenilor, nu deasupra iarbei goale. Ciclurile sunt mai scurte, deci fiecare om e vazut mai des.
- **Test it:** tests/run.html: 13/13 PASS (acoperire minima 96%, medie 99,8%). Pe harta, dronele din sectoarele scenei A raman in fata scenei. Demo-ul e intreg: alarma falsa 12:32, schimb D2 -> D7 13:36-13:40, persoana cazuta 14:02, Rezolvat 14:12.
- **Key words:** `zonaMultimii` (dreptunghiul cu lume dintr-o fasie), `benziInZona` (zig-zag-ul peste el), `replanificaTrasee` (la 10 min), `calculeazaAcoperire` (% din multime vazuta).
## A, ~17:45: harta.html nu mai deseneaza canvasul 2D ascuns
- Ce: la fiecare pas (de 10 ori pe secunda) dispecerat.js redesena toata harta 2D veche, desi pe harta.html e ascunsa. Acum harta.js pastreaza doar ce conteaza (regizorul camerei din camera.js, sunetele, panoul si semnalele spre telefon) si sare peste desen. index.html ramane neschimbat.

## A, ~17:50: sticla mai usoara (lag)
- Ce: cardurile de sticla aveau blur de 24 px, recalculat la fiecare cadru al hartii 3D. L-am redus la 12 px si am facut fundalul putin mai opac (0.55 -> 0.68), deci aspectul e aproape identic, dar placa video lucreaza de ~4 ori mai putin.

## A, ~18:00: drone fara sarituri, drona urmarita transparenta, fara viteze
- Ce: modelele 3D, umbrele, campul vizual si traseele dronelor se actualizeaza la fiecare pas (10/s), nu la 250-400 ms, deci dronele nu mai sar. Cand urmaresti o drona, modelele 3D devin translucide (35%) iar drona urmarita pastreaza inelul alb, deci vezi prin ea dar stii ca e acolo. Butoanele x1..x120 sunt ascunse pe harta.html (ramane Pauza/Start). Termicul nu mai reaplica stilul la fiecare pas.

## A, ~18:10: camera urmareste drona in aer, nu punctul de pe sol
- Ce: in modul urmarire/drona, centrul camerei MapLibre sta la altitudinea modelului 3D (30 m reali), deci drona translucida ramane in mijlocul ecranului, iar urma camerei se vede pe sol sub ea. La vederea generala si la perspective centrul revine pe sol. Inelul de pe sol al dronei urmarite e ascuns (ar fi aparut in alt loc decat drona).

## A, ~18:20: buton Investigheaza si fereastra mare de investigatie
- Ce: pe harta.html, cardul de alerta nu mai are Confirma / Alarma falsa direct, ci un singur buton rosu "Investigheaza". El deschide o fereastra pe 70% din ecran cu imaginea termica live a dronei (aceeasi din camera.js), cu zoom pe rotita sau pe +/-. Operatorul decide de acolo: Confirma sau Alarma falsa apasa butoanele originale, deci restul simularii merge exact ca inainte. Video optic live e anuntat pentru faza urmatoare.
- Test: deschide harta.html, Start, asteapta alerta, apasa Investigheaza, da zoom cu rotita, apoi Alarma falsa.

## 17:51  B  harta-ui.js + harta.css  camera optica in cardul de alerta
- **What changed:** In cardul "Persoana cazuta", sub imaginea termica, apare a doua casuta: "CAMERA OPTICA D2". Arata imaginea color a dronei. In simulare e desenul optic care exista deja in camera.js, pornit direct pe Optic.
- **Why:** Dronele reale au si camera termica, si camera video normala. Operatorul vrea sa vada persoana cu ochii lui inainte sa trimita echipajul.
- **Test it:** Porneste demo pe harta.html si asteapta alerta de la 12:32: sub termic se vede casuta optica, iar butonul Investigheaza ramane vizibil si pe ecran de 1280x800.
- **Key words:** `adaugaCameraOptica` (pune casuta in card), `urmaresteApeluri` (observa cand apare cardul), `Festival.pornesteLivestream` (din camera.js).
## A, ~19:05: raport reparat, Ecran scena scos, calcule de dimensionare
- Raport: pe ecran are acum tema inchisa a hartii 3D (la print / PDF ramane alb), butonul duce inapoi la harta 3D, fara nume de cod in texte, graficul se vede pe fundal inchis, iar recomandarea spune "la prag" cand densitatea e exact 3/m2. Jos are un card nou "Dimensionare pentru festivalul real".
- Ecran scena: scos din antetul consolei, din slide-uri si din README (pagina ecran.html ramane in repo, dar nu mai e legata nicaieri).
- docs/calcule.md: 21,6 ha, urma camerei 2.000 m2, 5 drone in aer pentru revizitare la 3 min, ciclu baterie 70 min, 11 seturi cu rezerva N+2 (98,5% sansa sa ramana 9 functionale), vant 12 m/s, cost orientativ. Fiecare cifra e marcata verificat / ipoteza.

## A, ~19:15: costuri Beach, Please! 2027
- docs/calcule.md are o sectiune noua: cat ar costa sistemul pe festivalul real (21 ha, 155.000 la varf, 5 zile x 16 h): 11 seturi drona + doc, oameni pe ture, autorizare AACR, asigurare, 22 tunuri de ceata, retea privata, montaj. Total ~302.000 EUR primul an (0,60 EUR pe intrare), ~118.000 EUR pe festival daca echipamentul e folosit pe 9 evenimente. Raportul are un card cu aceleasi cifre. Fiecare cifra e marcata verificat / ipoteza.

## 19:30  B  harta-ui.js + harta.css  cardul Echipaj SMURD
- **What changed:** Pe harta 3D, pastila mica de sus-dreapta (Telefon / Echipaj / Raport) a devenit un card de sticla "Echipaj SMURD", ca Flota: cate un rand pe echipaj cu starea lui (Disponibil, In misiune + distanta pana la pacient, raspunsul de pe telefonul echipajului, Pacient preluat) si un buton albastru mare "Deschide aplicatia echipajului". Telefon si Raport raman ca linkuri mici jos in card. Cat e deschis cardul de alerta, el ia locul cardului Echipaj.
- **Why:** Darius: linkul Echipaj din colt era greu de folosit; dispeceratul SMURD trebuie sa fie la fel de usor de gasit ca restul meniurilor.
- **Test it:** deschide harta.html, apasa Start: sus-dreapta vezi cardul Echipaj SMURD. Dupa Confirma la persoana cazuta (14:02) randul SMURD 1 arata "In misiune, N m" si distanta scade.
- **Key words:** `construiesteEchipaj` (face cardul), `actualizeazaEchipaj` (scrie starea la fiecare pas).

## 19:30  B  docs/securitate.md  securitate si failsafe-uri
- **What changed:** Document nou: atacuri informatice (criptarea legaturii, AES-256 DJI, studiul NDSS 2023 pe DJI, GPS jamming/spoofing, Remote ID), atacuri fizice (sticla aruncata, laser, sabotaj la doc), failsafe-uri (RTH, parasuta, geofence, fara zbor peste miezul multimii) si o matrice de risc. Fiecare afirmatie e marcata verificat / neverificat.
- **Why:** intrebare sigura de la juriu: "ce se intampla daca cineva arunca cu o sticla sau bruiaza drona?".
- **Test it:** citeste docs/securitate.md; atentie la randul despre far: in simulare drona coboara la 8-15 m, adica in raza unei sticle aruncate.

## 19:45  B  harta-ui.js + harta.css  alerta sub cardul Echipaj, fara comutator dublu
- **What changed:** Cardul de alerta nu mai acopera cardul Echipaj SMURD: se aseaza dedesubt, iar cele doua camere (termica si optica) se micsoreaza cat sa incapa tot pe ecran. Linkurile Telefon / Raport au urcat in antetul cardului Echipaj, ca el sa fie mai scund. Butonul Termic / Optic de pe imaginea termica dispare cand se vede si camera optica.
- **Why:** Martin: alerta ascundea disponibilitatea echipajelor, iar comutatorul nu avea rost cu ambele camere pe ecran.
- **Test it:** harta.html, Start, asteapta alerta de la 12:32: sus-dreapta vezi Echipaj SMURD si imediat dedesubt alerta, cu butonul Investigheaza vizibil, fara comutator pe imaginea termica.
- **Key words:** `--sus-apel` (unde incepe alerta, pus de `urmaresteApeluri`), `cu-optica` (clasa care ascunde comutatorul).
## A, ~19:40: harta mai clara si mai lina
- Harta de risc: culoarea urmeaza acum scorul de risc (verde, galben, rosu in fata scenei), nu doar cati oameni sunt intr-un loc. Inainte era aproape toata albastra.
- Urmarire: camera se apropie lin de drona la fiecare cadru (60/s), nu sare de 10 ori pe secunda; e si mai departe, ca drona sa se vada cu zona din jur.
- Investigheaza: zoom-ul mareste doar imaginea camerei; textele HUD raman la locul lor (camera.js primeste zoom-ul operatorului).
- Porneste demo: butonul umple capsula si e centrat. Logo-ul echipei cu numele sub el sta sus in cardul Flota. La pornire apare "Se incarca harta 3D" in loc de ecran gol.

## A, ~20:00: racirea se vede pe harta
- Cand porneste un turn de ceata, harta de risc se raceste treptat in raza lui de 30 m (in ~6 minute simulate), iar deasupra turnului apare eticheta "Racire activa T3" cu WBGT inainte / dupa (-3 °C, regula din risc.js) si riscul inainte / dupa. Sub nor, culoarea scade mai mult decat media zonei, fiindca aerul din jetul de ceata e mai rece decat restul zonei.
- Cardul cu logo are "Protected by" deasupra si "by DMT" mic in coltul de jos.

## A, ~20:30: fixuri din consiliu
- Investigheaza arata camera termica si cea optica una langa alta, cu acelasi zoom; textul "vine in faza urmatoare" a disparut.
- Cardul de alerta e compact: titlu, imaginea termica mica si Investigheaza (camerele mari sunt in fereastra).
- Bara de perspective nu mai are "Tot" (facea acelasi lucru ca Ansamblu).
- prezentare.html: tema inchisa, "Deschide demo" duce la harta 3D, Disclosure mentioneaza MapLibre.

## 19:55  B  harta.css  harta.html pe telefon, tableta, laptop; Porneste demo centrat
- **What changed:** Butonul "Porneste demo" acopera exact pastila lui (textul centrat). Reguli noi pe latimea ecranului: laptop (pana la 1400 px) carduri mai inguste ca statusul sa nu le atinga; tableta (pana la 1180 px) statusul sus pe un rand, Flota si Echipaj sub el, fara Analiza; telefon (pana la 700 px) o coloana: status, Echipaj, alerta, vederile si Pauza jos. Cat e deschisa alerta, butoanele de zoom se ascund (ieseau de sub ea).
- **Why:** Martin: sa arate curat pe laptop, telefon si PC.
- **Test it:** harta.html pe telefon si pe laptop; in Chrome F12 → iconita de telefon (Device toolbar) → iPhone / iPad.

## 20:45  B  harta-ui.js + harta.css  fara caseta optica in alerta, buton Echipaj secundar
- **What changed:** Caseta optica din cardul de alerta a fost scoasa din cod (Darius o ascunsese deja; optica e acum langa termica in fereastra Investigheaza), deci pe imaginea termica ramane comutatorul Termic / Optic. Butonul "Deschide aplicatia echipajului" e acum secundar (doar contur), ca rosul sa ramana doar pentru alerta.
- **Why:** decizia council / Darius; si o a doua camera ascunsa consuma degeaba placa video.
- **Test it:** harta.html, Start, alerta de la 12:32: o singura imagine termica cu comutator, butonul Investigheaza vizibil, cardul Echipaj deasupra.

## 21:10  B  echipaj.html/.css/.js + smurd-date.js + tools/sigileaza-smurd.mjs  aplicatia SMURD cu cheie de acces
- **What changed:** Aplicatia echipajului e refacuta in tema hartii (fundal inchis, Inter, carduri). Se deschide doar cu o cheie de acces (SMURD-XXXX-...). Datele operative (echipe, puncte medicale, porti pentru ambulante, DEA, protocol, contacte radio, consemne) sunt in smurd-date.js, criptate AES-256-GCM; cheia le decripteaza in browser. In misiune: distanta, timp estimat, timp de la alerta, harta cu traseul, cea mai apropiata poarta / DEA / punct medical, lista de lucru; butoanele Accept / Am ajuns / Pacient preluat merg la dispecerat ca inainte. Fila Istoric tine misiunile terminate pe telefon.
- **Why:** Martin: aplicatia veche arata slab si nu avea date pentru medici; accesul trebuie sa fie doar pentru SMURD.
- **Security, onest:** GitHub Pages nu poate rula un server, deci "backend-ul" e un fisier criptat: fara cheie nu se poate citi nici din cod (cheie de 100 de biti, PBKDF2 310.000 iteratii). Cheia NU e in repo. Mesajele de misiune pe ntfy raman necriptate (zona + coordonate, date simulate).
- **Test it:** deschide echipaj.html?test=1, introdu cheia, peste 1,5 s vine o misiune de test. Cheie gresita → "Cheie gresita". Iesire → cere din nou cheia.
- **Key words:** `decripteaza` (cheia → datele), `primesteMisiune`, `reperePentru` (poarta / DEA / punct medical cel mai apropiat de pacient).

## 21:30  B  drona.js  schimb de drona sub 25% in timpul alertei
- **What changed:** Cand drona care verifica o persoana sau tine farul coboara sub 25%, o rezerva pleaca spre pacient si preia alerta; drona veche pleaca abia cand rezerva e deasupra (pacientul nu ramane nicio clipa fara drona). Inainte, schimbul pornea doar cand bateria abia mai ajungea pana la doc.
- **Test it:** harta.html, Start, nu apasa nimic la alerta de la 12:32: pe la 13:47 jurnalul scrie "D8 pleaca sa preia verificarea de la D2 (baterie 25%)", apoi D8 tine alerta.

## 21:30  B  harta-ui.js + echipaj.*  seful SMURD vede toate echipajele
- **What changed:** Harta trimite pe canalul echipajului starea tuturor echipajelor (unde sunt, daca merg spre un pacient si spre ce zona), doar cand se schimba ceva. In aplicatia SMURD, prima fila "Echipaje" arata harta cu fiecare echipaj si linia spre pacient, plus lista: "In drum spre Bar 2, 114 m" (rosu) / "Disponibil" (verde).
- **Test it:** deschide harta.html si echipaj.html (cu cheia) in doua taburi, apasa Start pe harta: fila Echipaje arata SMURD 1 si SMURD 2 in cort; dupa Confirma la persoana cazuta, unul apare "In drum spre ...".
- **Key words:** `trimiteEchipaje` (harta-ui.js), `primesteMesaj` + `deseneazaEchipaje` (echipaj.js).

## 22:00  B  lume.js + harta.js + harta-markeri.css + harta-ui.js + echipaj.js  4 echipaje SMURD live, abur la turnuri
- **What changed:** Simularea are 4 echipaje SMURD: 2 in cortul medical, SMURD 3 la postul de prim ajutor Scena A, SMURD 4 la postul Scena B. Pe harta 3D se vad live, cu eticheta S1..S4 (doar cele din cort sunt ascunse); dupa ce predau pacientul, se intorc la post. Aplicatia SMURD (fila Echipaje) primeste pozitiile la fiecare schimbare si, cat merge cineva, la 2 s. Cand porneste un turn de racire ies cateva bucle de abur (~3 s), ca apa pe metal incins.
- **Test it:** harta.html, Start: S3 si S4 se vad langa scene; cand porneste un turn (in jurnal "Turn de racire Tx pornit") ies buclele de abur. Medicii tot ajung in 7 min (testele 13/13).
- **Key words:** `BAZE_ECHIPAJE` + `pasMedic` (lume.js), `pufAbur` (harta.js), `trimiteEchipaje` (harta-ui.js).

## 22:30  B  harta.js, harta-ui.js, harta.css, dispecerat.js, telefon.*  fara etichete "Racire activa", telefon dupa Confirma, fara suprapuneri
- **What changed:** Etichetele "Racire activa" de pe harta au disparut; cand porneste un turn raman buclele de abur, iar efectul apare in jurnal: "T7: WBGT 30,2 → 27,2 °C, risc 49 → 37". Caseta "Urmariti pe telefon" si linkul Telefon din antet au disparut: butonul rosu "Transmisie live pe telefon" apare in cardul Echipaj abia dupa ce operatorul confirma persoana, si abia atunci suna telefonul (inainte suna la verificare). Flota se opreste deasupra Analizei (oricati pacienti ar fi), alerta se opreste deasupra lui Pauza.
- **Test it:** harta.html, Start: la pornirea unui turn vezi abur si linia in jurnal; dupa Investigheaza → Confirma apare butonul rosu; telefon.html suna doar atunci.

## 22:50  B  harta-ui.js + harta.css  fara buton de telefon in consola
- **What changed:** Butonul rosu "Transmisie live pe telefon" din cardul Echipaj a fost scos. Telefonul (telefon.html, deschis si activat de jurat) nu are nevoie de el: suna singur abia dupa ce operatorul apasa Confirma la persoana cazuta.
- **Test it (verificat in Chrome cu telefon + harta deschise):** la verificare telefonul ramane pe "Conectat, asteptam alerta"; dupa Confirma apare apelul.

## 23:10  B  harta-ui.js + dispecerat.js  alerta ajunge pe telefon si cand ntfy.sh ne limiteaza
- **What changed:** Pozitiile echipajelor plecau spre ntfy.sh la 2 s, pe acelasi canal ca telefonul; serverul public ne limita si respingea si alerta de dupa Confirma, deci telefonul nu suna. Acum pozitiile merg prin internet doar la schimbari si cel mult la 20 s (pe acelasi calculator raman la 2 s), iar semnalele importante (alerta telefon, misiunea) se reincearca de 5 ori la 3 s.
- **Test it:** telefon.html pe telefon → Activeaza; harta.html pe laptop → Start → Investigheaza → Confirma: telefonul suna in cateva secunde.

## 23:30  B  harta-ui.js, echipaj.*  fara pozitii live ale echipajelor
- **What changed:** Harta nu mai trimite pozitiile echipajelor (umpleau canalul ntfy.sh si blocau apelul spre telefon). Fila Echipaje din aplicatia SMURD arata acum lista celor 4 echipaje cu postul lor, fara harta live. Pe ntfy raman doar semnalele rare: apelul spre telefon dupa Confirma si misiunea echipajului.
- **Test it:** echipaj.html → cheia → fila Echipaje: 4 echipaje cu posturile; harta → Confirma → telefonul suna.

## 23:45  B  dispecerat.js + harta.css + stil.css  buton Restart langa Pauza
- **What changed:** In pastila din dreapta-jos, langa Pauza/Continua, e acum butonul Restart. Reincarca pagina: demo-ul porneste din nou de la 12:00 (aceeasi seed, deci identic), cu butonul Porneste demo.
- **Test it:** harta.html → Porneste demo → dupa cateva secunde Restart → revii la Porneste demo, ora 12:00.

## 23:59  B  comun.js, dispecerat.js  apelul spre telefon prin ntfy.envs.net
- **What changed:** ntfy.sh nu mai raspundea deloc din reteaua noastra (conexiunea expira; probabil ne-a blocat dupa pozitiile trimise la 2 s), asa ca alerta nu pleca niciodata spre telefon. Toate paginile folosesc acum serverul public ntfy.envs.net (acelasi tip de server, fara cont). telefon.html si echipaj.html au primit ?v=, ca telefoanele sa nu tina versiunea veche.
- **Test it (verificat cu telefon si harta in browsere separate):** telefon.html → Activeaza; harta → Start → Investigheaza → Confirma: telefonul suna.
