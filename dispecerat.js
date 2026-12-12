// dispecerat.js: deseneaza tot ce se vede (harta pe canvas + panoul operatorului).
// Citeste: cfg, harta, zone, oameni, medici, turnuri, docuri, drone, alerte, acoperire, timp, meteo, jurnal.
// Scrie: Festival.deseneaza (apelat de bucla din lume.js), timp.viteza si timp.pauza (butoanele de viteza),
// alerte[].stare ('confirmat' / 'fals') din butoanele operatorului.
// Foloseste din alte fisiere: ceasText() (lume.js), PRAG_INTOARCERE (drona.js), Festival.camera (camera.js),
// Festival.decor (decor.js); de aceea dispecerat.js se incarca ultimul.
// Toate scripturile impart aceleasi nume globale: verifica celelalte fisiere inainte de un const nou.

const CULOARE_TEREN = '#0b0f14';   // in afara hartii (vederea drona o roteste) si in livestream: noaptea din decor.js
const CULOARE_TEXT_HARTA = '#8b96a3';
const CULOARE_DRONA = '#3b82c4';   // accentul din stil.css
const CULOARE_PUNCT_OM = '#e8ecf0'; // un punct = 10 oameni
const CULOARE_MEDIC = '#e6e9ec';  // echipaj SMURD, deschis la culoare ca sa se vada in multime
const LATURA_OM = 2.5;             // px
const LATURA_MEDIC = 6;            // px
const RAZA_DRONA = 10;             // px
const CULOARE_CONTUR_DRONA = '#ffffff';
const GROSIME_CONTUR_DRONA = 2;    // px
const RAZA_CAMERA_M = 10;          // m: cercul punctat = ce vede camera (banda de 20 m din drona.js)
const CULOARE_CAMERA = 'rgba(255,255,255,0.35)';
const LINIE_PUNCTATA = [6, 6];     // px linie, px pauza
const CULOARE_FUNDAL_ETICHETA = 'rgba(11,15,20,0.8)'; // fundal inchis sub numele dronelor
const CULORI_FAR = ['#d4483f', '#3b82c4']; // rosu / albastru, ca la girofar
const RAZA_FAR = 24;               // px, lumina farului in jurul dronei
const PERIOADA_FAR_MS = 250;       // schimba culoarea de 4 ori pe secunda
const PERIOADA_BEEP_MS = 1000;     // un beep pe secunda cat timp drona e far
const FRECVENTA_BEEP = 880;        // Hz
const DURATA_BEEP = 0.15;          // s
const VOLUM_BEEP = 0.1;            // 0..1
const LATURA_DOC = 10;             // px
const FONT_HARTA = '16px system-ui'; // aceeasi marime ca --text-mic din stil.css
const DECALAJ_TEXT = 8;            // px intre un obiect si eticheta lui
const VITEZE_ZI = [1, 30, 60, 120]; // butoanele de viteza: cat de repede merge ceasul zilei
const NUME_MODURI = { doc: 'In doc', decolare: 'Decoleaza', patrula: 'Patrulare', 'spre-tinta': 'Spre alerta',
  asteapta: 'Verifica', far: 'Far', intoarcere: 'Se intoarce' };
const PRAG_BATERIE_GALBEN = 50;    // % sub care bara e galbena
const CULOARE_ALERTA = '#d9a33f';  // cerc in jurul unei alerte in asteptare (galben de stare)
const CULOARE_CONFIRMAT = '#d4483f'; // cerc dupa Confirma (rosu de stare)
const RAZA_ALERTA = 14;            // px
const ZOOM_LIVESTREAM = 3;         // cat de aproape arata imaginea de la drona
const LINII_JURNAL = 6;            // cate mesaje recente arata panoul
const STARI_ACTIVE = ['nou', 'verificare', 'confirmat'];
const NUME_LOCURI = { scena: 'Scena', barStanga: 'Bar', barDreapta: 'Bar', umbra: 'Umbra', cort: 'Cort medical' };

