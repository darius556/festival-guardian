# Festival Guardian: spec UI "harta 3D" (harta.html)

Scop: in 3-4 minute la masa, juriul vede un produs de control-room real, nu un joc. Harta 3D inclinata, calma; doar alertele si farul sunt luminoase.
Fundament: Apple Find My / Maps (harta full-bleed + carduri plutitoare), Flightradar24 (obiecte vii pe harta, click = detaliu), DJI FlightHub 2 (flota + livestream langa harta), Palantir/Anduril (o singura culoare de accent, statusul e singura culoare), Linear/Vercel/Stripe (tipografie stransa, linii de 1 px, zero decor).

## 1. Reguli extrase (ce fac produsele mari, ce facem noi)

1. **Harta e produsul.** Full-bleed, tot ecranul. Panourile plutesc peste ea (Find My, FlightHub). Fara chenar de canvas, fara "fereastra in fereastra".
2. **Un singur accent** (albastru sistem). Rosu/galben/verde doar pentru stare. Palantir/Anduril: daca totul e colorat, nimic nu e urgent.
3. **Harta stinsa, obiectele vii.** Sol gri-grafit, cladiri gri, fara texturi. Ochiul merge singur la drona, alerta, far (Flightradar: fundal mut, avioane galbene).
4. **3D doar unde spune ceva:** scena, corturi, turnuri, docuri au inaltime reala in metri. Restul e plat. Inclinare 50-60 grade, nu 80 (se pierde lizibilitatea).
5. **Miscare = informatie.** Camera zboara lin (easeTo/flyTo, 800-1200 ms, ease-out) intre momente. Nimic nu se misca decorativ, exceptie: rotatie lenta a camerei cand nu se intampla nimic (ca Apple Maps Flyover), opreste la prima alerta.
6. **Ierarhie tipografica stricta:** 3 marimi, 2 greutati. Cifrele cu `font-variant-numeric: tabular-nums` (Stripe/Vercel), ca baterie/ceas sa nu "danseze".
7. **Carduri = material, nu cutii.** Fundal translucid + blur (Apple "material"), linie 1 px, raza 12 px. Fara umbre colorate, fara gradient, fara neon.
8. **Click pe obiect = detaliu in panou** (Flightradar/Find My): drona → baterie, mod, altitudine, sector. Alerta → card cu livestream.
9. **Un singur moment de culoare tare** pe ecran: cardul de alerta + farul rosu/albastru. Restul ramane linistit.
10. **Taie tot ce nu apare in demo** (vezi sectiunea 9).

## 2. Paleta (dark, Apple system colors adaptate ops)

| Token | Hex | Folosire |
|---|---|---|
| `--fundal` | `#0B0D10` | body, sub harta |
| `--sol` | `#15181C` | background harta (in style) |
| `--nisip` | `#1C1F24` | perimetrul festivalului (fill) |
| `--mare` | `#0D1620` | marea (o margine a hartii) |
| `--alei` | `#22262C` | alei / culoare (line) |
| `--cladire` | `#2E333A` | extrusion corturi, baruri |
| `--scena` | `#3A4049` | extrusion scena |
| `--material` | `rgba(22,24,28,0.72)` + `backdrop-filter: blur(20px) saturate(140%)` | carduri plutitoare |
| `--linie` | `rgba(255,255,255,0.08)` | toate bordurile 1 px |
| `--text` | `#F5F5F7` | text principal |
| `--text-2` | `#A1A1A6` | etichete |
| `--text-3` | `#6E6E73` | meta, unitati |
| `--accent` | `#0A84FF` | drone, selectie, butoane primare, linia de traseu |
| `--verde` | `#30D158` | OK, baterie buna, Rezolvat |
| `--galben` | `#FF9F0A` | atentie, scor 40-70, baterie <50% |
| `--rosu` | `#FF453A` | pericol, persoana cazuta, scor >70, far |
| `--ceata` | `#64D2FF` | turn de racire pornit |

Risc = **harta de cercuri pe sub-sectoare** (sectiunea 6b), nu grila plina. Rampa culoare dupa scor: 0 `#30D158` → 40 `#FFD60A` → 70 `#FF9F0A` → 100 `#FF453A`.
Mod Termic (tasta T): heatmap pe oameni, rampa `0 transparent → 0.3 #3A1C71 → 0.55 #D76D77 → 0.8 #FFAF7B → 1 #FFF4E0` (white-hot calm), sol si cladiri dimate la 0.4.

