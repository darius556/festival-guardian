// lume.js: creeaza obiectul global window.Festival, harta festivalului, cei 100.000 de participanti,
// generatorul aleator cu seed (mulberry32), ceasul zilei, scenariul demo, echipajele SMURD si bucla unica (10 pasi/s).
// Scrie pe Festival: cfg, pasi, rand, timp, meteo, harta, oameni, zone, drone, alerte, medici, turnuri, docuri, jurnal, log, deseneaza, audio.

const PASI_PE_SECUNDA = 10;          // pasi/s reali (bucla unica, AGENTS.md sect. 3)
const MS_PE_SECUNDA = 1000;          // ms/s (interval setInterval)
const MINUTE_IN_ORA = 60;            // min/ora (formatare ceas HH:MM)
const SECUNDE_PAS_MIN = 60;          // s/min (conversie pas dt -> minute sim)
const VITEZA_MISCARE = 3;            // x timp real: viteza oameni, drone si medici (AGENTS.md sect. 3)
const VITEZA_ZI_START = 120;         // x timp real: 2 min sim/s reala, 12:00-15:00 in 90 s (AGENTS.md sect. 3)
const MINUT_START = 720;             // min de la 00:00 (12:00, AGENTS.md sect. 6)
const MINUT_FINAL = 900;             // min de la 00:00 (15:00, AGENTS.md sect. 3)
const LATIME_HARTA = 200;            // m harta (600 m reali la scara 1:3; 1000 px la 5 px/m)
const INALTIME_HARTA = 120;          // m harta (360 m reali la scara 1:3; 600 px la 5 px/m)
const PX_PE_METRU = 5;               // px/m pe canvas 1000x600 (AGENTS.md sect. 3)
const LATURA_ZONA = 10;              // m harta (celula 30x30 m reali; grila 20x12)
const SCARA_HARTA = 3;               // m reali / m harta (perimetru 21,6 ha)
const SEED_SIMULARE = 42;            // seed fix mulberry32 pentru demo identic (AGENTS.md sect. 3)
const OAMENI_TOTAL = 100000;         // participanti (scara festival mare de vara)
const NR_PUNCTE = 1500;              // puncte pe harta (~66,7 oameni/punct = 100.000 oameni)
const NR_PUNCTE_GROAPA = 75;         // puncte blocate initial in fata scenei
const NR_TURNURI = 10;               // turnuri de ceata la sol (pozitionate de risc.js)
const VITEZA_OM = 0.6;               // m/s: mers lejer in multime
const SANSA_SCHIMBA_DIRECTIA = 0.02; // probabilitate/pas ca un punct sa isi schimbe directia
const TEMP_START = 28;               // grade C la 12:00 (AGENTS.md sect. 6)
const TEMP_FINAL = 36;               // grade C la 15:00 (AGENTS.md sect. 6)
const UMIDITATE_START = 45;          // % RH constanta pe durata dupa-amiezii (AGENTS.md sect. 6)
const BAZE_ECHIPAJE = [                // echipajele SMURD si unde stau (m harta): 2 in cortul medical, cate unul la posturile de prim ajutor ale scenelor
  null, null,                           // null = centrul cortului medical
  { x: 136, y: 16 },                    // post prim ajutor Scena A (acelasi loc ca in datele SMURD criptate)
  { x: 118, y: 80 }                     // post prim ajutor Scena B
];
const VITEZA_MEDIC = 4;              // m/s harta (calibrat la x120: ~7 min sim cort -> Bar 2)
const DISTANTA_AJUNS = 2;            // m harta (6 m reali): raza de sosire la pacient
const SCENA = { x: 70, y: 0, w: 60, h: 12 };            // m harta
const GROAPA = { x: 80, y: 12, w: 40, h: 10 };          // m harta: fata scenei
const BAR_STANGA = { x: 10, y: 50, w: 10, h: 20 };      // m harta: Bar 1
const BAR_DREAPTA = { x: 180, y: 50, w: 10, h: 20 };    // m harta: Bar 2
const UMBRA = { x: 30, y: 95, w: 30, h: 15 };           // m harta: copertina cu umbra
const CORT_MEDICAL = { x: 170, y: 100, w: 20, h: 12 };  // m harta: baza SMURD
const DOCURI = [                                         // m harta: primele 3 docuri (drona.js adauga K4..K8)
  { id: 'K1', x: 92, y: 100 },
  { id: 'K2', x: 100, y: 100 },
  { id: 'K3', x: 108, y: 100 }
];
const LOC_FALS = { x: 40, y: 40 };                       // m harta: doarme pe patura in soare (12:30, Sector 2)
const LOC_UMBRA = { x: 45, y: 102 };                     // m harta: odihna la umbra (nu trebuie sa alerteze)
const LOC_CAZUT = { x: 172, y: 62 };                     // m harta: persoana cazuta langa Bar 2 (14:00, Sector 6)
const ZONA_BAR_STANGA = { x: 21, y: 61, w: 8, h: 8 };    // m harta: aglomerare <= 3 oameni/m2 (13:00)
const ZONA_GROAPA_STRANSA = { x: 91, y: 11, w: 8, h: 8 }; // m harta: strivire > 3 oameni/m2 (13:30)
const NR_LA_BAR = 28;                // puncte (~2 oameni/m2, sub pragul de strivire)
const NR_GROAPA_STRANSA = 88;        // puncte (~6,5 oameni/m2, strivire: fara ceata)
const MINUT_FALS = 750;              // min (12:30, scenariu AGENTS.md 8b)
const MINUT_BAR = 780;               // min (13:00, aglomerare Bar 1)
const MINUT_GROAPA = 810;            // min (13:30, strivire fata scenei)
const MINUT_RIDICA_UMBRA = 825;      // min (13:45, persoana de la umbra se ridica)
const MINUT_CAZUT = 840;             // min (14:00, persoana cazuta Bar 2)
const ID_OM_FALS = 100;              // id punct pentru alarma falsa
const ID_OM_UMBRA = 101;             // id punct pentru odihna la umbra
const ID_OM_CAZUT = 102;             // id punct pentru persoana cazuta reala
const ID_START_BAR = 110;            // primul id mutat la Bar 1 la 13:00
const ID_START_GROAPA = 0;           // primul id strans in fata scenei la 13:30
const ZONE_PUBLIC = [                 // unde sta lumea, ca la un festival real (m harta; cota = parte din multime). Restul se plimba peste tot
  { x: 62, y: 12, w: 76, h: 40, cota: 0.40 },   // in fata scenei principale
  { x: 8, y: 16, w: 38, h: 24, cota: 0.12 },    // in fata scenei C
  { x: 120, y: 66, w: 30, h: 30, cota: 0.12 },  // in fata scenei B
  { x: 4, y: 44, w: 30, h: 32, cota: 0.06 },    // la Bar 1
  { x: 166, y: 44, w: 30, h: 30, cota: 0.06 },  // la Bar 2
  { x: 112, y: 94, w: 50, h: 12, cota: 0.06 },  // la food court
  { x: 20, y: 30, w: 40, h: 30, cota: 0.06 }    // pe iarba din stanga
];
const MAX_PUNCTE_PE_ZONA = 32;       // ~2.400 oameni / 900 m2 = 2,4 oameni/m2: plin, dar sub pragul de strivire (3/m2) pana la scenariu
const INCERCARI_LOC = 20;            // incercari de a gasi o zona sub MAX_PUNCTE_PE_ZONA
const MULBERRY_PAS = 0x6D2B79F5;     // constanta PRNG mulberry32 (Tommy Ettinger)
const MULBERRY_DIVIZOR = 4294967296; // 2^32 pentru normalizare [0, 1)