const ctxHarta = document.getElementById('harta').getContext('2d');
let ultimulBeep = 0;               // ms, ora ultimului beep al farului
let ctxDesen = ctxHarta;           // unde deseneaza functiile hartii: harta mare sau livestream-ul din card
const carduri = {};                // id alerta -> cardul ei din panou
let liniiJurnalAfisate = 0;        // rescriem jurnalul doar cand apare un mesaj nou

function construiestePanou() {
  document.getElementById('panou').innerHTML =
    '<h1>Festival Guardian</h1>' +
    '<div id="carduri"></div>' +
    '<div class="eticheta">Ora</div><div id="ceas" class="valoare-mare"></div>' +
    '<div class="eticheta">Temperatura</div><div id="temperatura" class="valoare-mare"></div>' +
    '<div class="eticheta">Acoperire</div><div id="acoperire" class="valoare-mare"></div>' +
    '<div class="eticheta">Viteza</div><div id="viteze" class="butoane-viteza">' +
    VITEZE_ZI.map(function (v) { return '<button data-viteza="' + v + '">x' + v + '</button>'; }).join('') +
    '<button id="pauza">Pauza</button></div>' +
    '<div class="eticheta">Drone</div>' + Festival.drone.map(randDrona).join('') +
    '<div class="eticheta">Jurnal</div><div id="jurnal"></div>';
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
  actualizeazaPanou(); // inainte de Start bucla nu ruleaza, deci actualizam aici
}

// Turnurile si ceata le deseneaza decor.js; aici doar docurile
function deseneazaDocuri() {
  const px = Festival.cfg.PX;
  ctxDesen.strokeStyle = CULOARE_TEXT_HARTA;
  Festival.docuri.forEach(function (d) {
    ctxDesen.strokeRect(d.x * px - LATURA_DOC / 2, d.y * px - LATURA_DOC / 2, LATURA_DOC, LATURA_DOC);
  });
}

function deseneazaOameni() {
  const px = Festival.cfg.PX;
  ctxDesen.fillStyle = CULOARE_PUNCT_OM;
  Festival.oameni.forEach(function (o) {
    const lat = o.culcat ? 2 * LATURA_OM : LATURA_OM; // culcat = pata alungita, vazuta de sus
    ctxDesen.fillRect(o.x * px - lat / 2, o.y * px - LATURA_OM / 2, lat, LATURA_OM);
  });
}

function deseneazaMedici() {
  const px = Festival.cfg.PX;
  ctxDesen.fillStyle = CULOARE_MEDIC;
  Festival.medici.forEach(function (m) {
    ctxDesen.fillRect(m.x * px - LATURA_MEDIC / 2, m.y * px - LATURA_MEDIC / 2, LATURA_MEDIC, LATURA_MEDIC);
  });
}

function cerc(x, y, raza) {
  ctxDesen.beginPath();
  ctxDesen.arc(x, y, raza, 0, 2 * Math.PI);
}

// Far: lumina care alterneaza rosu / albastru in jurul dronei, dupa ceasul real (merge si la x1)
function deseneazaFar(x, y) {
  ctxDesen.fillStyle = CULORI_FAR[Math.floor(Date.now() / PERIOADA_FAR_MS) % CULORI_FAR.length];
  ctxDesen.globalAlpha = 0.6;
  cerc(x, y, RAZA_FAR);
  ctxDesen.fill();
  ctxDesen.globalAlpha = 1;
}

function deseneazaDrone() {
  const px = Festival.cfg.PX;
  Festival.drone.forEach(function (d) {
    const x = d.x * px;
    const y = d.y * px;
    if (d.mod !== 'doc') {
      ctxDesen.strokeStyle = CULOARE_CAMERA;
      ctxDesen.lineWidth = 1;
      ctxDesen.setLineDash(LINIE_PUNCTATA);
      cerc(x, y, RAZA_CAMERA_M * px);
      ctxDesen.stroke();
      ctxDesen.setLineDash([]);
    }
    if (d.mod === 'far') deseneazaFar(x, y);
    ctxDesen.fillStyle = CULOARE_DRONA;
    ctxDesen.strokeStyle = CULOARE_CONTUR_DRONA;
    ctxDesen.lineWidth = GROSIME_CONTUR_DRONA;
    cerc(x, y, RAZA_DRONA);
    ctxDesen.fill();
    ctxDesen.stroke();
  });
  ctxDesen.lineWidth = 1;
}

