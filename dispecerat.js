// dispecerat.js: deseneaza tot ce se vede (harta pe canvas + panoul operatorului).
// Citeste: cfg, harta, zone, oameni, medici, turnuri, docuri, drone, acoperire, timp, meteo.
// Scrie: Festival.deseneaza (apelat de bucla din lume.js), timp.viteza si timp.pauza (butoanele de viteza).
// Toate scripturile impart aceleasi nume globale: verifica lume.js si risc.js inainte de un const nou.

const CULOARE_TEREN = '#1b2229';   // fundalul hartii, mat, ca sa iasa in evidenta doar alertele
const CULOARE_GRILA = '#232b33';   // liniile zonelor de 10 x 10 m
const CULOARE_LOC = '#2a333d';     // scena, baruri, umbra, cort
const CULOARE_TEXT_HARTA = '#8b96a3';
const CULOARE_DRONA = '#3b82c4';   // accentul din stil.css
const CULOARE_PUNCT_OM = '#5c6773'; // un punct = 10 oameni, discret
const CULOARE_CEATA = '#7fb3d9';   // turn care pulverizeaza
const CULORI_ZONA = { verde: 'rgba(60,160,90,0.18)', galben: 'rgba(220,170,40,0.30)', rosu: 'rgba(210,60,50,0.40)' };
const CULOARE_MEDIC = '#e6e9ec';  // echipaj SMURD, deschis la culoare ca sa se vada in multime
const LATURA_OM = 3;               // px
const LATURA_MEDIC = 6;            // px
const RAZA_DRONA = 6;              // px
const LATURA_DOC = 10;             // px
const RAZA_TURN_PX = 5;            // px
const FONT_HARTA = '16px system-ui'; // aceeasi marime ca --text-mic din stil.css
const DECALAJ_TEXT = 8;            // px intre un obiect si eticheta lui
const VITEZE_ZI = [1, 30, 60, 120]; // butoanele de viteza: cat de repede merge ceasul zilei
const NUME_MODURI = { doc: 'In doc', decolare: 'Decoleaza', patrula: 'Patrulare', 'spre-tinta': 'Spre alerta',
  asteapta: 'Verifica', far: 'Far', intoarcere: 'Se intoarce' };
const PRAG_BATERIE_GALBEN = 50;    // % sub care bara e galbena
const NUME_LOCURI = { scena: 'Scena', barStanga: 'Bar', barDreapta: 'Bar', umbra: 'Umbra', cort: 'Cort medical' };

const ctxHarta = document.getElementById('harta').getContext('2d');

function construiestePanou() {
  document.getElementById('panou').innerHTML =
    '<h1>Festival Guardian</h1>' +
    '<div class="eticheta">Ora</div><div id="ceas" class="valoare-mare"></div>' +
    '<div class="eticheta">Temperatura</div><div id="temperatura" class="valoare-mare"></div>' +
    '<div class="eticheta">Acoperire</div><div id="acoperire" class="valoare-mare"></div>' +
    '<div class="eticheta">Viteza</div><div id="viteze" class="butoane-viteza">' +
    VITEZE_ZI.map(function (v) { return '<button data-viteza="' + v + '">x' + v + '</button>'; }).join('') +
    '<button id="pauza">Pauza</button></div>' +
    '<div class="eticheta">Drone</div>' + Festival.drone.map(randDrona).join('');
  document.getElementById('viteze').addEventListener('click', apasaButonViteza);
}

function randDrona(d) {
  return '<div class="rand-drona"><span>' + d.id + '</span><span id="mod-' + d.id + '" class="eticheta"></span>' +
    '<span id="baterie-' + d.id + '"></span></div>' +
    '<div class="bara"><div id="umplere-' + d.id + '" class="umplere"></div></div>';
}

function nivelBaterie(baterie) {
  if (baterie < PRAG_INTOARCERE) return 'rosu'; // acelasi prag ca in drona.js
  return baterie < PRAG_BATERIE_GALBEN ? 'galben' : 'verde';
}

function actualizeazaDronePanou() {
  Festival.drone.forEach(function (d) {
    document.getElementById('mod-' + d.id).textContent = NUME_MODURI[d.mod];
    document.getElementById('baterie-' + d.id).textContent = Math.round(d.baterie) + '%';
    const umplere = document.getElementById('umplere-' + d.id);
    umplere.style.width = d.baterie + '%';
    umplere.className = 'umplere ' + nivelBaterie(d.baterie);
  });
}

function apasaButonViteza(e) {
  const buton = e.target;
  if (buton.id === 'pauza') Festival.timp.pauza = !Festival.timp.pauza;
  else if (buton.dataset.viteza) Festival.timp.viteza = Number(buton.dataset.viteza);
}

function deseneazaGrila() {
  const c = Festival.cfg;
  const pasPx = c.ZONA * c.PX;
  ctxHarta.strokeStyle = CULOARE_GRILA;
  ctxHarta.lineWidth = 1;
  ctxHarta.beginPath();
  for (let x = pasPx; x < c.W * c.PX; x += pasPx) {
    ctxHarta.moveTo(x + 0.5, 0);
    ctxHarta.lineTo(x + 0.5, c.H * c.PX);
  }
  for (let y = pasPx; y < c.H * c.PX; y += pasPx) {
    ctxHarta.moveTo(0, y + 0.5);
    ctxHarta.lineTo(c.W * c.PX, y + 0.5);
  }
  ctxHarta.stroke();
}

