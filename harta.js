// harta.js: harta 3D (MapLibre GL 5, UMD local) peste aceeasi simulare ca consola-2d.html. Doar afisare: nu schimba Festival.
// Citeste: cfg, harta, docuri, turnuri, zone, oameni, drone, medici, alerte, camera. Scrie: window.Harta (API pentru harta-ui.js).
// Se agata de Festival.deseneaza (dispecerat.js): dupa fiecare pas actualizeaza sursele GeoJSON si markerii.
// Spec: docs/ui-spec.md (paleta, inaltimi, cercuri de risc pe sub-sectoare, camera).

// ---- LOCATIE + AMENAJARE: singurul loc de schimbat pentru urmatoarea editie (spec "Layout festival")
const LAT0 = 46.77;                   // punct fictiv intr-un parc (nu e la mare), fara harta reala sub el
const LNG0 = 23.59;
const AMENAJARE = [                   // zone doar de decor, in m harta (200 x 120); scena principala, baruri, umbra, cort vin din lume.js
  { id: 'scenaB', nume: 'Scena B', x: 150, y: 74, w: 22, h: 14, inaltime: 10, tip: 'scena' },
  { id: 'scenaC', nume: 'Scena C', x: 12, y: 4, w: 26, h: 12, inaltime: 11, tip: 'scena' },
  { id: 'intrare', nume: 'Intrare', x: 186, y: 106, w: 12, h: 12, inaltime: 3, tip: 'cort' },
  { id: 'mancare', nume: 'Food court', x: 118, y: 106, w: 44, h: 10, inaltime: 3.5, tip: 'cort' },
  { id: 'toaleteStanga', nume: 'Toalete', x: 11, y: 73, w: 8, h: 5, inaltime: 2.6, tip: 'toalete' }, // langa Bar 1
  { id: 'toaleteDreapta', nume: 'Toalete', x: 181, y: 73, w: 8, h: 5, inaltime: 2.6, tip: 'toalete' } // langa Bar 2
];
const METRI_PE_GRAD_LAT = 110540;
const METRI_PE_GRAD_LNG = 111320;     // la ecuator; se inmulteste cu cos(LAT0)
const CULORI = {
  sol: '#121614', nisip: '#1A221D', alei: '#3A3A33', cladire: '#2E333A', scena: '#3A4049', copac: '#1F2E24', ecran: '#5B5F8C',
  accent: '#0A84FF', verde: '#30D158', galben: '#FFD60A', portocaliu: '#FF9F0A', rosu: '#FF453A', ceata: '#5EF2E0', om: '#8E8E93'
};
const INALTIMI = { scena: 14, bar: 4, cort: 5, doc: 1.2, turn: 8 }; // m reali (spec 6)
const RAZA_TURN_DESEN = 1.5;          // m reali, octogonul turnului
const LATIME_ALEE_3D = 4;             // m harta, aleile din decor.js (ALEI_ZI)
const INALTIME_COPAC = 7;             // m reali, coroana medie
const PUNCTE_CURBA = 24;              // puncte pe o alee Bezier
const SUBCELULE = 3;                  // fiecare zona risc.js -> 3 x 3 cercuri (spec 6b)
const SCOR_MIN_VIZIBIL = 20;          // celule goale sub acest scor nu se deseneaza
const GREUTATE_FARA_OAMENI = 0.3;     // o celula fara oameni conteaza mai putin in harta termica
const RAMPA_TERMICA = [               // densitate kernel 0..1 -> culoare: racoros abia se vede, cald chihlimbar, fierbinte rosu stins (calm, nu curcubeu)
  0, 'rgba(0,0,0,0)', 0.12, 'rgba(70,120,150,0.14)', 0.3, 'rgba(90,150,160,0.3)', 0.5, 'rgba(215,190,115,0.5)',
  0.7, 'rgba(230,150,85,0.66)', 0.85, 'rgba(225,105,70,0.76)', 1, 'rgba(205,65,58,0.84)'];
const OPACITATE_TERMICA = 0.9;
const RAMPA_CAMERA_TERMICA = [        // vederea Termic (oamenii ca surse de caldura): ironbow stins, fara alb ars
  0, 'rgba(0,0,0,0)', 0.15, 'rgba(45,30,90,0.35)', 0.4, 'rgba(120,50,120,0.6)', 0.65, 'rgba(200,95,85,0.75)', 0.85, 'rgba(230,160,90,0.85)', 1, 'rgba(240,205,140,0.9)'];
