// risc.js: calculeaza scorul de risc (0-100) pe grila 20x12 (celule 30x30 m reali) din WBGT, densitate si stationare,
// amplaseaza matematic cele 10 turnuri de ceata (greedy acoperire maxima), gestioneaza ciclurile de ceata,
// regula anti-strivire (> 3 oameni/m2 -> fara ceata, alerta Deschideti culoar) si detectia persoanelor cazute.
// Citeste: cfg, oameni, meteo, harta, turnuri, timp. Scrie: zone, acoperireCeata, turnuri[].pornit, alerte[], pasi.

const PONDERE_CALDURA = 0.5;          // 50% din scor: stres termic WBGT (AGENTS.md sect. 7)
const PONDERE_DENSITATE = 0.3;        // 30% din scor: aglomeratie oameni/m2 (AGENTS.md sect. 7)
const PONDERE_SEDERE = 0.2;           // 20% din scor: timp de stationare (AGENTS.md sect. 7)
const PROCENT_MAX = 100;              // %: capat superior pentru normalizarea 0..100
const SECUNDE_IN_MINUT = 60;          // s/min: conversie dt -> minute sim
const WBGT_PRESIUNE_BAZA = 6.105;     // hPa: baza presiune vapori (Australian BoM shade WBGT)
const WBGT_EXP_NUMARATOR = 17.27;     // adimensional: coeficient Magnus-Tetens (Australian BoM)
const WBGT_EXP_NUMITOR = 237.7;       // grade C: constanta Magnus-Tetens (Australian BoM)
const WBGT_COEF_TEMP = 0.567;         // adimensional: pondere temperatura aer (Australian BoM)
const WBGT_COEF_VAPORI = 0.393;       // grade C/hPa: pondere presiune vapori (Australian BoM)
const WBGT_TERMEN_FIX = 3.94;         // grade C: termen aditiv formula BoM (Australian BoM)
const WBGT_MIN = 20;                  // grade C WBGT: sub prag, componenta caldura = 0
const WBGT_MAX = 32;                  // grade C WBGT: peste prag, componenta caldura = 100
const DENSITATE_MAX = 4;              // oameni/m2: peste prag, componenta densitate = 100
const SEDERE_MAX = 120;               // min sim: peste prag, componenta stationare = 100
const DENSITATE_SEDERE = 1;           // oameni/m2: prag minim de la care zona acumuleaza stationare
const BONUS_SOARE = 2;                // grade C WBGT in plin soare (AGENTS.md sect. 7)
const BONUS_UMBRA = -3;               // grade C WBGT sub copertina de umbra (AGENTS.md sect. 7)
const BONUS_CEATA = -3;               // grade C WBGT cand un turn acopera celula (AGENTS.md sect. 7)
const RAZA_TURN_REAL = 30;            // m reali: raza tun de ceata (Electric Zoo, ~4.600 m2/unitate)
const RAZA_TURN = RAZA_TURN_REAL / Festival.cfg.SCARA; // m harta (30 m / scara 1:3 = 10 m)
const DENSITATE_FARA_CEATA = 3;       // oameni/m2: prag strivire (regula: niciodata ceata peste 3/m2)
const STAT_SUSPECT = 180;             // s sim (3 min): durata nemiscat pana la alerta persoana cazuta
const SCOR_SUSPECT = 40;              // puncte risc: doar in zone cel putin galbene
const INCREDERE_CAZUT = 0.8;          // 0..1: incredere initiala (drona.js o recalculeaza din distanta)
const INCREDERE_DENSITATE = 1;        // 0..1: densitate masurata direct din celula
const PRAG_CEATA = 60;                // puncte risc: prag de pornire a turnurilor din raza
const DURATA_CULOAR = 15;             // min sim: timp pana la deschiderea culoarului si dispersare
const CICLU_CEATA = 20;               // min sim: durata unui ciclu de pulverizare (~10 s real)
const PAUZA_CEATA = 20;               // min sim: pauza minima intre doua cicluri ale aceluiasi turn
const DISTANTA_MIN_TURNURI = 2 * RAZA_TURN; // m harta (60 m reali): fara suprapunere intre raze
const MARGINE_TURN = 5;               // m harta (15 m reali): distanta minima fata de margine
const PONDERE_UMBRA_TURN = 0.5;       // adimensional: la umbra nevoia de ceata este pe jumatate
const PONDERE_SOARE_TURN = 1;         // adimensional: greutate intreaga in soare
const PRAG_GALBEN = 40;               // puncte risc: limita verde -> galben (AGENTS.md sect. 7)
const PRAG_ROSU = 70;                 // puncte risc: limita galben -> rosu (AGENTS.md sect. 7)