## 3. Tipografie
- Font: **Inter** (deja in `assets/fonts/InterVariable.woff2`), fallback `system-ui, -apple-system`.
- Marimi: **12** (etichete, uppercase, letter-spacing 0.04em, `--text-2`), **14** (text corp), **20** (cifre mari: ceas, temperatura, acoperire). Pe proiector/ecran mare: `?prezentare=1` scaleaza tot cu `zoom: 1.25`.
- Greutati: 450 normal, 600 accent. Niciodata bold 700+.
- Cifre: `font-variant-numeric: tabular-nums;` pe orice numar.

## 4. Spatiere si grila
- Unitate 4 px. Folosim doar 4, 8, 12, 16, 24, 32.
- Margine carduri fata de marginea ecranului: 16 px. Padding card: 16 px. Gap intre randuri: 8 px.
- Raze: 12 px carduri, 8 px butoane, 999 px pastile.
- Butoane principale (Confirma / Alarma falsa): inaltime 48 px, latime egala, text 14/600. Confirma = `--rosu` plin, Alarma falsa = contur `--linie`, text alb.

## 5. Layout (desktop 1440x900, merge si la 1280x800)

```
+----------------------------------------------------------------------+
| [pastila status: 13:42 · 33,8 C · WBGT 31 · Acoperire 100% · 6/8 drone] |   <- sus centru, plutitoare
|                                                                      |
| [Flota]                                   HARTA 3D FULL-BLEED        |
|  D1 ███████ 82% Patrulare                                 [card alerta]
|  D2 ███     31% Spre doc                                  [livestream ]
|  ...                                                      [Confirma | Alarma falsa]
| [Turnuri 3/10 pornite]                                               |
|                                                                      |
| [Jurnal: ultimele 3 linii, estompate]      [x1 x30 x60 x120 | pauza] [Vedere|Urmareste|Drona|Termic] |
+----------------------------------------------------------------------+
```
- Stanga sus: card **Flota** (latime 300 px): rand per drona = icon drone, id, bara baterie 4 px inalta (culoare dupa prag), %, mod in text-2. Click rand = camera urmareste drona.
- Dreapta: **card alerta** apare doar cand exista alerta in `verificare` (slide din dreapta 240 ms). Contine: titlu ("Persoana cazuta"), incredere %, distanta drona, livestream (canvas existent din camera.js, 16:9), cele 2 butoane.
- Jos stanga: jurnal, max 3 linii, cele vechi fade.
- Jos dreapta: segmented control viteze + segmented control vederi (Lucide icons + label).
- Sus centru: pastila status. Nimic altceva sus. Fara logo mare, fara titlu de app gigant (un wordmark mic 12 px in stanga pastilei e destul).

## 6. Componente pe harta (MapLibre)
- **Sol / perimetru / mare / alei:** GeoJSON fill + line, culorile din paleta. Fara basemap cu tiles (merge offline, fara chei, fara licente de tiles).
- **Extrusions (inaltimi reale, m):** scena 14, corturi/baruri 4, cort medical 5 (contur `--rosu` 1 px pe fill plat sub el), docuri 1.2, turnuri de ceata 8 (octogon r=1.5 m). Turn pornit: culoare `--ceata` + cerc fill `--ceata` 0.12 cu raza aruncarii (30 m reali).
- **Oameni:** circle layer, raza 1.2 px la zoom mic → 3 px la zoom mare, `#8E8E93` opacitate 0.55. Cazut/fals: nu se coloreaza pana nu exista alerta (AI doar semnaleaza).
- **Drone:** `maplibregl.Marker` HTML, 28 px: cerc `--accent` plin, contur alb 2 px, icon Lucide `drone` alb 16 px; sub el un cerc umbra pe sol (circle layer negru 0.35) ca sa simta altitudinea. Mod far: marker alterneaza rosu/albastru la 250 ms + inel care pulseaza (singura animatie "tare").
- **Directie / sector:** linie punctata `--accent` 0.6 in fata dronei (20 m), contur sector `--accent` 0.15 line 1 px.
- **Alerte:** pin Find My: cerc 32 px `--rosu` (cazut) sau `--galben` (densitate/caldura), icon alb (`siren`, `users`, `thermometer`), inel puls 1.2 s. Densitate: text "Deschideti culoar" in card, nu pe harta.
- **Echipaj SMURD:** marker 24 px alb cu icon `ambulance` rosu; traseu = linie `--rosu` dashed spre pacient.
- **Etichete:** HTML markers mici (pastila `--material`, 12 px) doar pentru Scena, Cort medical, Bar 1, Bar 2, T1..T10 la zoom mare. Fara symbol layers (nu avem nevoie de glyphs/font server).