window.Festival = {
  cfg: {
    W: LATIME_HARTA, H: INALTIME_HARTA, PX: PX_PE_METRU, ZONA: LATURA_ZONA,
    SEED: SEED_SIMULARE, OAMENI_PE_PUNCT: OAMENI_TOTAL / NR_PUNCTE,
    SCARA: SCARA_HARTA, VITEZA_MISCARE: VITEZA_MISCARE
  },
  pasi: [],
  timp: { min: MINUT_START, viteza: VITEZA_ZI_START, pauza: true },
  meteo: { temp: TEMP_START, umiditate: UMIDITATE_START },
  harta: { scena: SCENA, groapa: GROAPA, barStanga: BAR_STANGA, barDreapta: BAR_DREAPTA, umbra: UMBRA, cort: CORT_MEDICAL },
  oameni: [], zone: [], drone: [], alerte: [], medici: [],
  turnuri: Array.from({ length: NR_TURNURI }, function (_, i) { return { id: 'T' + (i + 1), x: 0, y: 0, pornit: false }; }),
  docuri: DOCURI.map(function (d) { return { id: d.id, x: d.x, y: d.y, dronaId: null }; }),
  jurnal: [],
  log: function (mesaj) { Festival.jurnal.push(ceasText() + ' ' + mesaj); },
  deseneaza: function () {}
};