// Aproximarea WBGT la umbra a Biroului de Meteorologie din Australia (BoM)
function wbgtDinAer(temp, umiditate) {
  const e = umiditate / PROCENT_MAX * WBGT_PRESIUNE_BAZA * Math.exp(WBGT_EXP_NUMARATOR * temp / (WBGT_EXP_NUMITOR + temp));
  return WBGT_COEF_TEMP * temp + WBGT_COEF_VAPORI * e + WBGT_TERMEN_FIX;
}

function procent(valoare, min, max) {
  return Math.max(0, Math.min(PROCENT_MAX, (valoare - min) / (max - min) * PROCENT_MAX));
}

function inDreptunghi(x, y, d) {
  return x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h;
}

function subCeata(x, y) {
  return Festival.turnuri.some(function (t) { return t.pornit && Math.hypot(t.x - x, t.y - y) <= RAZA_TURN; });
}

function numaraOameniPeZone() {
  const Z = Festival.cfg.ZONA;
  const numar = [];
  for (let r = 0; r < Festival.cfg.H / Z; r++) numar.push(new Array(Festival.cfg.W / Z).fill(0));
  Festival.oameni.forEach(function (om) {
    const r = Math.min(numar.length - 1, Math.floor(om.y / Z));
    const c = Math.min(numar[0].length - 1, Math.floor(om.x / Z));
    numar[r][c]++;
  });
  return numar;
}

function calculeazaScorZona(zona, x, y, puncte, minuteSim, wbgtAer) {
  const Z = Festival.cfg.ZONA;
  zona.densitate = puncte * Festival.cfg.OAMENI_PE_PUNCT / Math.pow(Z * Festival.cfg.SCARA, 2);
  zona.wbgt = wbgtAer + (inDreptunghi(x, y, Festival.harta.umbra) ? BONUS_UMBRA : BONUS_SOARE) + (subCeata(x, y) ? BONUS_CEATA : 0);
  zona.sedere = zona.densitate >= DENSITATE_SEDERE ? zona.sedere + minuteSim : 0;
  zona.scor = PONDERE_CALDURA * procent(zona.wbgt, WBGT_MIN, WBGT_MAX) +
    PONDERE_DENSITATE * procent(zona.densitate, 0, DENSITATE_MAX) +
    PONDERE_SEDERE * procent(zona.sedere, 0, SEDERE_MAX);
  zona.culoare = zona.scor > PRAG_ROSU ? 'rosu' : zona.scor >= PRAG_GALBEN ? 'galben' : 'verde';
}

function adaugaAlertaDensitate(x, y) {
  const exista = Festival.alerte.some(function (a) {
    return a.tip === 'densitate' && (a.stare !== 'rezolvat' || Festival.timp.min - a.tAjuns < DURATA_CULOAR);
  });
  if (exista) return;
  Festival.alerte.push({ id: 'A' + (Festival.alerte.length + 1), tip: 'densitate', x: x, y: y, incredere: INCREDERE_DENSITATE, dronaId: null, stare: 'nou', tNou: Festival.timp.min });
  Festival.log('Zona prea aglomerata: Deschideti culoar');
}

function actualizeazaCicluTurn(t) {
  const acum = Festival.timp.min;
  if (t.pornit && acum - t.tPornit >= CICLU_CEATA) {
    t.pornit = false;
    t.tOprit = acum;
    Festival.log('Turn de racire ' + t.id + ' oprit');
  }
  const odihnit = t.tOprit === undefined || acum - t.tOprit >= PAUZA_CEATA;
  if (t.deRacit && !t.pornit && odihnit) {
    t.pornit = true;
    t.tPornit = acum;
    if (!Festival.jurnalRacireDetaliat) Festival.log('Turn de racire ' + t.id + ' pornit'); // pe harta 3D, harta.js scrie linia cu WBGT si risc
  }
}

function deschideCuloare() {
  const Z = Festival.cfg.ZONA;
  Festival.alerte.forEach(function (a) {
    if (a.tip !== 'densitate' || a.stare !== 'nou' || Festival.timp.min - a.tNou < DURATA_CULOAR) return;
    a.stare = 'rezolvat';
    a.tAjuns = Festival.timp.min;
    Festival.oameni.forEach(function (om) {
      if (Math.abs(om.x - a.x) <= Z / 2 && Math.abs(om.y - a.y) <= Z / 2) om.zonaFixa = null;
    });
    Festival.log('Culoar deschis: multimea se raspandeste');
  });
}

function actualizeazaTurnuri() {
  const Z = Festival.cfg.ZONA;
  Festival.turnuri.forEach(function (t) { t.deRacit = false; });
  Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (z, c) {
      if (z.scor < PRAG_CEATA) return;
      const x = c * Z + Z / 2;
      const y = r * Z + Z / 2;
      if (z.densitate > DENSITATE_FARA_CEATA) { if (z.culoare === 'rosu') adaugaAlertaDensitate(x, y); return; }
      Festival.turnuri.forEach(function (t) { if (Math.hypot(t.x - x, t.y - y) <= RAZA_TURN) t.deRacit = true; });
    });
  });
  Festival.turnuri.forEach(actualizeazaCicluTurn);
  deschideCuloare();
}

