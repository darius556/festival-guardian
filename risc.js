// risc.js: scorul de risc pe fiecare zona 10 x 10 m (grila 20 x 12).
// Citeste: oameni, meteo, harta, turnuri, timp. Scrie: Festival.zone[rand][coloana] = { wbgt, densitate, sedere, scor, culoare }.
// Turnuri: zona rosie in raza si densitate <= 3/m2 -> ceata; mai dens -> alerta de densitate.
// Scor = 50% caldura + 30% densitate + 20% timp petrecut (AGENTS.md sectiunea 7).

const PONDERE_CALDURA = 0.5;
const PONDERE_DENSITATE = 0.3;
const PONDERE_SEDERE = 0.2;
const WBGT_MIN = 20;             // sub asta caldura = 0
const WBGT_MAX = 32;             // peste asta caldura = 100
const DENSITATE_MAX = 4;         // oameni/m2 pentru densitate = 100
const SEDERE_MAX = 120;          // minute sim pentru sedere = 100
const DENSITATE_SEDERE = 1;      // oameni/m2 de la care zona "sta pe loc"
const BONUS_SOARE = 2;           // grade WBGT in plin soare
const BONUS_UMBRA = -3;          // grade WBGT la umbra
const BONUS_CEATA = -3;          // grade WBGT cand turnul e pornit
const RAZA_TURN = 30;            // m, cat bate tunul de ceata
const DENSITATE_FARA_CEATA = 3;  // oameni/m2: peste asta nu pulverizam (strivire)
const STAT_SUSPECT = 180;        // secunde sim nemiscat (3 min) pana la suspect
const SCOR_SUSPECT = 40;         // doar in zone cel putin galbene
const INCREDERE_CAZUT = 0.8;     // cat de sigur e AI-ul (doar semnaleaza, omul decide)
const PRAG_CEATA = 60;           // scor de la care turnurile din raza pornesc (mai multe turnuri cand se incinge)
const DURATA_CULOAR = 15;        // minute sim pana cand culoarul e deschis si multimea se raspandeste
const CICLU_CEATA = 20;          // minute sim cat pulverizeaza un turn odata pornit (~10 s real)
const PAUZA_CEATA = 20;          // minute sim de pauza inainte sa poata reporni
const PRAG_GALBEN = 40;
const PRAG_ROSU = 70;

function wbgtDinAer(temp, umiditate) {
  const e = umiditate / 100 * 6.105 * Math.exp(17.27 * temp / (237.7 + temp));
  return 0.567 * temp + 0.393 * e + 3.94;
}

function procent(valoare, min, max) {
  return Math.max(0, Math.min(100, (valoare - min) / (max - min) * 100));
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
  zona.densitate = puncte * Festival.cfg.OAMENI_PE_PUNCT / Math.pow(Z * Festival.cfg.SCARA, 2); // oameni/m2 reali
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
  Festival.alerte.push({ id: 'A' + (Festival.alerte.length + 1), tip: 'densitate', x: x, y: y, incredere: 1, dronaId: null, stare: 'nou', tNou: Festival.timp.min });
  Festival.log('Zona prea aglomerata: Deschideti culoar');
}

// Turnul merge un ciclu, apoi se opreste si asteapta; reporneste doar daca zona e tot rosie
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
    Festival.log('Turn de racire ' + t.id + ' pornit');
  }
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
  Festival.turnuri.forEach(function (t) {
    actualizeazaCicluTurn(t);
  });
  deschideCulare();
}

// Dupa DURATA_CULOAR culoarul e deschis: alerta se rezolva, oamenii din patratul acela pleaca liber
function deschideCulare() {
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

function zonaOmului(om) {
  const Z = Festival.cfg.ZONA;
  const rand = Festival.zone[Math.min(Festival.zone.length - 1, Math.floor(om.y / Z))];
  return rand[Math.min(rand.length - 1, Math.floor(om.x / Z))];
}

// Persoana culcata, nemiscata >= 3 min, in zona cu scor >= 40 -> alerta 'cazut' (drona.js o preia)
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
  const minuteSim = dt * Festival.timp.viteza / 60;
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

pasRisc(0);
Festival.pasi.push(pasRisc);