## 6b. Heat map cu cercuri pe sub-sectoare (cererea Darius)
Arata ca o masuratoare reala de senzor (ca hartile de calitatea aerului / Flightradar coverage), nu ca un joc.
- Fiecare zona risc.js (10 x 10 m harta = 30 x 30 m reali) se imparte in **3 x 3 sub-sectoare de ~10 x 10 m reali** → grila 60 x 36 = 2.160 celule. Un cerc in centrul fiecarei celule.
- Valoarea celulei (doar afisare, calculata in harta.js, risc.js ramane sursa alertelor): `scorCelula = 0.5*caldura_zonei + 0.3*densitate_locala + 0.2*sedere_zonei`, unde densitatea locala = punctele din celula x oameni/punct / aria reala a celulei, scalata ca in AGENTS 7 (0/m2 → 0, >=4/m2 → 100). Caldura/sedere vin din zona parinte. Asa cercurile variaza in interiorul unei zone, exact unde e lumea.
- **Culoare** = scor (rampa de mai sus, `interpolate` pe `['get','scor']`). **Raza** = densitate: 2 px (gol) → 9 px (>=4/m2) la zoom de ansamblu, x zoom (`interpolate` pe `['zoom']`). **Opacitate** = 0.15 la scor 0 → 0.85 la scor 100, ca zonele linistite sa dispara.
- Celule fara oameni si scor <20: nu se deseneaza (`filter`), harta ramane curata.
- Doar celulele **scanate** de o drona in ultimele ~10 min sim apar pline; restul la opacitate 0.08 (arata ca datele vin de la drone, nu din cer). Daca drona.js nu expune ce a scanat, foloseste distanta < 25 m fata de orice drona in ultimul minut (tine un timestamp per celula in harta.js).
- Hover (desktop) / zoom > ansamblu+2: tooltip mic `--material`: "Scor 74 · 3,1 oameni/m2 · WBGT 32,4". Fara numere pe harta la ansamblu.
- Legenda mica jos stanga deasupra jurnalului: bara 120 x 6 px cu rampa + "Risc 0-100" + "marime = densitate".
- Tranzitii: `circle-color-transition` si `circle-radius-transition` 600 ms, valorile se schimba lin, nu sar.
- In Termic (T) cercurile se ascund si apare heatmap-ul continuu.

## 7. Camera si miscare
- **Vedere generala:** pitch 55, bearing -18, tot festivalul incadrat (`fitBounds` cu padding 80 + latime card flota). `?prezentare=1` + nimic activ 8 s → rotatie lenta bearing +4 grade/s; se opreste la orice alerta sau tasta.
- **Urmareste (2):** zoom +2.5, pitch 60, centrul pe drona, `easeTo({center, duration: 100, easing: t=>t})` la fiecare pas (10/s) = miscare lina.
- **Drona (3):** zoom +4, pitch 72, bearing = directia dronei, HUD mic in coltul hartii (altitudine, baterie, viteza) in `--material`.
- **Termic (T):** schimba layer-ele (vezi paleta), fara miscare de camera.
- Tranzitii intre vederi: `flyTo` 1000 ms, curve 1.2. Niciodata `jumpTo` intre vederi.
- Carduri: 240 ms `cubic-bezier(0.2, 0.8, 0.2, 1)`. Respecta `prefers-reduced-motion` (tranzitii 0, fara rotatie).
- `?auto=1`: camera.js decide momentele; harta.js doar traduce vederea ceruta in easeTo/flyTo.

## 8. Icons
Lucide (ISC). Inline SVG (nu CDN, nu font): `drone, siren, users, thermometer, battery-medium, droplets, ambulance, triangle-alert, video, check, x, layers, radar, pause, play, tent, activity`. Stroke 1.75, 16 px in liste, 20 px in butoane. Disclosure in README: "Lucide icons (ISC)".