const INTENSITATE_CAMERA_TERMICA = 0.75; // mic: multimea devine un camp moale, nu pete arse
const OPACITATE_CAMERA_TERMICA = 0.8;
const DURATA_FADE_TERMIC = 450;      // ms: trecerea lina intre harta de risc si vederea Termic
const MINUTE_RACIRE = 6;             // min sim: cat dureaza pana se vede toata racirea pe harta (~3 s real la x120)
const SCADERE_VIZUALA_CEATA = 0.55;   // sub nor caldura de pe harta scade cu pana la 55%: aerul din jetul de ceata e mult mai rece decat media zonei
const SCOR_ZERO_HARTA = 25;          // sub acest scor de risc zona ramane transparenta / albastra
const INTENSITATE_HARTA_RISC = 1.4;   // calibrat in browser: scor ~50 = verde-galben, ~70 = portocaliu, 90+ = rosu
const MINUTE_SCANARE = 30;            // min sim: cat ramane vizibila caldura unei celule dupa ce a vazut-o o drona
const ALTITUDINE_ZBOR_REALA = 40;     // m reali deasupra multimii
const UNGHI_CAMERA = 64;              // grade, campul vizual orizontal al camerei termice (parametru demo)
const RAPORT_SENZOR = 512 / 640;      // senzor termic 640 x 512: urma pe sol e dreptunghi, nu patrat
const RAZA_SCANARE = ALTITUDINE_ZBOR_REALA * Math.tan(UNGHI_CAMERA / 2 * Math.PI / 180) / 3; // m harta: jumatate din latimea urmei (~25 m reali)
const PONDERI = { caldura: 0.5, densitate: 0.3, sedere: 0.2 };
const VEDERE_GENERALA = { pitch: 55, bearing: 162, padding: { top: 72, bottom: 130, left: 330, right: 40 } }; // stanga: cardul Flota (harta-ui.js)
const PADDING_TELEFON = { top: 250, bottom: 110, left: 16, right: 16 }; // sub 700 px: Flota e ascunsa, sus e cardul Echipaj, jos Analiza + vederile
const LATIME_TELEFON = 700;           // px, aceeasi limita ca @media din harta.css
const ZOOM_MODEL_3D = 17.5;           // sub acest zoom drona e pin albastru 2D (modelul 3D e prea mic), peste el ramane modelul 3D din modele3d.js // 162 grade: scena principala jos-centru, ca pe harta oficiala
const VEDERI = { urmarire: { zoomPlus: 1.6, pitch: 60 }, drona: { zoomPlus: 3.2, pitch: 72 } }; // urmarire: destul de departe ca drona sa se vada cu zona din jur
const DURATA_ZBOR = 1000;             // ms intre vederi (flyTo)
const DURATA_URMARIRE = 100;          // ms, un pas de simulare
const DURATA_DISPARITIE_MS = 400;     // ms: mesajul de incarcare se stinge lin
const NETEZIRE_URMARIRE = 0.12;       // 0..1: cat se apropie camera de drona la fiecare cadru (mic = mai lin)
const ROTATIE_IDLE = 4;               // grade/s cand nu se intampla nimic (?prezentare=1)
const ASTEPTARE_IDLE = 8000;          // ms fara alerta sau tasta pana incepe rotatia
const PERIOADA_FAR = 250;             // ms, far rosu/albastru
const LUNGIME_DIRECTIE_3D = 20 / 3;      // m harta (20 m reali) in fata dronei
const SEGMENTE_CERC = 32;
const OPACITATE_CEATA = 0.3;          // norul de ceata al unui turn pornit (turcoaz, diferit de albastrul dronelor)
const PAS_ROTIRE = 45;                // grade: butoanele / tastele Q si E rotesc harta cu atat
const RAPORT_PIXELI_MAX = 1.5;        // pe ecrane retina desenam la cel mult 1.5x: mult mai fluid, aproape la fel de clar
const OPACITATI_MODELE = [            // straturile din modele3d.js: opacitate normala / cand urmaresti o drona
  { strat: 'modele-drone', normal: 0.96, urmarire: 0.35 },
  { strat: 'modele-elice', normal: 0.35, urmarire: 0.15 }
];
const ALTITUDINE_MODEL_MAX = 30;      // m reali: modele3d.js deseneaza drona in patrulare la 30 m
const PERIOADA_DATE = 400;           // ms intre actualizari GeoJSON (workerul MapLibre nu tine pasul la 10/s)
const MISCARE_REDUSA = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PREZENTARE_3D = new URLSearchParams(location.search).get('prezentare') === '1';
const ICON_DRONA = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10 7 7"/><path d="m10 14-3 3"/><path d="m14 10 3-3"/><path d="m14 14 3 3"/><path d="M14.205 4.139a4 4 0 1 1 5.439 5.863"/><path d="M19.637 14a4 4 0 1 1-5.432 5.868"/><path d="M4.367 10a4 4 0 1 1 5.438-5.862"/><path d="M9.795 19.862a4 4 0 1 1-5.429-5.873"/><rect x="10" y="8" width="4" height="8" rx="1"/></svg>';
const ICON_SIRENA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"/><path d="M21 12h1"/><path d="M18.5 4.5 18 5"/><path d="M2 12h1"/><path d="M12 2v1"/><path d="m4.929 4.929.707.707"/><path d="M12 12v6"/></svg>';
const ICON_MULTIME = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
const ICON_AMBULANTA = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"/><path d="M8 8v4"/><path d="M9 18h6"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';

// Repere fixe deasupra cladirilor (desenate de noi, stil pictograma clasica): scena, punct SMURD, bar, toalete
const ICON_SCENA = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
const ICON_CRUCE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z"/></svg>';
const ICON_COCKTAIL = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16l-8 9z"/><path d="M12 13v7"/><path d="M8 20h8"/><path d="M15.5 4 18 1.5"/></svg>';
const ICON_WC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="7" cy="4.2" r="2"/><path d="M5 7.5h4a1 1 0 0 1 1 1V14H8.6v7H5.4v-7H4V8.5a1 1 0 0 1 1-1z"/><rect x="11.4" y="2" width="1.2" height="20" rx="0.6"/><circle cx="17" cy="4.2" r="2"/><path d="M15.4 7.5h3.2l2.4 7.5h-2.4V21h-3.2v-6H13z"/></svg>';
const ICON_AVERTIZARE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>';
const OPACITATE_ZONA_DENSA = 0.28;
const DURATA_ABUR_MS = 3200;         // ms: buclele de abur cand porneste un turn (apa pe metal incins), apoi dispar
const BUCLE_ABUR = 7;                 // cate bucle de abur se ridica
const OFFSET_REPER = 14;              // px: reperul pluteste putin deasupra punctului (peste acoperis / peste echipajul de la post)
const DISTANTA_ECHIPAJE_CORT = 7;     // m harta: distanta intre doua echipaje care stau in cort
const DISTANTA_IN_CORT_HARTA = 6;     // m harta: echipajul mai aproape de cortul medical e 'in cort' (ascuns sub cort)
const DECALAJ_ETICHETA = [0, -70];    // px: eticheta "Estimare multime" sta deasupra zonei dense, legata cu o linie

const PERSPECTIVE = [                // butoanele de perspectiva: zona (m harta) + unghi; vederea generala e butonul Ansamblu (consiliu: fara duplicat 'Tot')
  { nume: 'Scena A', x: 100, y: 25, pitch: 62, bearing: 162, zoomPlus: 1.4 },
  { nume: 'Scena B', x: 140, y: 80, pitch: 62, bearing: 100, zoomPlus: 1.6 },
  { nume: 'Scena C', x: 26, y: 24, pitch: 62, bearing: 200, zoomPlus: 1.6 },
  { nume: 'Baruri', x: 100, y: 60, pitch: 50, bearing: 180, zoomPlus: 0.6 },
  { nume: 'De sus', x: 100, y: 60, pitch: 0, bearing: 180, zoomPlus: 0 }
];

const stareRacire = {};              // id turn -> 'abur' | 'anuntat', cat timp turnul e pornit
Festival.jurnalRacireDetaliat = true; // risc.js nu mai scrie 'Turn de racire Tx pornit': scriem noi linia cu WBGT si risc
const markeri = { drone: {}, alerte: {}, medici: {} }; // id -> maplibregl.Marker
const ultimaScanare = [];             // index subcelula -> minut sim cand a fost vazuta de o drona
const directieDrona3d = {};             // id -> grade, din ultima miscare
const ultimaPozitie = {};
let repereCreate = false;
let ultimaVedere = '', ultimaDronaUrmarita = '';
let ultimaActivitate = Date.now();
let asculatoriSelectie = [];
const asculatoriPas = [];            // modele3d.js etc.: functii apelate dupa fiecare pas, cu harta gata
let hartaGata = false;
let ultimeleDate = 0;

// ---------- coordonate si forme

function metriInLngLat(x, y) {
  const s = Festival.cfg.SCARA;
  return [LNG0 + x * s / (METRI_PE_GRAD_LNG * Math.cos(LAT0 * Math.PI / 180)), LAT0 - y * s / METRI_PE_GRAD_LAT];
}

function dreptunghiPoligon(d) {
  return [[metriInLngLat(d.x, d.y), metriInLngLat(d.x + d.w, d.y), metriInLngLat(d.x + d.w, d.y + d.h), metriInLngLat(d.x, d.y + d.h), metriInLngLat(d.x, d.y)]];
}

// Cerc (sau octogon) in metri harta, ca poligon GeoJSON
function cercPoligon(x, y, raza, segmente) {
  const inel = [];
  for (let i = 0; i <= segmente; i++) {
    const u = i / segmente * 2 * Math.PI;
    inel.push(metriInLngLat(x + raza * Math.cos(u), y + raza * Math.sin(u)));
  }
  return [inel];
}