function beep() {
  const audio = Festival.audio;
  const oscilator = audio.createOscillator();
  const volum = audio.createGain();
  oscilator.frequency.value = FRECVENTA_BEEP;
  volum.gain.value = VOLUM_BEEP;
  oscilator.connect(volum).connect(audio.destination);
  oscilator.start();
  oscilator.stop(audio.currentTime + DURATA_BEEP);
}

// Un beep pe secunda cat timp o drona e far; tace pe pauza si inainte de Start (fara Festival.audio)
function suna() {
  const esteFar = Festival.drone.some(function (d) { return d.mod === 'far'; });
  if (!esteFar || !Festival.audio || Festival.timp.pauza || Date.now() - ultimulBeep < PERIOADA_BEEP_MS) return;
  ultimulBeep = Date.now();
  beep();
}

function deseneazaAlerte() {
  const px = Festival.cfg.PX;
  ctxDesen.lineWidth = 2;
  Festival.alerte.forEach(function (a) {
    if (STARI_ACTIVE.indexOf(a.stare) < 0) return;
    ctxDesen.strokeStyle = a.stare === 'confirmat' ? CULOARE_CONFIRMAT : CULOARE_ALERTA;
    ctxDesen.beginPath();
    ctxDesen.arc(a.x * px, a.y * px, RAZA_ALERTA, 0, 2 * Math.PI);
    ctxDesen.stroke();
  });
  ctxDesen.lineWidth = 1;
}

// Tot ce e pe teren, fara etichete: folosit si de harta mare, si de livestream
function deseneazaTeren() {
  Festival.decor.fundal(ctxDesen);
  Festival.decor.caldura(ctxDesen);
  deseneazaDocuri();
  deseneazaOameni();
  deseneazaMedici();
  deseneazaAlerte();
  deseneazaDrone();
}

// Textele vin ultimele, peste zone si oameni, ca sa ramana lizibile pe proiector
// Dupa camera.gata: textele raman la 16 px si drepte in orice vedere. vedere = transformarea camerei.
function deseneazaEtichete(vedere) {
  const px = Festival.cfg.PX;
  function scrie(text, xMetri, yMetri, dx, dy) {
    const p = vedere.transformPoint({ x: xMetri * px, y: yMetri * px });
    ctxHarta.fillText(text, p.x + dx, p.y + dy);
  }
  ctxHarta.font = FONT_HARTA;
  ctxHarta.textBaseline = 'top';
  ctxHarta.textAlign = 'left';
  ctxHarta.fillStyle = CULOARE_TEXT_HARTA;
  Object.keys(NUME_LOCURI).forEach(function (cheie) {
    const z = Festival.harta[cheie];
    scrie(NUME_LOCURI[cheie], z.x, z.y, DECALAJ_TEXT, DECALAJ_TEXT);
  });
  Festival.turnuri.forEach(function (t) { scrie(t.id, t.x, t.y, DECALAJ_TEXT, -DECALAJ_TEXT); });
  Festival.drone.forEach(function (d) {
    // In doc dronele stau la 5 m una de alta: eticheta centrata sub doc, ca sa nu se incalece
    const inDoc = d.mod === 'doc';
    const p = vedere.transformPoint({ x: d.x * px, y: d.y * px });
    const latime = ctxHarta.measureText(d.id).width;
    const x = inDoc ? p.x - latime / 2 : p.x + RAZA_DRONA + DECALAJ_TEXT / 2;
    const y = inDoc ? p.y + RAZA_DRONA + DECALAJ_TEXT / 2 : p.y - RAZA_DRONA - DECALAJ_TEXT * 2;
    ctxHarta.fillStyle = CULOARE_FUNDAL_ETICHETA;
    ctxHarta.fillRect(x - DECALAJ_TEXT / 2, y - DECALAJ_TEXT / 4, latime + DECALAJ_TEXT, DECALAJ_TEXT * 2.5);
    ctxHarta.fillStyle = CULOARE_TEXT_HARTA;
    ctxHarta.fillText(d.id, x, y);
  });
}