function zonaOmului(om) {
  const Z = Festival.cfg.ZONA;
  const rand = Festival.zone[Math.min(Festival.zone.length - 1, Math.floor(om.y / Z))];
  return rand[Math.min(rand.length - 1, Math.floor(om.x / Z))];
}

function cautaPersoaneCazute() {
  Festival.oameni.forEach(function (om) {
    if (!om.culcat || om.alertat || om.stat < STAT_SUSPECT || zonaOmului(om).scor < SCOR_SUSPECT) return;
    om.alertat = true;
    Festival.alerte.push({ id: 'A' + (Festival.alerte.length + 1), tip: 'cazut', omId: om.id, x: om.x, y: om.y, incredere: INCREDERE_CAZUT, dronaId: null, stare: 'nou', tNou: Festival.timp.min });
    Festival.log('Posibila persoana cazuta');
  });
}

function pasRisc(dt) {
  const Z = Festival.cfg.ZONA;
  const numar = numaraOameniPeZone();
  const minuteSim = dt * Festival.timp.viteza / SECUNDE_IN_MINUT;
  const wbgtAer = wbgtDinAer(Festival.meteo.temp, Festival.meteo.umiditate);
  numar.forEach(function (rand, r) {
    if (!Festival.zone[r]) Festival.zone[r] = [];
    rand.forEach(function (puncte, c) {
      if (!Festival.zone[r][c]) Festival.zone[r][c] = { wbgt: 0, densitate: 0, sedere: 0, scor: 0, culoare: 'verde' };
      calculeazaScorZona(Festival.zone[r][c], c * Z + Z / 2, r * Z + Z / 2, puncte, minuteSim, wbgtAer);
    });
  });
  actualizeazaTurnuri();
  cautaPersoaneCazute();
}

// Greutatea celulelor pentru plasarea turnurilor: 0 in strivire (>3/m2), 0.5 la umbra, 1 in soare
function ponderiCelule() {
  const Z = Festival.cfg.ZONA;
  const arie = Math.pow(Z * Festival.cfg.SCARA, 2);
  const celule = [];
  numaraOameniPeZone().forEach(function (rand, r) {
    rand.forEach(function (puncte, c) {
      const x = c * Z + Z / 2;
      const y = r * Z + Z / 2;
      const strivire = puncte * Festival.cfg.OAMENI_PE_PUNCT / arie > DENSITATE_FARA_CEATA;
      const factor = inDreptunghi(x, y, Festival.harta.umbra) ? PONDERE_UMBRA_TURN : PONDERE_SOARE_TURN;
      celule.push({ x: x, y: y, g: strivire ? 0 : puncte * factor });
    });
  });
  return celule;
}

function locLiber(p) {
  const h = Festival.harta;
  const ocupat = [h.scena, h.barStanga, h.barDreapta, h.cort].some(function (z) { return inDreptunghi(p.x, p.y, z); });
  return !ocupat && p.x >= MARGINE_TURN && p.y >= MARGINE_TURN && p.x <= Festival.cfg.W - MARGINE_TURN && p.y <= Festival.cfg.H - MARGINE_TURN;
}

function castigAcoperire(loc, celule) {
  return celule.reduce(function (s, c) { return s + (!c.acoperit && Math.hypot(c.x - loc.x, c.y - loc.y) <= RAZA_TURN ? c.g : 0); }, 0);
}

// Greedy max-coverage: pe rand, locul liber care acopera cei mai multi oameni inca neacoperiti
function amplaseazaTurnuri() {
  const celule = ponderiCelule();
  const alese = [];
  Festival.turnuri.forEach(function (t) {
    const locuri = celule.filter(function (c) {
      return locLiber(c) && alese.every(function (a) { return Math.hypot(a.x - c.x, a.y - c.y) >= DISTANTA_MIN_TURNURI; });
    });
    const cel = locuri.reduce(function (best, c) { return castigAcoperire(c, celule) > castigAcoperire(best, celule) ? c : best; }, locuri[0]);
    if (!cel) return;
    t.x = cel.x;
    t.y = cel.y;
    alese.push(cel);
    celule.forEach(function (c) { if (Math.hypot(c.x - cel.x, c.y - cel.y) <= RAZA_TURN) c.acoperit = true; });
  });
}

function calculeazaAcoperireCeata() {
  const acoperiti = Festival.oameni.filter(function (om) {
    return Festival.turnuri.some(function (t) { return Math.hypot(t.x - om.x, t.y - om.y) <= RAZA_TURN; });
  }).length;
  Festival.acoperireCeata = Math.round(acoperiti / Festival.oameni.length * PROCENT_MAX);
}

amplaseazaTurnuri();
pasRisc(0);
Festival.pasi.push(pasRisc);
Festival.pasi.push(calculeazaAcoperireCeata);
calculeazaAcoperireCeata();