function element(tip, proprietati, coordonate) {
  return { type: 'Feature', properties: proprietati || {}, geometry: { type: tip, coordinates: coordonate } };
}

function colectie(elemente) {
  return { type: 'FeatureCollection', features: elemente };
}

// ---------- strat static (o singura data)

function cladiri() {
  const h = Festival.harta, s = Festival.cfg.SCARA;
  const lista = [
    element('Polygon', { inaltime: INALTIMI.scena, culoare: CULORI.scena }, dreptunghiPoligon(h.scena)),
    element('Polygon', { inaltime: INALTIMI.bar, culoare: CULORI.cladire }, dreptunghiPoligon(h.barStanga)),
    element('Polygon', { inaltime: INALTIMI.bar, culoare: CULORI.cladire }, dreptunghiPoligon(h.barDreapta)),
    element('Polygon', { inaltime: INALTIMI.cort, culoare: CULORI.cladire, medical: 1 }, dreptunghiPoligon(h.cort))
  ];
  Festival.docuri.forEach(function (d) { lista.push(element('Polygon', { inaltime: INALTIMI.doc, culoare: CULORI.cladire }, cercPoligon(d.x, d.y, 1, 4))); });
  Festival.turnuri.forEach(function (t) { lista.push(element('Polygon', { inaltime: INALTIMI.turn, culoare: CULORI.cladire, turn: t.id }, cercPoligon(t.x, t.y, RAZA_TURN_DESEN / s, 8))); });
  return colectie(lista);
}

function sol() {
  const c = Festival.cfg, h = Festival.harta;
  return colectie([
    element('Polygon', { culoare: CULORI.nisip }, dreptunghiPoligon({ x: 0, y: 0, w: c.W, h: c.H })),
    element('Polygon', { culoare: CULORI.alei }, dreptunghiPoligon(h.groapa)),
    element('Polygon', { culoare: CULORI.alei }, dreptunghiPoligon(h.umbra))
  ]);
}

function punctBezier(p, t) {
  const u = 1 - t;
  return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6],
    u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]];
}

// Aleile curbe din decor.js (ALEI_ZI), aceleasi ca pe harta 2D
function alei() {
  return colectie(ALEI_ZI.map(function (p) {
    const linie = [];
    for (let i = 0; i <= PUNCTE_CURBA; i++) { const q = punctBezier(p, i / PUNCTE_CURBA); linie.push(metriInLngLat(q[0], q[1])); }
    return element('LineString', {}, linie);
  }));
}

// Copacii din decor.js (copaci) ca mici volume octogonale, plus zonele de decor din AMENAJARE
function copaciSiDecor() {
  const lista = copaci.map(function (c) { return element('Polygon', { inaltime: INALTIME_COPAC * c.r / 2, culoare: CULORI.copac }, cercPoligon(c.x, c.y, c.r, 8)); });
  AMENAJARE.forEach(function (z) { lista.push(element('Polygon', { inaltime: z.inaltime, culoare: z.tip === 'scena' ? CULORI.scena : CULORI.cladire }, dreptunghiPoligon(z))); });
  return colectie(lista);
}

function adaugaSursa(id, date) {
  Harta.harta.addSource(id, { type: 'geojson', data: date || colectie([]) });
}

function adaugaStraturiStatice() {
  const m = Harta.harta;
  adaugaSursa('sol', sol());
  adaugaSursa('cladiri', cladiri());
  adaugaSursa('alei', alei());
  adaugaSursa('copaci', copaciSiDecor());
  m.addLayer({ id: 'sol', type: 'fill', source: 'sol', paint: { 'fill-color': ['get', 'culoare'] } });
  m.addLayer({ id: 'alei', type: 'line', source: 'alei', layout: { 'line-cap': 'round' }, paint: { 'line-color': CULORI.alei,
    'line-width': ['interpolate', ['exponential', 2], ['zoom'], 14, 1, 20, 64 * LATIME_ALEE_3D * Festival.cfg.SCARA / 4] } });
  m.addLayer({ id: 'copaci', type: 'fill-extrusion', source: 'copaci', paint: {
    'fill-extrusion-color': ['get', 'culoare'], 'fill-extrusion-height': ['get', 'inaltime'], 'fill-extrusion-opacity': 0.9 } });
  m.addLayer({ id: 'cladiri', type: 'fill-extrusion', source: 'cladiri', paint: {
    'fill-extrusion-color': ['get', 'culoare'], 'fill-extrusion-height': ['get', 'inaltime'], 'fill-extrusion-opacity': 0.95 } });
  m.addLayer({ id: 'cort-contur', type: 'line', source: 'cladiri', filter: ['==', ['get', 'medical'], 1], paint: { 'line-color': CULORI.rosu, 'line-width': 1 } }, 'cladiri');
}

// ---------- strat dinamic: cercuri de risc pe sub-sectoare (spec 6b)

function procent3d(valoare, min, max) {
  return Math.max(0, Math.min(100, (valoare - min) / (max - min) * 100));
}

function numaraPeSubcelule() {
  const latura = Festival.cfg.ZONA / SUBCELULE;
  const coloane = Festival.cfg.W / latura;
  const numar = new Array(coloane * Festival.cfg.H / latura).fill(0);
  Festival.oameni.forEach(function (om) {
    const c = Math.floor(om.x / latura), r = Math.floor(om.y / latura);
    if (c >= 0 && c < coloane && r >= 0) numar[r * coloane + c] = (numar[r * coloane + c] || 0) + 1;
  });
  return numar;
}

function noteazaScanari() {
  const latura = Festival.cfg.ZONA / SUBCELULE, coloane = Festival.cfg.W / latura;
  Festival.drone.forEach(function (d) {
    if (d.mod === 'doc') return;
    const c0 = Math.floor((d.x - RAZA_SCANARE) / latura), c1 = Math.floor((d.x + RAZA_SCANARE) / latura);
    const r0 = Math.floor((d.y - RAZA_SCANARE) / latura), r1 = Math.floor((d.y + RAZA_SCANARE) / latura);
    for (let r = Math.max(0, r0); r <= r1; r++) for (let c = Math.max(0, c0); c <= Math.min(coloane - 1, c1); c++) ultimaScanare[r * coloane + c] = Festival.timp.min;
  });
}

// Cat de racit e un punct: 0 fara ceata, urca lin la 1 in primele MINUTE_RACIRE dupa pornirea turnului (risc.js tPornit)
function racireLa(x, y) {
  return Festival.turnuri.reduce(function (max, t) {
    if (!t.pornit || Math.hypot(t.x - x, t.y - y) > RAZA_TURN) return max;
    return Math.max(max, Math.min(1, (Festival.timp.min - t.tPornit) / MINUTE_RACIRE));
  }, 0);
}