function decideAlerta(a, stare) {
  a.stare = stare;
  Festival.log(stare === 'confirmat' ? 'Operator: Confirma, echipaj SMURD trimis' : 'Operator: Alarma falsa');
}

function creeazaCard(a) {
  const card = document.createElement('div');
  card.className = 'card-alerta';
  card.innerHTML = '<div class="titlu-alerta">Persoana cazuta</div>' +
    '<div class="eticheta">' + a.dronaId + ' deasupra, incredere ' + Math.round(a.incredere * 100) + '%</div>' +
    '<canvas width="240" height="160"></canvas>' +
    '<button class="confirma">Confirma</button><button class="fals">Alarma falsa</button>';
  card.querySelector('.confirma').addEventListener('click', function () { decideAlerta(a, 'confirmat'); });
  card.querySelector('.fals').addEventListener('click', function () { decideAlerta(a, 'fals'); });
  document.getElementById('carduri').appendChild(card);
  return card;
}

// "Livestream": aceeasi scena, marita in jurul persoanei, cu o cruce de vizare
function deseneazaLivestream(a, canvas) {
  const v = canvas.getContext('2d');
  const px = Festival.cfg.PX;
  v.fillStyle = CULOARE_TEREN;
  v.fillRect(0, 0, canvas.width, canvas.height);
  v.save();
  v.translate(canvas.width / 2, canvas.height / 2);
  v.scale(ZOOM_LIVESTREAM, ZOOM_LIVESTREAM);
  v.translate(-a.x * px, -a.y * px);
  ctxDesen = v;
  deseneazaTeren();
  ctxDesen = ctxHarta;
  v.restore();
  v.strokeStyle = CULOARE_ALERTA;
  v.strokeRect(canvas.width / 2 - RAZA_ALERTA * 2, canvas.height / 2 - RAZA_ALERTA * 2, RAZA_ALERTA * 4, RAZA_ALERTA * 4);
}

// Un card pentru fiecare alerta 'cazut' in verificare; dispare dupa decizia operatorului
function actualizeazaCarduri() {
  Festival.alerte.forEach(function (a) {
    const deAratat = a.tip === 'cazut' && a.stare === 'verificare';
    if (deAratat && !carduri[a.id]) carduri[a.id] = creeazaCard(a);
    if (!deAratat && carduri[a.id]) {
      carduri[a.id].remove();
      delete carduri[a.id];
    }
    if (carduri[a.id]) deseneazaLivestream(a, carduri[a.id].querySelector('canvas'));
  });
}

function actualizeazaJurnal() {
  if (liniiJurnalAfisate === Festival.jurnal.length) return;
  liniiJurnalAfisate = Festival.jurnal.length;
  document.getElementById('jurnal').innerHTML = Festival.jurnal.slice(-LINII_JURNAL).reverse().map(function (linie) {
    return '<div>' + linie + '</div>';
  }).join('');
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
  actualizeazaCarduri();
  actualizeazaJurnal();
}

function deseneazaTot() {
  const c = Festival.cfg;
  ctxHarta.fillStyle = CULOARE_TEREN;
  ctxHarta.fillRect(0, 0, c.W * c.PX, c.H * c.PX);
  Festival.camera.aplica(ctxHarta);
  const vedere = ctxHarta.getTransform();
  deseneazaTeren();
  Festival.camera.gata(ctxHarta);
  deseneazaEtichete(vedere);
  Festival.decor.legenda(ctxHarta);
  suna();
  actualizeazaPanou();
}

construiestePanou();
Festival.deseneaza = deseneazaTot;
deseneazaTot();