// Generator determinist mulberry32: aceeasi demonstratie la fiecare rulare cu acelasi seed
let stareRand = Festival.cfg.SEED;
Festival.rand = function () {
  stareRand = (stareRand + MULBERRY_PAS) | 0;
  let t = Math.imul(stareRand ^ (stareRand >>> 15), 1 | stareRand);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / MULBERRY_DIVIZOR;
};

function ceasText() {
  const m = Math.floor(Festival.timp.min);
  return String(Math.floor(m / MINUTE_IN_ORA)).padStart(2, '0') + ':' + String(m % MINUTE_IN_ORA).padStart(2, '0');
}

function punctInZona(z) {
  return { x: z.x + Festival.rand() * z.w, y: z.y + Festival.rand() * z.h };
}

// Alege zona publica dupa cota (restul = plimbareti, zona null)
function alegeZonaPublica() {
  let u = Festival.rand();
  for (const z of ZONE_PUBLIC) { if (u < z.cota) return z; u -= z.cota; }
  return null;
}

// Un loc in zona aleasa, dar nu intr-o celula de 30 m deja plina (multime densa fara strivire)
function locInMultime(zona, ocupare) {
  const toata = { x: 0, y: Festival.harta.scena.h, w: Festival.cfg.W, h: Festival.cfg.H - Festival.harta.scena.h };
  let p;
  for (let k = 0; k < INCERCARI_LOC; k++) {
    p = punctInZona(zona || toata);
    if ((ocupare[celulaDe(p)] || 0) < MAX_PUNCTE_PE_ZONA) break;
  }
  ocupare[celulaDe(p)] = (ocupare[celulaDe(p)] || 0) + 1;
  return p;
}

function celulaDe(p) {
  return Math.floor(p.y / LATURA_ZONA) * (LATIME_HARTA / LATURA_ZONA) + Math.floor(p.x / LATURA_ZONA);
}

function creeazaOameni() {
  const ocupare = {};
  for (let i = 0; i < NR_PUNCTE; i++) {
    const zona = i < NR_PUNCTE_GROAPA ? Festival.harta.groapa : alegeZonaPublica();
    const p = locInMultime(zona, ocupare);
    Festival.oameni.push({ id: i, x: p.x, y: p.y, vx: 0, vy: 0, culcat: false, stat: 0, tip: 'normal', zonaFixa: zona });
  }
}

function mutaOm(om, dt) {
  if (om.culcat) { om.stat += dt * Festival.timp.viteza; return; }
  if (Festival.rand() < SANSA_SCHIMBA_DIRECTIA) {
    const unghi = Festival.rand() * 2 * Math.PI;
    om.vx = Math.cos(unghi) * VITEZA_OM;
    om.vy = Math.sin(unghi) * VITEZA_OM;
  }
  const lim = om.zonaFixa || { x: 0, y: Festival.harta.scena.h, w: Festival.cfg.W, h: Festival.cfg.H - Festival.harta.scena.h };
  om.x = Math.min(lim.x + lim.w, Math.max(lim.x, om.x + om.vx * dt * VITEZA_MISCARE));
  om.y = Math.min(lim.y + lim.h, Math.max(lim.y, om.y + om.vy * dt * VITEZA_MISCARE));
}

function culcaOm(id, tip, loc) {
  const om = Festival.oameni[id];
  om.x = loc.x;
  om.y = loc.y;
  om.vx = 0;
  om.vy = 0;
  om.culcat = true;
  om.stat = 0;
  om.tip = tip;
}

function stransInZona(deLa, cati, zona) {
  Festival.oameni.slice(deLa, deLa + cati).forEach(function (om) {
    const p = punctInZona(zona);
    om.x = p.x;
    om.y = p.y;
    om.zonaFixa = zona;
  });
}

const SCENARIU = [
  { min: MINUT_FALS, fa: function () { culcaOm(ID_OM_FALS, 'fals', LOC_FALS); culcaOm(ID_OM_UMBRA, 'umbra', LOC_UMBRA); } },
  { min: MINUT_BAR, fa: function () { stransInZona(ID_START_BAR, NR_LA_BAR, ZONA_BAR_STANGA); } },
  { min: MINUT_GROAPA, fa: function () { stransInZona(ID_START_GROAPA, NR_GROAPA_STRANSA, ZONA_GROAPA_STRANSA); } },
  { min: MINUT_RIDICA_UMBRA, fa: function () { Festival.oameni[ID_OM_UMBRA].culcat = false; } },
  { min: MINUT_CAZUT, fa: function () { culcaOm(ID_OM_CAZUT, 'cazut', LOC_CAZUT); } }
];