function celulaRisc(i, puncte, coloane, latura) {
  const c = i % coloane, r = Math.floor(i / coloane);
  const zona = Festival.zone[Math.floor(r / SUBCELULE)] && Festival.zone[Math.floor(r / SUBCELULE)][Math.floor(c / SUBCELULE)];
  if (!zona) return null;
  const densitate = puncte * Festival.cfg.OAMENI_PE_PUNCT / Math.pow(latura * Festival.cfg.SCARA, 2);
  const scor = PONDERI.caldura * procent3d(zona.wbgt, WBGT_MIN, WBGT_MAX) + PONDERI.densitate * procent3d(densitate, 0, DENSITATE_MAX) +
    PONDERI.sedere * procent3d(zona.sedere, 0, SEDERE_MAX);
  if (puncte === 0 && scor < SCOR_MIN_VIZIBIL) return null;
  const scanata = Festival.timp.min - (ultimaScanare[i] === undefined ? -Infinity : ultimaScanare[i]) < MINUTE_SCANARE;
  const racire = racireLa((c + 0.5) * latura, (r + 0.5) * latura); // 0..1 sub norul unui turn pornit
  const greutate = scanata ? procent3d(scor, SCOR_ZERO_HARTA, 100) / 100 * (puncte > 0 ? 1 : GREUTATE_FARA_OAMENI) * (1 - SCADERE_VIZUALA_CEATA * racire) : 0; // culoarea urmeaza scorul; doar unde a privit o drona
  return element('Point', { greutate: greutate, scor: Math.round(scor), densitate: Math.round(densitate * 10) / 10, wbgt: Math.round(zona.wbgt * 10) / 10, scanata: scanata ? 1 : 0 },
    metriInLngLat((c + 0.5) * latura, (r + 0.5) * latura));
}

function celule() {
  const latura = Festival.cfg.ZONA / SUBCELULE, coloane = Festival.cfg.W / latura;
  noteazaScanari();
  return colectie(numaraPeSubcelule().map(function (n, i) { return celulaRisc(i, n, coloane, latura); }).filter(Boolean));
}

function adaugaStraturiRisc() {
  const m = Harta.harta;
  adaugaSursa('celule');
  // camp continuu de risc (nu buline): fiecare sub-celula e un punct cu greutatea scorului, MapLibre le topeste intr-o harta termica
  m.addLayer({ id: 'celule', type: 'heatmap', source: 'celule', paint: {
    'heatmap-weight': ['get', 'greutate'],
    'heatmap-intensity': INTENSITATE_HARTA_RISC,
    'heatmap-radius': ['interpolate', ['exponential', 2], ['zoom'], 15, 12, 16, 24, 17, 48, 18, 96, 19, 192],
    'heatmap-color': ['interpolate', ['linear'], ['heatmap-density']].concat(RAMPA_TERMICA),
    'heatmap-opacity': OPACITATE_TERMICA, 'heatmap-opacity-transition': { duration: DURATA_FADE_TERMIC } } }, 'cladiri');
}

// ---------- zone prea dense (peste DENSITATE_FARA_CEATA, risc.js): poligon rosu + eticheta cu numarul estimat de oameni

function zoneDense() {
  const Z = Festival.cfg.ZONA, lista = [];
  Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (zona, c) {
      if (zona.densitate > DENSITATE_FARA_CEATA) lista.push({ x: c * Z, y: r * Z, oameni: zona.densitate * Math.pow(Z * Festival.cfg.SCARA, 2) });
    });
  });
  return lista;
}

function textEticheta(oameni) {
  return '<span class="titlu">Estimare multime</span><strong>' + Math.round(oameni).toLocaleString('ro-RO') + '</strong><span>oameni</span>' +
    '<span class="avertizare">Densitate mare ' + ICON_AVERTIZARE + '</span>';
}

function actualizeazaZoneDense(m) {
  const dense = zoneDense(), Z = Festival.cfg.ZONA;
  m.getSource('zone-dense').setData(colectie(dense.map(function (d) { return element('Polygon', {}, dreptunghiPoligon({ x: d.x, y: d.y, w: Z, h: Z })); })));
  if (!dense.length) { if (markeri.eticheta) { markeri.eticheta.remove(); markeri.eticheta = null; } return; }
  const total = dense.reduce(function (s, d) { return s + d.oameni; }, 0);
  const cx = dense.reduce(function (s, d) { return s + d.x; }, 0) / dense.length + Z / 2;
  const cy = dense.reduce(function (s, d) { return s + d.y; }, 0) / dense.length + Z / 2;
  if (!markeri.eticheta) {
    const el = document.createElement('div');
    el.className = 'eticheta-multime';
    markeri.eticheta = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: DECALAJ_ETICHETA }).setLngLat(metriInLngLat(cx, cy)).addTo(m);
  }
  markeri.eticheta.setLngLat(metriInLngLat(cx, cy));
  markeri.eticheta.getElement().innerHTML = textEticheta(total);
}

// ---------- turn pornit: bucle de abur pe harta + o linie in jurnal cu efectul racirii (WBGT si risc inainte / dupa, risc.js BONUS_CEATA)

function textRacire(t) {
  const Z = Festival.cfg.ZONA, rand = Festival.zone[Math.floor(t.y / Z)], zona = rand && rand[Math.floor(t.x / Z)];
  if (!zona) return '';
  const scadereRisc = Math.round(PONDERI.caldura * (procent3d(zona.wbgt - BONUS_CEATA, WBGT_MIN, WBGT_MAX) - procent3d(zona.wbgt, WBGT_MIN, WBGT_MAX)));
  const grade = function (v) { return v.toFixed(1).replace('.', ','); }; // scurt, sa incapa pe un rand in jurnal
  return t.id + ': WBGT ' + grade(zona.wbgt - BONUS_CEATA) + ' → ' + grade(zona.wbgt) + ' °C, risc ' + Math.round(zona.scor + scadereRisc) + ' → ' + Math.round(zona.scor);
}

// Abur in pasul in care turnul porneste; linia din jurnal un pas mai tarziu, cand risc.js a aplicat deja racirea pe zona
function anuntaRacire(m) {
  Festival.turnuri.forEach(function (t) {
    if (!t.pornit) { delete stareRacire[t.id]; return; }
    if (!stareRacire[t.id]) { stareRacire[t.id] = 'abur'; pufAbur(m, t); return; }
    if (stareRacire[t.id] === 'abur') { stareRacire[t.id] = 'anuntat'; Festival.log(textRacire(t)); }
  });
}

// Turnul tocmai a pornit: cateva bucle de abur se ridica si dispar in ~3 s (efect doar vizual, harta-markeri.css .abur)
function pufAbur(m, t) {
  const el = document.createElement('div');
  el.className = 'abur';
  el.innerHTML = new Array(BUCLE_ABUR + 1).join('<span></span>');
  const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(metriInLngLat(t.x, t.y)).addTo(m);
  setTimeout(function () { marker.remove(); }, DURATA_ABUR_MS);
}

// ---------- oameni, turnuri pornite, trasee, umbre

function oameni() {
  return colectie(Festival.oameni.map(function (om) { return element('Point', {}, metriInLngLat(om.x, om.y)); }));
}