function deseneazaLocuri() {
  const px = Festival.cfg.PX;
  ctxHarta.fillStyle = CULOARE_LOC;
  Object.keys(Festival.harta).forEach(function (cheie) {
    const z = Festival.harta[cheie];
    ctxHarta.fillRect(z.x * px, z.y * px, z.w * px, z.h * px);
  });
}

function deseneazaZone() {
  const latura = Festival.cfg.ZONA * Festival.cfg.PX;
  Festival.zone.forEach(function (rand, r) {
    rand.forEach(function (z, c) {
      ctxHarta.fillStyle = CULORI_ZONA[z.culoare];
      ctxHarta.fillRect(c * latura, r * latura, latura, latura);
    });
  });
}

function deseneazaTurnuriSiDocuri() {
  const px = Festival.cfg.PX;
  ctxHarta.strokeStyle = CULOARE_TEXT_HARTA;
  Festival.turnuri.forEach(function (t) {
    ctxHarta.beginPath();
    ctxHarta.arc(t.x * px, t.y * px, RAZA_TURN_PX, 0, 2 * Math.PI);
    ctxHarta.stroke();
    if (!t.pornit) return;
    ctxHarta.fillStyle = CULOARE_CEATA;
    ctxHarta.fill();
  });
  Festival.docuri.forEach(function (d) {
    ctxHarta.strokeRect(d.x * px - LATURA_DOC / 2, d.y * px - LATURA_DOC / 2, LATURA_DOC, LATURA_DOC);
  });
}

function deseneazaOameni() {
  const px = Festival.cfg.PX;
  ctxHarta.fillStyle = CULOARE_PUNCT_OM;
  Festival.oameni.forEach(function (o) {
    ctxHarta.fillRect(o.x * px - LATURA_OM / 2, o.y * px - LATURA_OM / 2, LATURA_OM, LATURA_OM);
  });
}

function deseneazaMedici() {
  const px = Festival.cfg.PX;
  ctxHarta.fillStyle = CULOARE_MEDIC;
  Festival.medici.forEach(function (m) {
    ctxHarta.fillRect(m.x * px - LATURA_MEDIC / 2, m.y * px - LATURA_MEDIC / 2, LATURA_MEDIC, LATURA_MEDIC);
  });
}

function deseneazaDrone() {
  const px = Festival.cfg.PX;
  ctxHarta.fillStyle = CULOARE_DRONA;
  Festival.drone.forEach(function (d) {
    ctxHarta.beginPath();
    ctxHarta.arc(d.x * px, d.y * px, RAZA_DRONA, 0, 2 * Math.PI);
    ctxHarta.fill();
  });
}

// Textele vin ultimele, peste zone si oameni, ca sa ramana lizibile pe proiector
function deseneazaEtichete() {
  const px = Festival.cfg.PX;
  ctxHarta.font = FONT_HARTA;
  ctxHarta.textBaseline = 'top';
  ctxHarta.fillStyle = CULOARE_TEXT_HARTA;
  Object.keys(NUME_LOCURI).forEach(function (cheie) {
    const z = Festival.harta[cheie];
    ctxHarta.fillText(NUME_LOCURI[cheie], z.x * px + DECALAJ_TEXT, z.y * px + DECALAJ_TEXT);
  });
  Festival.turnuri.forEach(function (t) {
    ctxHarta.fillText(t.pornit ? t.id + ' ceata' : t.id, t.x * px + DECALAJ_TEXT, t.y * px - DECALAJ_TEXT);
  });
  Festival.drone.forEach(function (d) {
    ctxHarta.fillText(d.id, d.x * px + DECALAJ_TEXT, d.y * px - DECALAJ_TEXT);
  });
}

function actualizeazaPanou() {
  document.getElementById('ceas').textContent = ceasText();
  document.getElementById('temperatura').textContent = Festival.meteo.temp.toFixed(1) + ' °C';
  document.getElementById('acoperire').textContent = Festival.acoperire + '%';
  document.querySelectorAll('#viteze [data-viteza]').forEach(function (b) {
    b.classList.toggle('activ', Number(b.dataset.viteza) === Festival.timp.viteza);
  });
  const pauza = document.getElementById('pauza');
  pauza.disabled = Boolean(document.getElementById('start')); // bucla porneste abia la Start
  pauza.textContent = Festival.timp.pauza && !pauza.disabled ? 'Continua' : 'Pauza';
  actualizeazaDronePanou();
}

function deseneazaTot() {
  const c = Festival.cfg;
  ctxHarta.fillStyle = CULOARE_TEREN;
  ctxHarta.fillRect(0, 0, c.W * c.PX, c.H * c.PX);
  Festival.camera.aplica(ctxHarta);
  deseneazaGrila();
  deseneazaLocuri();
  deseneazaZone();
  deseneazaTurnuriSiDocuri();
  deseneazaOameni();
  deseneazaMedici();
  deseneazaDrone();
  deseneazaEtichete();
  Festival.camera.gata(ctxHarta);
  actualizeazaPanou();
}

construiestePanou();
Festival.deseneaza = deseneazaTot;
deseneazaTot();