function ruleazaScenariu() {
  SCENARIU.forEach(function (moment) {
    if (!moment.facut && Festival.timp.min >= moment.min) {
      moment.fa();
      moment.facut = true;
    }
  });
}

function creeazaMedici() {
  const c = Festival.harta.cort;
  BAZE_ECHIPAJE.forEach(function (b, i) {
    const baza = b || { x: c.x + c.w / 2, y: c.y + c.h / 2 };
    Festival.medici.push({ id: 'Echipaj SMURD ' + (i + 1), x: baza.x, y: baza.y, baza: baza, tinta: null, intoarcere: false });
  });
}

function minuteDeLa(t) {
  return Math.round(Festival.timp.min - t);
}

function trimiteMedici() {
  Festival.alerte.forEach(function (a) {
    if (a.stare !== 'confirmat' || Festival.medici.some(function (m) { return m.tinta === a; })) return;
    const liberi = Festival.medici.filter(function (m) { return !m.tinta; });
    if (!liberi.length) return;
    liberi.sort(function (m1, m2) { return Math.hypot(m1.x - a.x, m1.y - a.y) - Math.hypot(m2.x - a.x, m2.y - a.y); });
    liberi[0].tinta = a;
    liberi[0].intoarcere = false;
    Festival.log(liberi[0].id + ' pleaca spre pacient');
  });
}

// Un pas spre punct; intoarce true cand echipajul a ajuns
function pasMedic(m, punct, dt) {
  const dx = punct.x - m.x;
  const dy = punct.y - m.y;
  const d = Math.hypot(dx, dy);
  // Scalat cu viteza ceasului zilei ca durata sa ramana ~7 min sim la orice viteza (x1..x120)
  const pas = Math.min(d, VITEZA_MEDIC * dt * VITEZA_MISCARE * Festival.timp.viteza / VITEZA_ZI_START);
  if (d > 0) { m.x += dx / d * pas; m.y += dy / d * pas; }
  return d - pas <= DISTANTA_AJUNS;
}

function mutaMedic(m, dt) {
  if (!m.tinta) {
    if (m.intoarcere && pasMedic(m, m.baza, dt)) m.intoarcere = false; // dupa predarea pacientului, inapoi la post
    return;
  }
  if (!pasMedic(m, m.tinta, dt)) return;
  const a = m.tinta;
  a.stare = 'rezolvat';
  a.tAjuns = Festival.timp.min;
  const tGasit = a.tGasit || a.tNou;
  Festival.log('Rezolvat: gasit in ' + Math.round(tGasit - a.tNou) + ' min, medici in ' + minuteDeLa(a.tConfirmat || tGasit) + ' min');
  m.tinta = null;
  m.intoarcere = true;
}

function pasLume(dt) {
  const progres = (Festival.timp.min - MINUT_START) / (MINUT_FINAL - MINUT_START);
  Festival.meteo.temp = TEMP_START + (TEMP_FINAL - TEMP_START) * progres;
  ruleazaScenariu();
  Festival.oameni.forEach(function (om) { mutaOm(om, dt); });
  trimiteMedici();
  Festival.medici.forEach(function (m) { mutaMedic(m, dt); });
}

function pas() {
  const t = Festival.timp;
  if (!t.pauza && t.min < MINUT_FINAL) {
    const dt = 1 / PASI_PE_SECUNDA;
    t.min = Math.min(MINUT_FINAL, t.min + dt * t.viteza / SECUNDE_PAS_MIN);
    Festival.pasi.forEach(function (f) { f(dt); });
  }
  Festival.deseneaza();
}

// Deblocheaza AudioContext (necesar in Safari) si porneste bucla unica
function porneste() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (AudioCtx) Festival.audio = new AudioCtx();
  document.getElementById('start').remove();
  Festival.timp.pauza = false;
  Festival.log('Simulare pornita');
  setInterval(pas, MS_PE_SECUNDA / PASI_PE_SECUNDA);
}

Festival.zonePublice = ZONE_PUBLIC; // drona.js: unde sta multimea (scene, baruri); patrula se concentreaza aici
creeazaOameni();
creeazaMedici();
Festival.pasi.push(pasLume);
document.getElementById('start').addEventListener('click', porneste);
Festival.deseneaza();