// Turn pornit: nor de ceata pe raza lui + turnul insusi colorat (se vede si de departe), separat de albastrul dronelor
function turnuriPornite() {
  const lista = [];
  Festival.turnuri.filter(function (t) { return t.pornit; }).forEach(function (t) {
    lista.push(element('Polygon', { tip: 'ceata' }, cercPoligon(t.x, t.y, RAZA_TURN, SEGMENTE_CERC)));
    lista.push(element('Polygon', { tip: 'turn' }, cercPoligon(t.x, t.y, RAZA_TURN_DESEN / Festival.cfg.SCARA * 1.3, 8)));
  });
  return colectie(lista);
}

function trasee() {
  const lista = [];
  Festival.medici.forEach(function (m) {
    if (m.tinta) lista.push(element('LineString', { tip: 'medic' }, [metriInLngLat(m.x, m.y), metriInLngLat(m.tinta.x, m.tinta.y)]));
  });
  Festival.drone.forEach(function (d) {
    if (d.mod === 'doc' || directieDrona3d[d.id] === undefined) return;
    const u = directieDrona3d[d.id] * Math.PI / 180;
    lista.push(element('LineString', { tip: 'drona' }, [metriInLngLat(d.x, d.y), metriInLngLat(d.x + Math.sin(u) * LUNGIME_DIRECTIE_3D, d.y - Math.cos(u) * LUNGIME_DIRECTIE_3D)]));
  });
  return colectie(lista);
}

// Campul vizual al camerei: dreptunghiul de pe sol pe care il vede fiecare drona, rotit dupa directia de zbor
function urmaCamera(d) {
  const u = (directieDrona3d[d.id] || 0) * Math.PI / 180, a = RAZA_SCANARE, b = RAZA_SCANARE * RAPORT_SENZOR;
  const colt = function (dx, dy) { return metriInLngLat(d.x + dx * Math.cos(u) - dy * Math.sin(u), d.y + dx * Math.sin(u) + dy * Math.cos(u)); };
  return [[colt(-a, -b), colt(a, -b), colt(a, b), colt(-a, b), colt(-a, -b)]];
}

function campVizual() {
  return colectie(Festival.drone.filter(function (d) { return d.mod !== 'doc'; }).map(function (d) {
    return element('Polygon', { selectata: Festival.camera.dronaId === d.id ? 1 : 0 }, urmaCamera(d));
  }));
}

function umbreDrone() {
  return colectie(Festival.drone.filter(function (d) { return d.mod !== 'doc'; }).map(function (d) { return element('Point', {}, metriInLngLat(d.x, d.y)); }));
}

function adaugaStraturiDinamice() {
  const m = Harta.harta;
  ['oameni', 'turnuri-pornite', 'trasee', 'umbre-drone', 'zone-dense', 'camp-vizual'].forEach(function (id) { adaugaSursa(id); });
  m.addLayer({ id: 'camp-vizual', type: 'fill', source: 'camp-vizual', paint: { 'fill-color': CULORI.accent,
    'fill-opacity': ['case', ['==', ['get', 'selectata'], 1], 0.2, 0.08] } }, 'cladiri');
  m.addLayer({ id: 'camp-vizual-contur', type: 'line', source: 'camp-vizual', paint: { 'line-color': CULORI.accent, 'line-width': 1.2,
    'line-opacity': 0.85, 'line-dasharray': [3, 2] } }, 'cladiri');
  m.addLayer({ id: 'zone-dense', type: 'fill', source: 'zone-dense', paint: { 'fill-color': CULORI.rosu, 'fill-opacity': OPACITATE_ZONA_DENSA } }, 'cladiri');
  m.addLayer({ id: 'zone-dense-contur', type: 'line', source: 'zone-dense', paint: { 'line-color': CULORI.rosu, 'line-width': 1.5 } }, 'cladiri');
  m.addLayer({ id: 'turnuri-pornite', type: 'fill', source: 'turnuri-pornite', filter: ['==', ['get', 'tip'], 'ceata'],
    paint: { 'fill-color': CULORI.ceata, 'fill-opacity': OPACITATE_CEATA } }, 'cladiri');
  m.addLayer({ id: 'turnuri-pornite-contur', type: 'line', source: 'turnuri-pornite', filter: ['==', ['get', 'tip'], 'ceata'],
    paint: { 'line-color': CULORI.ceata, 'line-width': 2, 'line-blur': 2 } }, 'cladiri');
  m.addLayer({ id: 'turnuri-pornite-3d', type: 'fill-extrusion', source: 'turnuri-pornite', filter: ['==', ['get', 'tip'], 'turn'],
    paint: { 'fill-extrusion-color': CULORI.ceata, 'fill-extrusion-height': INALTIMI.turn + 0.5, 'fill-extrusion-opacity': 0.95 } });
  m.addLayer({ id: 'oameni', type: 'circle', source: 'oameni', paint: {
    'circle-color': CULORI.om, 'circle-opacity': 0.55, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 15, 1.2, 19, 3] } });
  m.addLayer({ id: 'termic', type: 'heatmap', source: 'oameni', paint: {
    'heatmap-color': ['interpolate', ['linear'], ['heatmap-density']].concat(RAMPA_CAMERA_TERMICA),
    'heatmap-radius': ['interpolate', ['exponential', 2], ['zoom'], 15, 8, 17, 24, 19, 70],
    'heatmap-intensity': INTENSITATE_CAMERA_TERMICA, 'heatmap-opacity': 0, 'heatmap-opacity-transition': { duration: DURATA_FADE_TERMIC } } });
  m.addLayer({ id: 'umbre-drone', type: 'circle', source: 'umbre-drone', paint: { 'circle-color': '#000', 'circle-opacity': 0.35, 'circle-radius': 6, 'circle-blur': 0.6 } });
  m.addLayer({ id: 'trasee', type: 'line', source: 'trasee', paint: {
    'line-color': ['case', ['==', ['get', 'tip'], 'medic'], CULORI.rosu, CULORI.accent], 'line-width': 2, 'line-dasharray': [2, 2],
    'line-opacity': ['case', ['==', ['get', 'tip'], 'medic'], 0.95, 0.6] } });
}

// ---------- markeri HTML (drone, alerte, echipaje)

function creeazaMarker(clasa, continut, lngLat) {
  const el = document.createElement('div');
  el.className = 'marker ' + clasa;
  el.innerHTML = continut;
  return new maplibregl.Marker({ element: el }).setLngLat(lngLat).addTo(Harta.harta);
}

// Pastreaza cate un marker per obiect: creeaza ce e nou, muta ce exista, sterge ce a disparut
function sincronizeazaMarkeri(tabel, obiecte, creeaza, actualizeaza) {
  const vazute = {};
  obiecte.forEach(function (o) {
    vazute[o.id] = true;
    if (!tabel[o.id]) tabel[o.id] = creeaza(o);
    tabel[o.id].setLngLat(metriInLngLat(o.x, o.y));
    if (actualizeaza) actualizeaza(tabel[o.id], o);
  });
  Object.keys(tabel).forEach(function (id) { if (!vazute[id]) { tabel[id].remove(); delete tabel[id]; } });
}