## 9. Ce taiem (nu apare in 3 minute)
- Grila verde peste tot (verde = transparent).
- Texturi, iarba desenata, copaci, iconite colorate de decor, emoji, umbre, gradient, neon.
- Titluri mari, subtitluri marketing, badge "AI".
- Mai mult de 3 linii de jurnal vizibile; tabele lungi in panou.
- Model 3D de drona cu three.js: NU (cost mare, risc pe Safari, nu se vede la zoom-ul de masa). Markerul + umbra pe sol dau senzatia de inaltime.
- MapLibre 6.x: este doar ES module, nu merge la dublu-click (file://). Folosim **5.24.1 UMD**.

## 10. Riscuri si cum le evitam
- **Wifi la eveniment:** MapLibre pus local in `assets/vendor/maplibre/` (maplibre-gl.js + .css, ~1 MB, BSD-3). Zero tiles externe.
- **Coordonate:** sim e in metri harta (200 x 120, scara 3 = 600 x 360 m reali). Conversie: `lng = LNG0 + x*SCARA/(111320*cos(LAT0))`, `lat = LAT0 - y*SCARA/110540`, cu `LAT0 = 44.0, LNG0 = 28.6` (punct fictiv pe coasta, fara harta reala sub el). Inaltimile extrusion in metri reali.
- **Performanta:** 1500 oameni = un singur GeoJSON `setData` pe pas (10/s) e ok; daca scade sub 30 fps, actualizeaza oamenii la 5/s.
- **Safari:** `-webkit-backdrop-filter` langa `backdrop-filter`.

---

# PROMPT DE BUILD (copy-paste in Claude Code sau agy, in repo festival-guardian)

```
Context: repo festival-guardian, plain HTML/CSS/JS, classic <script> tags, no build, no npm, must open by double-click (file://) in Chrome Windows and Safari Mac. Read AGENTS.md sections 3, 5b, 11 and the spec at ui-spec/harta-3d-spec.md (I paste it below if you don't have it). Do NOT edit any existing file except: add one link to harta.html in README "How to run". Create only NEW files: harta.html, harta.js, harta.css, assets/vendor/maplibre/maplibre-gl.js, assets/vendor/maplibre/maplibre-gl.css, assets/vendor/maplibre/LICENSE.txt.

Goal: harta.html = the same simulation and operator flow as index.html, but the map is a MapLibre GL 3D tilted map with a calm Apple Find My / control-room look, per the spec.

Steps (thin slices, test each in the browser, commit after each):
1. Vendor MapLibre 5.24.1 UMD: download https://registry.npmjs.org/maplibre-gl/-/maplibre-gl-5.24.1.tgz, copy package/dist/maplibre-gl.js, maplibre-gl.css and LICENSE.txt into assets/vendor/maplibre/. (NOT v6: it is ESM-only and breaks file://.)
2. harta.html: copy index.html's structure and script tags in the same order (lume.js, risc.js, drona.js, camera.js, decor.js, dispecerat.js), then maplibre-gl.js, then harta.js last. Link stil.css then harta.css (harta.css overrides). Add <div id="harta"> full-bleed behind the panels. Keep the Start button and all existing panel markup that dispecerat.js builds. Hide the old map canvas visually (CSS), do not remove it if other code reads it. Keep ?prezentare=1, ?auto=1, ?video=1 working (they are read by existing scripts).
3. harta.js header + constants block (AGENTS 5b). Create the map with an INLINE style object: version 8, sources {}, one background layer color #15181C, no glyphs, no tiles. center/zoom from the festival bounds, pitch 55, bearing -18, antialias true, attributionControl false (credit MapLibre in README Disclosure instead).
4. Function metriInLngLat(x, y) per spec section 10 (LAT0 44.0, LNG0 28.6, SCARA = Festival.cfg.SCARA). Build static GeoJSON once from Festival.harta (scena, groapa, barStanga, barDreapta, umbra, cort), Festival.docuri, Festival.turnuri: fill layers (perimeter, sea strip, aisles) + fill-extrusion layers with heights from the spec (scena 14 m, corturi/baruri 4, cort 5, docuri 1.2, turnuri 8 as octagons). Read the real shapes of Festival.harta entries in lume.js before writing this.
5. Dynamic layers, updated on every sim step: wrap the existing Festival.deseneaza (const original = Festival.deseneaza; Festival.deseneaza = function () { original(); actualizeazaHarta(); }) so the panel/cards/sound keep working. actualizeazaHarta(): setData on sources: 'celule' (risk circles per spec section 6b: each risc.js zone split 3x3 = 60x36 cells, display-only cell score = 0.5*zone heat + 0.3*local density from dots in the cell + 0.2*zone dwell; circle-color by score ramp, circle-radius by density, opacity by score, hide empty low cells, dim cells not scanned by a drone recently, hover tooltip, small legend; read risc.js to reuse its heat/dwell sub-scores if exposed), 'oameni' (points; circle layer), 'umbre-drone' (points), 'turnuri' (pornit property → color #64D2FF + 30 m real radius circle), 'trasee' (medic → patient dashed red line, drone 20 m heading line dashed blue).
6. HTML markers (maplibregl.Marker with custom element) for drones (28 px blue circle, white 2 px border, inline Lucide drone SVG), alerts (32 px red/amber pin + pulse ring), medics (ambulance icon), and small labels (Scena, Cort medical, Bar 1, Bar 2). Beacon mode ('far'): toggle red/blue class every 250 ms. Update marker positions with setLngLat each step; create/remove markers when drones/alerts appear/disappear. Icons: inline the SVG path markup from lucide-static 1.91.0 (ISC) for: drone, siren, users, thermometer, ambulance, droplets, battery-medium, layers, radar, play, pause, check, x.
7. Camera: read the current view from Festival.camera (read camera.js to see what it exposes: view name, followed drone id, thermal flag). Map it: overview → flyTo pitch 55 bearing -18 fitted bounds; follow → easeTo center drone, zoom +2.5, pitch 60, duration 100 linear each step; drone view → zoom +4, pitch 72, bearing = drone heading; thermal → show a heatmap layer on 'oameni' (ramp from spec), dim others to 0.4. Transitions between views: flyTo 1000 ms. In ?prezentare=1, if no alert for 8 s, rotate bearing +4 deg/s; stop on any alert or keypress. Respect prefers-reduced-motion.
8. harta.css per spec: tokens (palette, 12/14/20 type scale, 4 px grid, radii 12/8/999), floating cards with rgba(22,24,28,0.72) + backdrop-filter blur(20px) (+ -webkit- prefix), 1 px rgba(255,255,255,0.08) borders, no shadows/gradients/glow, tabular-nums on numbers. Layout from spec section 5: status pill top center, Flota card top left, alert card + livestream right (slides in 240 ms), log bottom left (3 lines), speed + view segmented controls bottom right. Confirma/Alarma falsa buttons 48 px tall. All visible text Romanian without diacritics. Restyle dispecerat.js's existing markup by its existing ids/classes; do not change dispecerat.js.
9. Verify: open harta.html by double-click in Chrome, click Start, run the full 90 s demo with ?auto=1: drones fly lanes, zones go amber/red, tower turns cyan, false alarm card, D2 swap, person down → Confirma → beacon flashes, medics walk, Rezolvat. Console must be clean (no red). Then test in Safari if available. Check 5b: header, constants block, no magic numbers, no console.log, functions <= 30 lines.
10. Add to README Disclosure: "MapLibre GL JS 5.24.1 (BSD-3-Clause), Lucide icons (ISC)". Append a plain-words entry to docs/EXPLAINED.md. Commit "harta 3D: MapLibre + stil Find My" and push.

If a step fails twice, stop, write the console error, and do the smaller version (e.g. skip thermal heatmap, keep the rest).
```

## 11. Layout festival (sursa unica pentru harta.js si scena3d.js)

Inspirat din harta oficiala a festivalului mare de vara din Romania (fara logo, fara nume de brand). **Nu e la plaja**: parc cu iarba, alei curbe crem, grupuri de copaci.
Toate pozitiile in **m harta** (200 x 120, 1 m harta = 3 m reali, origine stanga-sus). Camera generala are `bearing 162`, deci pe ecran: scena A jos-centru, intrarea sus-stanga.

| Zona | Unde (m harta) | Pe ecran | Inaltime reala | Sursa |
|---|---|---|---|---|
| Scena A (principala) + groapa in fata | `Festival.harta.scena`, `.groapa` | jos-centru, spatiu mare in fata | 14 m | lume.js |
| Scena B | x 150, y 74, 22 x 14 | stanga | 10 m | `AMENAJARE` in harta.js |
| Scena C | x 12, y 4, 26 x 12 | jos-dreapta | 11 m | `AMENAJARE` |
| Intrare | x 186, y 106, 12 x 12 | sus-stanga | 3 m | `AMENAJARE` |
| Food court | x 118, y 106, 44 x 10 | sus-centru | 3.5 m | `AMENAJARE` |
| Baruri stanga / dreapta | `Festival.harta.barStanga/barDreapta` | in jurul centrului | 4 m | lume.js |
| Cort medical (punct SMURD) | `Festival.harta.cort` | centru-stanga | 5 m, contur rosu | lume.js |
| Umbra | `Festival.harta.umbra` | | sol | lume.js |
| Alei curbe | `ALEI_ZI` (decor.js), Bezier | | linie 4 m harta | decor.js |
| Copaci | `copaci` (decor.js, seed propriu) | marginile | ~7 m | decor.js |
| Docuri drone, turnuri de ceata | `Festival.docuri`, `Festival.turnuri` | | 1.2 m / 8 m | lume.js, risc.js |

**Editia urmatoare:** schimbi doar `LAT0`, `LNG0` si `AMENAJARE` din capul lui harta.js (si scenele in lume.js daca se muta multimea). scena3d.js citeste aceleasi obiecte, nu are coordonate proprii.