function noteazaDirectie(d) {
  const p = ultimaPozitie[d.id];
  if (p && Math.hypot(d.x - p.x, d.y - p.y) > 0.05) directieDrona3d[d.id] = Math.atan2(d.x - p.x, p.y - d.y) * 180 / Math.PI;
  ultimaPozitie[d.id] = { x: d.x, y: d.y };
}

function actualizeazaMarkerDrona(marker, d) {
  noteazaDirectie(d);
  const el = marker.getElement();
  el.classList.toggle('in-doc', d.mod === 'doc');
  el.classList.toggle('far', d.mod === 'far');
  el.classList.toggle('far-albastru', d.mod === 'far' && Math.floor(Date.now() / PERIOADA_FAR) % 2 === 1);
  el.classList.toggle('selectata', Festival.camera.dronaId === d.id && Festival.camera.vedere !== 'ansamblu');
}

function creeazaDrona(d) {
  const marker = creeazaMarker('drona', ICON_DRONA + '<span class="id">' + d.id + '</span>', metriInLngLat(d.x, d.y));
  marker.getElement().addEventListener('click', function () { anuntaSelectia({ tip: 'drona', id: d.id }); });
  return marker;
}

// Repere fixe (o singura data): pictograma pe insigna + nume, ancorate jos, deasupra cladirii; sub drone si alerte
function creeazaRepere() {
  const h = Festival.harta, centru = function (z) { return { x: z.x + z.w / 2, y: z.y + z.h / 2 }; };
  const amenajare = function (id) { return AMENAJARE.find(function (z) { return z.id === id; }); };
  const repere = [
    { tip: 'scena', icon: ICON_SCENA, nume: 'Scena A', loc: centru(h.scena) },
    { tip: 'scena', icon: ICON_SCENA, nume: 'Scena B', loc: centru(amenajare('scenaB')) },
    { tip: 'scena', icon: ICON_SCENA, nume: 'Scena C', loc: centru(amenajare('scenaC')) },
    { tip: 'smurd', icon: ICON_CRUCE, nume: 'Cort SMURD', loc: centru(h.cort) },
    { tip: 'bar', icon: ICON_COCKTAIL, nume: 'Bar 1', loc: centru(h.barStanga) },
    { tip: 'bar', icon: ICON_COCKTAIL, nume: 'Bar 2', loc: centru(h.barDreapta) },
    { tip: 'toalete', icon: ICON_WC, nume: 'Toalete', loc: centru(amenajare('toaleteStanga')) },
    { tip: 'toalete', icon: ICON_WC, nume: 'Toalete', loc: centru(amenajare('toaleteDreapta')) }
  ];
  Festival.medici.forEach(function (m) { // posturile de prim ajutor ale scenelor (bazele din lume.js, in afara cortului)
    if (Math.hypot(m.baza.x - centru(h.cort).x, m.baza.y - centru(h.cort).y) > DISTANTA_IN_CORT_HARTA) repere.push({ tip: 'smurd', icon: ICON_CRUCE, nume: 'Post SMURD', loc: m.baza });
  });
  repere.forEach(function (r) {
    const el = document.createElement('div');
    el.className = 'reper reper-' + r.tip;
    const litera = r.tip === 'scena' ? '<b>' + r.nume.slice(-1) + '</b>' : ''; // A / B / C in insigna: scenele se disting si de departe
    el.innerHTML = '<span class="insigna">' + r.icon + litera + '</span><span class="nume">' + r.nume + '</span>';
    new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -OFFSET_REPER] }).setLngLat(metriInLngLat(r.loc.x, r.loc.y)).addTo(Harta.harta);
  });
}

function actualizeazaMarkeri() {
  if (!repereCreate) { repereCreate = true; creeazaRepere(); }
  sincronizeazaMarkeri(markeri.drone, Festival.drone, creeazaDrona, actualizeazaMarkerDrona);
  const alerte = Festival.alerte.filter(function (a) { return ['nou', 'verificare', 'confirmat'].indexOf(a.stare) >= 0; });
  sincronizeazaMarkeri(markeri.alerte, alerte, function (a) {
    const marker = creeazaMarker('alerta ' + (a.tip === 'cazut' ? 'rosie' : 'galbena'), a.tip === 'cazut' ? ICON_SIRENA : ICON_MULTIME, metriInLngLat(a.x, a.y));
    marker.getElement().addEventListener('click', function () { anuntaSelectia({ tip: 'alerta', id: a.id }); });
    return marker;
  });
  // echipajele SMURD live: ascunse doar cat stau in cort; cele de la posturi si cele in drum se vad cu numele lor
  const cort = Festival.harta.cort, cx = cort.x + cort.w / 2, cy = cort.y + cort.h / 2;
  let inCort = 0; // cele care stau in cort se aliniaza unul langa altul, ca S1 si S2 sa se vada amandoua
  const medici = Festival.medici.map(function (m, i) {
    const aici = !m.tinta && Math.hypot(m.x - cx, m.y - cy) < DISTANTA_IN_CORT_HARTA;
    const dx = aici ? (inCort++ + 0.5) * DISTANTA_ECHIPAJE_CORT : 0; // spre marginea cortului dinspre intrare, departe de Scena B
    return { id: 'M' + i, nume: m.id.replace('Echipaj SMURD ', 'S'), x: m.x + dx, y: m.y, tinta: m.tinta };
  });
  sincronizeazaMarkeri(markeri.medici, medici, function (m) { return creeazaMarker('echipaj', ICON_AMBULANTA + '<span class="id">' + m.nume + '</span>', [LNG0, LAT0]); });
}

// ---------- camera (citeste Festival.camera, setat de camera.js / taste / ?auto=1)

function limiteFestival() {
  return [metriInLngLat(0, Festival.cfg.H), metriInLngLat(Festival.cfg.W, 0)];
}

function vedereGenerala(durata) {
  seteazaElevatie(0);
  const cam = Harta.harta.cameraForBounds(limiteFestival(), { padding: paddingGeneral(), bearing: VEDERE_GENERALA.bearing });
  Harta.harta.flyTo({ center: cam.center, zoom: cam.zoom, pitch: VEDERE_GENERALA.pitch, bearing: VEDERE_GENERALA.bearing, duration: MISCARE_REDUSA ? 0 : durata, curve: 1.2 });
}

function zoomGeneral() {
  return Harta.harta.cameraForBounds(limiteFestival(), { padding: paddingGeneral() }).zoom;
}

function paddingGeneral() {
  return window.innerWidth <= LATIME_TELEFON ? PADDING_TELEFON : VEDERE_GENERALA.padding;
}

// Aceeasi altitudine ca modelul din modele3d.js (patrulare 30 m reali, mai jos la verificare / far)
function altitudineModel(d) {
  if (d.mod === 'doc') return 0;
  return d.altitudine ? Math.min(ALTITUDINE_MODEL_MAX, d.altitudine) : ALTITUDINE_MODEL_MAX;
}

// flyTo/easeTo din MapLibre 5.24 ignora elevation (doar jumpTo o aplica, dar opreste animatia), deci o setam direct pe transform
function seteazaElevatie(metri) {
  const t = Harta.harta.transform;
  if (typeof t.setElevation !== 'function' || Math.abs(t.elevation - metri) < 0.1) return;
  t.setElevation(metri);
  Harta.harta.triggerRepaint();
}

// Primele secunde, pana deseneaza placa video toata harta 3D: mesaj in loc de ecran gol
function arataIncarcare(container) {
  const mesaj = document.createElement('div');
  mesaj.className = 'incarcare-harta';
  mesaj.innerHTML = '<span class="cerc-incarcare"></span>Se incarca harta 3D';
  container.appendChild(mesaj);
  // 'idle' nu vine niciodata cand luminile scenei redeseneaza continuu, deci asteptam primul cadru dupa 'load'
  Harta.harta.once('load', function () { Harta.harta.once('render', function () { mesaj.classList.add('gata'); setTimeout(function () { mesaj.remove(); }, DURATA_DISPARITIE_MS); }); });
}

// Logo-ul echipei (assets/logo.webp) cu numele sub el, sus in cardul Flota din stanga (harta-ui.js)
function adaugaMarca() {
  const flota = document.getElementById('ui-flota');
  if (!flota || flota.querySelector('.marca-harta')) return;
  const marca = document.createElement('div');
  marca.className = 'marca-harta';
  marca.innerHTML = '<small class="protejat">Protected by</small><img src="assets/logo.webp" alt=""><span>Festival Guardian</span>';
  flota.classList.add('cu-semnatura'); // "by DMT" mic in coltul de jos al cardului (harta-markeri.css)
  flota.prepend(marca);
}

function urmaresteDrona(vedere, prima) {
  const d = Festival.drone.find(function (x) { return x.id === Festival.camera.dronaId; });
  if (!d) return;
  const v = VEDERI[vedere];
  // centrul camerei sta la inaltimea dronei, nu pe sol: modelul 3D ramane in mijlocul ecranului (MapLibre 5: elevation)
  seteazaElevatie(altitudineModel(d));
  const tinta = { center: metriInLngLat(d.x, d.y), zoom: zoomGeneral() + v.zoomPlus, pitch: v.pitch,
    bearing: vedere === 'drona' && directieDrona3d[d.id] !== undefined ? directieDrona3d[d.id] : Harta.harta.getBearing() };
  tintaUrmarire = tinta;
  if (prima) Harta.harta.flyTo(Object.assign({}, tinta, { duration: MISCARE_REDUSA ? 0 : DURATA_ZBOR, curve: 1.2 }));
  if (!buclaUrmarirePornita) { buclaUrmarirePornita = true; requestAnimationFrame(apropieCamera); }
}

// Urmarire lina: simularea muta drona de 10 ori pe secunda, camera se apropie de ea la fiecare cadru (60/s), fara sarituri
let tintaUrmarire = null, buclaUrmarirePornita = false;
function apropieCamera() {
  const vedere = Festival.camera.vedere;
  if (vedere !== 'urmarire' && vedere !== 'drona') { buclaUrmarirePornita = false; tintaUrmarire = null; return; }
  requestAnimationFrame(apropieCamera);
  const m = Harta.harta;
  if (!tintaUrmarire || m.isMoving()) return; // in timpul zborului initial sau cand operatorul trage de harta
  const c = m.getCenter(), t = tintaUrmarire;
  const unghi = ((t.bearing - m.getBearing() + 540) % 360) - 180;
  m.jumpTo({ center: [c.lng + (t.center[0] - c.lng) * NETEZIRE_URMARIRE, c.lat + (t.center[1] - c.lat) * NETEZIRE_URMARIRE],
    zoom: m.getZoom() + (t.zoom - m.getZoom()) * NETEZIRE_URMARIRE, pitch: m.getPitch() + (t.pitch - m.getPitch()) * NETEZIRE_URMARIRE,
    bearing: m.getBearing() + unghi * NETEZIRE_URMARIRE });
}

// Termic si "drona transparenta" se aplica doar cand se schimba (fiecare setPaintProperty redeseneaza harta)
let ultimulTermic = null, ultimaUrmarire = null;
function aplicaTermic() {
  const termic = Boolean(Festival.camera.termic);
  if (termic === ultimulTermic) return;
  ultimulTermic = termic;
  Harta.harta.setPaintProperty('termic', 'heatmap-opacity', termic ? OPACITATE_CAMERA_TERMICA : 0); // fade, nu comutare brusca
  Harta.harta.setPaintProperty('celule', 'heatmap-opacity', termic ? 0 : OPACITATE_TERMICA);
  Harta.harta.setPaintProperty('cladiri', 'fill-extrusion-opacity', termic ? 0.4 : 0.95);
}

// Cand urmaresti o drona, modelele 3D devin translucide: vezi prin ele, dar vezi ca exista
function aplicaTransparentaDrone() {
  const urmarire = Festival.camera.vedere === 'urmarire' || Festival.camera.vedere === 'drona';
  if (urmarire === ultimaUrmarire) return;
  ultimaUrmarire = urmarire;
  OPACITATI_MODELE.forEach(function (o) {
    if (Harta.harta.getLayer(o.strat)) Harta.harta.setPaintProperty(o.strat, 'fill-extrusion-opacity', urmarire ? o.urmarire : o.normal);
  });
}

function actualizeazaCamera() {
  const vedere = Festival.camera.vedere;
  const schimbata = vedere !== ultimaVedere;
  const altaDrona = Festival.camera.dronaId !== ultimaDronaUrmarita; // D2 -> D5: zbor lin (flyTo) spre noua drona
  ultimaVedere = vedere;
  ultimaDronaUrmarita = Festival.camera.dronaId;
  if (vedere === 'urmarire' || vedere === 'drona') urmaresteDrona(vedere, schimbata || altaDrona);
  else if (vedere === 'ansamblu' && schimbata) vedereGenerala(DURATA_ZBOR);
  aplicaTermic();
  aplicaTransparentaDrone();
}

// ?prezentare=1: dupa ASTEPTARE_IDLE fara alerta sau tasta, camera se roteste lent; se opreste la prima alerta
function rotatieIdle() {
  const alerta = Festival.alerte.some(function (a) { return a.stare === 'verificare' || a.stare === 'nou'; });
  if (alerta) ultimaActivitate = Date.now();
  if (!PREZENTARE_3D || MISCARE_REDUSA || Festival.camera.vedere !== 'ansamblu' || Date.now() - ultimaActivitate < ASTEPTARE_IDLE) return;
  if (!Harta.harta.isMoving()) Harta.harta.easeTo({ bearing: Harta.harta.getBearing() + ROTATIE_IDLE / PASI_PE_SECUNDA, duration: DURATA_URMARIRE * 2, easing: function (t) { return t; } });
}

// ---------- perspective: chip-uri de sticla jos-stanga + busola MapLibre (rotire cu click dreapta + tras)

function zboaraLaPerspectiva(p) {
  seteazaElevatie(0);
  ultimaActivitate = Date.now();
  Festival.camera.vedere = p.tot ? 'ansamblu' : 'liber';
  if (p.tot) { vedereGenerala(DURATA_ZBOR); return; }
  Harta.harta.flyTo({ center: metriInLngLat(p.x, p.y), zoom: zoomGeneral() + p.zoomPlus, pitch: p.pitch, bearing: p.bearing,
    duration: MISCARE_REDUSA ? 0 : DURATA_ZBOR * 1.4, curve: 1.2 });
}

// Rotire cu butoane/taste (pe touchpad nu ai click dreapta + tras); in urmarire camera nu mai suprascrie rotirea
function roteste(grade) {
  ultimaActivitate = Date.now();
  if (Festival.camera.vedere !== 'ansamblu') Festival.camera.vedere = 'liber';
  Harta.harta.easeTo({ bearing: Harta.harta.getBearing() + grade, duration: MISCARE_REDUSA ? 0 : DURATA_ZBOR / 2 });
}

function adaugaPerspective() {
  const bara = document.createElement('div');
  bara.className = 'perspective maplibregl-ctrl';
  PERSPECTIVE.forEach(function (p) {
    const b = document.createElement('button');
    b.textContent = p.nume;
    b.addEventListener('click', function () {
      bara.querySelectorAll('button').forEach(function (x) { x.classList.toggle('activ', x === b); });
      zboaraLaPerspectiva(p);
    });
    bara.appendChild(b);
  });
  [['\u27F2', -PAS_ROTIRE, 'Roteste stanga (Q)'], ['\u27F3', PAS_ROTIRE, 'Roteste dreapta (E)']].forEach(function (b) {
    const buton = document.createElement('button');
    buton.textContent = b[0];
    buton.className = 'rotire';
    buton.setAttribute('aria-label', b[2]);
    buton.title = b[2];
    buton.addEventListener('click', function () { roteste(b[1]); });
    bara.appendChild(buton);
  });
  Harta.harta.addControl({ onAdd: function () { return bara; }, onRemove: function () { bara.remove(); } }, 'bottom-left');
  Harta.harta.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-left');
}

// ---------- bucla si API

function actualizeazaHarta() {
  if (!hartaGata) return;
  const m = Harta.harta;
  if (Date.now() - ultimeleDate >= PERIOADA_DATE) {
    ultimeleDate = Date.now();
    m.getSource('celule').setData(celule());
    m.getSource('oameni').setData(oameni());
    m.getSource('turnuri-pornite').setData(turnuriPornite());
    actualizeazaZoneDense(m);
    anuntaRacire(m);
  }
  // ce se misca odata cu dronele se actualizeaza la fiecare pas, altfel pare ca sare
  m.getSource('trasee').setData(trasee());
  m.getSource('umbre-drone').setData(umbreDrone());
  m.getSource('camp-vizual').setData(campVizual());
  actualizeazaMarkeri();
  actualizeazaCamera();
  rotatieIdle();
  asculatoriPas.forEach(function (f) { f(m); });
}

function anuntaSelectia(obiect) {
  ultimaActivitate = Date.now();
  if (obiect.tip === 'drona') { Festival.camera.dronaId = obiect.id; Festival.camera.vedere = 'urmarire'; }
  asculatoriSelectie.forEach(function (f) { f(obiect); });
}

function creeazaHarta() {
  const container = document.getElementById('harta-3d');
  Harta.harta = new maplibregl.Map({
    container: container, center: metriInLngLat(Festival.cfg.W / 2, Festival.cfg.H / 2), zoom: 15.5,
    pitch: VEDERE_GENERALA.pitch, bearing: VEDERE_GENERALA.bearing, attributionControl: false, canvasContextAttributes: { antialias: false }, pixelRatio: Math.min(window.devicePixelRatio || 1, RAPORT_PIXELI_MAX),
    fadeDuration: 0, centerClampedToGround: false, // centrul camerei poate sta in aer (urmarirea unei drone)
    style: { version: 8, sources: {}, layers: [{ id: 'fundal', type: 'background', paint: { 'background-color': CULORI.sol } }] }
  });
  arataIncarcare(container);
  Harta.harta.on('load', function () {
    adaugaMarca();
    adaugaStraturiStatice();
    adaugaStraturiRisc();
    adaugaStraturiDinamice();
    adaugaPerspective();
    Harta.map = Harta.harta;
    const departe = function () { container.classList.toggle('departe', Harta.harta.getZoom() < ZOOM_MODEL_3D); };
    Harta.harta.on('zoom', departe);
    departe();
    hartaGata = true;
    vedereGenerala(0);
    actualizeazaHarta();
  });
}

// API mic pentru harta-ui.js (carduri, sidebar): nu atinge Festival direct pentru camera
window.Harta = {
  harta: null,
  metriInLngLat: metriInLngLat,
  zboaraLa: function (x, y, zoomPlus) { seteazaElevatie(0); Harta.harta.flyTo({ center: metriInLngLat(x, y), zoom: zoomGeneral() + (zoomPlus || 2), duration: DURATA_ZBOR }); },
  vedereGenerala: function () { Festival.camera.vedere = 'ansamblu'; ultimaVedere = ''; },
  urmareste: function (dronaId) { anuntaSelectia({ tip: 'drona', id: dronaId }); },
  laSelectie: function (f) { asculatoriSelectie.push(f); },
  onStep: function (f) { asculatoriPas.push(f); },   // f(map) dupa fiecare pas de simulare
  map: null,                                          // instanta maplibregl.Map, dupa load
  comutaStrat: function (id, vizibil) { Harta.harta.setLayoutProperty(id, 'visibility', vizibil ? 'visible' : 'none'); }
};

document.addEventListener('keydown', function (e) {
  ultimaActivitate = Date.now();
  if (!hartaGata || e.target.tagName === 'INPUT' || document.querySelector('.apel')) return;
  if (e.key === 'q' || e.key === 'Q') roteste(-PAS_ROTIRE);
  if (e.key === 'e' || e.key === 'E') roteste(PAS_ROTIRE);
});
// Harta 2D veche e ascunsa pe aceasta pagina: nu mai desenam caldura si oamenii pe ea (economie mare de CPU)
Festival.decor.arataCaldura = false;
Festival.decor.arataOameni = false;
const deseneazaOriginal = Festival.deseneaza;
// Pe harta.html canvasul 2D e ascuns: nu il mai desenam (era cea mai mare parte din lag). Pastram doar ce are efect:
// camera.js (regizorul automat seteaza Festival.camera.vedere, pe care o urmareste harta 3D), sunetele si panoul/semnalele din dispecerat.js.
function deseneazaFaraCanvas() {
  Festival.camera.aplica(ctxHarta);
  Festival.camera.gata(ctxHarta);
  suna();
  actualizeazaPanou();
}
Festival.deseneaza = function () {
  if (typeof deseneazaTot === 'function' && deseneazaOriginal === deseneazaTot) deseneazaFaraCanvas();
  else deseneazaOriginal();
  actualizeazaHarta();
};
creeazaHarta();
