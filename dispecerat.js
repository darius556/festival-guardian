// dispecerat.js: randarea hartii, resurselor, incidentelor si comenzilor demo.
// Citeste starea Festival, Festival.camera si Festival.decor dupa celelalte scripturi.
// Scrie Festival.deseneaza; comenzile existente modifica timp.viteza/pauza si alerte[].stare.
// Transportul ntfy, evenimentele si temporizarile raman separate de randarea UI.

const CULOARE_TEREN = '#e9efe4';   // in afara hartii (vederea drona o roteste) si in livestream: noaptea din decor.js
const CULOARE_TEXT_HARTA = '#3a3a3c';
const CULOARE_TRASEU_MEDIC = 'rgba(212,72,63,0.9)'; // linia punctata de la echipaj la pacient
const LINIE_TRASEU = [8, 6];      // px
const FOND_MEDIC = '#ff3b30';      // insigna echipajului SMURD (stil iconite decor.js)
const DISTANTA_IN_CORT = 5;       // m: mai aproape de cort = echipaj in asteptare
const CULOARE_FUNDAL_ETICHETA = 'rgba(255,255,255,0.95)'; // pastila alba sub etichete
const CULOARE_TEXT_ETICHETA = '#1c1c1e';
const CULORI_FAR = ['#d4483f', '#3b82c4']; // rosu / albastru, ca la girofar
const RAZA_FAR = 24;               // px, lumina farului in jurul dronei
const PERIOADA_FAR_MS = 250;       // schimba culoarea de 4 ori pe secunda
const PERIOADA_BEEP_MS = 1000;     // un beep pe secunda cat timp drona e far
const FRECVENTA_BEEP = 880;        // Hz
const DURATA_BEEP = 0.15;          // s
const VOLUM_BEEP = 0.1;            // 0..1
const LATURA_DOC = 14;             // px
const CULOARE_CAPAC_DOC = '#8e8e93'; // cele doua jumatati ale capacului
const VITEZA_CAPAC = 0.15;         // cat din drum face capacul la fiecare desen (~1 s pana se deschide)
const CULOARE_DIRECTIE = 'rgba(0,122,255,0.6)';
const LINIE_PUNCTATA = [4, 6];     // px linie, px pauza
const LUNGIME_DIRECTIE = 20;       // m: cat de departe in fata dronei arata linia punctata
const MODURI_IN_MERS = ['decolare', 'patrula', 'spre-tinta', 'intoarcere'];
const ALTITUDINE_PATRULA = 40;     // m, afisat in HUD
const ALTITUDINE_FAR = 15;         // m: ca far drona coboara, sa fie vazuta de medici
const MARIME_CRUCE = 20;           // px, crucea de vizare din HUD
const MARGINE_HUD = 16;            // px de la marginea hartii
const LATIME_HUD = 230;            // px, fundalul textului din HUD
const RAND_HUD = 20;               // px intre randurile HUD-ului
const FONT_HARTA = '14px system-ui'; // aceeasi marime ca --text-normal din stil.css
const DECALAJ_TEXT = 8;            // px intre un obiect si eticheta lui
const VITEZE_ZI = [1, 30, 60, 120]; // butoanele de viteza: cat de repede merge ceasul zilei
const NUME_MODURI = { doc: 'In doc', decolare: 'Decoleaza', patrula: 'Patrulare', 'spre-tinta': 'Spre alerta',
  asteapta: 'Verifica', far: 'Far', intoarcere: 'Se intoarce' };
const PRAG_BATERIE_GALBEN = 50;    // % sub care bara e galbena
const CULOARE_ALERTA = '#d9a33f';  // cerc in jurul unei alerte in asteptare (galben de stare)
const CULOARE_CONFIRMAT = '#d4483f'; // cerc dupa Confirma (rosu de stare)
const RAZA_ALERTA = 14;            // px
const PERIOADA_PULS_MS = 1200;     // alerta de densitate pulseaza o data pe secunda si ceva
const RAZA_PULS = 12;              // m, cat creste inelul alertei de densitate
const VIDEO_LIVE = 'video/drona-live.mp4'; // clip Veo pus de echipa, folosit doar cu ?video=1 (altfel livestream din canvas)
const CU_VIDEO = new URLSearchParams(location.search).get('video') === '1';
const ZOOM_LIVESTREAM = 3;         // cat de aproape arata imaginea de la drona
const PERIOADA_SONERIE_MS = 2000;  // apelul suna de doua ori la 2 s, ca un telefon
const FRECVENTE_SONERIE = [480, 620]; // Hz, doua tonuri
const URL_TELEFON = 'https://darius556.github.io/festival-guardian/telefon.html'; // pagina pentru telefonul juriului
const IMAGINE_QR = 'qr.png';       // QR facut o data cu orice generator, pus langa harta.html
const ZONE_URMARITE = [             // zonele din fila Zone: loc din Festival.harta + cati metri in jur
  { nume: 'Fata scenei', loc: 'groapa', margine: 5 },
  { nume: 'Bar stanga', loc: 'barStanga', margine: 10 },
  { nume: 'Bar dreapta', loc: 'barDreapta', margine: 10 },
  { nume: 'Umbra', loc: 'umbra', margine: 0 }
];
const PERIOADA_TENDINTA = 10;      // minute sim intre doua masuratori pentru sageata de tendinta
const PRAG_TENDINTA = 0.1;         // oameni/m2: sub asta schimbarea e "stabil"
const SUBIECT_NTFY = 'https://ntfy.envs.net/festival-guardian-hs26-k7q9'; // acelasi server ca comun.js // acelasi subiect ca telefon.html si echipaj.html (date simulate)
const SUBIECT_ECHIPAJ = SUBIECT_NTFY; // aplicatia echipajului (echipaj.html): misiune catre ei, raspunsuri de la ei
const RASPUNSURI_ECHIPAJ = { 'echipaj:accept': 'a acceptat misiunea', 'echipaj:ajuns': 'a ajuns la pacient', 'echipaj:preluat': 'a preluat pacientul' };
const ZECIMALE_GPS = 5;                // ~1 m precizie la coordonatele trimise pe telefon
const INCERCARI_SEMNAL = 5;            // incercari spre ntfy pentru un semnal (alerta telefon, misiune)
const PAUZA_REINCERCARE_MS = 3000;     // ms intre incercari
const CANAL_LOCAL = 'festival-guardian'; // BroadcastChannel: telefonul/ecranul deschise pe acelasi calculator
const PARAMETRI = new URLSearchParams(location.search);
const PREZENTARE = PARAMETRI.get('prezentare') === '1'; // modul de scena: fara linkuri de dezvoltare, salturi la momente
const MOMENTE_DEMO = [                 // Shift + cifra: pagina reporneste chiar inainte de moment (minute sim)
  { tasta: 1, nume: 'Harta de caldura', min: 720 },
  { tasta: 2, nume: 'Alarma falsa', min: 745 },
  { tasta: 3, nume: 'Turnuri de ceata', min: 775 },
  { tasta: 4, nume: 'Culoar de evacuare', min: 805 },
  { tasta: 5, nume: 'Schimb baterie', min: 812 },
  { tasta: 6, nume: 'Persoana cazuta', min: 835 }
];
const LINII_JURNAL = 5;            // cate mesaje recente arata panoul
const STARI_ACTIVE = ['nou', 'verificare', 'confirmat'];

const ctxHarta = document.getElementById('harta').getContext('2d');
let ultimulBeep = 0;               // ms, ora ultimului beep al farului
let ctxDesen = ctxHarta;           // unde deseneaza functiile hartii: harta mare sau livestream-ul din card
const deschidereDoc = {};          // id doc -> 0 (inchis) .. 1 (deschis)
const carduri = {};                // id alerta -> cardul ei din panou
let ultimaSonerie = 0;            // ms, ora ultimului tril al apelului
let liniiJurnalAfisate = 0;
const canalLocal = window.BroadcastChannel ? new BroadcastChannel(CANAL_LOCAL) : null;
const semnaleTrimise = {};
let raspunsEchipaj = '';             // ultimul mesaj de la telefonul echipajului          // cheie -> true: fiecare semnal pleaca o singura data
const masuratoareZone = { min: -Infinity, densitati: [] }; // ultima masuratoare pentru tendinta        // rescriem jurnalul doar cand apare un mesaj nou

function randValoare(nume, id) {
  return '<div class="rand"><span class="eticheta">' + nume + '</span><span id="' + id + '" class="numar"></span></div>';
}

// Pictograme locale: aceleasi simboluri pentru flota, zone si echipaje.
function pictogramaResursa(culoare) {
  const desen = culoare === 'rosu' ? '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>' :
    culoare === 'portocaliu' ? '<path d="M18 10c0 5-6 10-6 10S6 15 6 10a6 6 0 1 1 12 0z"/><circle cx="12" cy="10" r="2"/>' :
    '<path d="m7 7 10 10M7 17 17 7M9 10h6v4H9z"/><circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">' + desen + '</svg>';
}

// Rand de lista ca in aplicatiile de localizare: avatar rotund, nume, stare, valoare in dreapta
function randObiect(avatar, culoare, nume, idStare, dreapta) {
  return '<div class="obiect"><span class="avatar ' + culoare + '" title="' + avatar + '">' + pictogramaResursa(culoare) + '</span>' +
    '<div class="info"><div class="nume">' + nume + '</div><div id="' + idStare + '" class="eticheta"></div></div>' +
    '<div class="dreapta">' + dreapta + '</div></div>';
}

function lista(fila, continut) {
  return '<div class="lista" data-fila="' + fila + '"' + (fila === 'drone' ? '' : ' hidden') + '>' + continut + '</div>';
}

function selecteazaFila(fila) {
  document.querySelectorAll('#file button').forEach(function (b) { b.classList.toggle('activ', b.dataset.fila === fila); });
  document.querySelectorAll('.lista').forEach(function (l) { l.hidden = l.dataset.fila !== fila; });
}

// Panoul: navigare fixa; numai lista de resurse se deruleaza.
function construiestePanou() {
  const panou = document.getElementById('panou');
  panou.innerHTML =
    '<div class="titlu-panou"><span class="supratitlu">CENTRU DE COMANDA</span><h2>Resurse pe teren</h2></div>' +
    '<div id="file" class="segmente file"><button data-fila="drone" class="activ">Drone</button>' +
    '<button data-fila="zone">Zone</button><button data-fila="echipaje">Echipaje</button><button data-fila="incidente">Incidente</button></div>' +
    lista('drone', Festival.drone.map(randDrona).join('')) +
    lista('zone', ZONE_URMARITE.map(function (z, i) { return randObiect('Z' + (i + 1), 'portocaliu', z.nume, 'zona-' + i, '<span id="risc-zona-' + i + '" class="numar"></span>'); }).join('')) +
    lista('echipaje', Festival.medici.map(function (m, i) { return randObiect('S' + (i + 1), 'rosu', m.id, 'medic-' + i, '<span class="eticheta">Acum</span>'); }).join('')) +
    lista('incidente', '<div id="monitorizare"></div><div id="fara-alerte" class="eticheta gol">Niciun pacient. Dronele patruleaza.</div>' +
      '<h2>Jurnal</h2><div id="jurnal"></div>') +
    '<div class="card-qr"><img src="' + IMAGINE_QR + '" alt="" onerror="this.remove()">' +
    '<div><div class="nume">Urmariti pe telefon</div><div class="eticheta">' + URL_TELEFON.replace('https://', '') + '</div></div></div>';
  document.getElementById('file').addEventListener('click', function (e) { if (e.target.dataset.fila) selecteazaFila(e.target.dataset.fila); });
}

function indicator(nume, id) {
  return '<span class="indicator"><span class="eticheta">' + nume + '</span><span id="' + id + '" class="numar"></span></span>';
}

function construiesteAntet() {
  const antet = document.createElement('header');
  antet.id = 'antet';
  antet.innerHTML = '<div class="bara-antet"><div class="marca"><img class="logo" src="assets/logo.webp" alt="">' +
    '<div><h1 class="titlu">Festival Guardian</h1><span class="eticheta">Centru de comanda SMURD</span></div></div>' +
    '<nav aria-label="Aplicatii conectate">' +
    '<a href="telefon.html" target="_blank" class="link-antet">Telefon</a><a href="echipaj.html" target="_blank" class="link-antet">Echipaj</a>' +
    '<a href="raport.html" target="_blank" class="link-antet">Raport</a></nav>' +
    '<div class="context-antet"><span id="vreme" class="numar"></span><time id="ceas" class="numar"></time><span id="live" class="pastila"></span></div></div>' +
    '<div class="bara-indicatori"><div class="indicatori" aria-label="Indicatori festival">' +
    indicator('Oameni la festival', 'tel-oameni') + indicator('Acoperire drone', 'acoperire') + indicator('Temperatura', 'temperatura') +
    indicator('Indice termic WBGT', 'tel-wbgt') + indicator('Acoperire ceata', 'acoperire-ceata') + '</div></div>';
  document.body.prepend(antet);
  construiesteComenziDemo();
}

// Detaliile scenariului sunt separate de lista operationala, intr-un panou extensibil.
function scenariuDemo() {
  return '<details class="protocol-demo"><summary>Scenariul demo</summary><div class="scenariu">' +
    '<h2>Momentele demonstratiei</h2><ol id="pasi" class="pasi">' +
    Festival.decor.protocoale.map(function (p) { return '<li data-cheie="' + p.cheie + '">' + p.nume + '</li>'; }).join('') +
    '</ol><div id="descriere-pas" class="descriere-pas"></div></div></details>';
}

// Comenzile simularii au propriul loc; mutam butonul existent, pastrand evenimentul din lume.js.
function construiesteComenziDemo() {
  const demo = document.createElement('footer');
  demo.id = 'demo';
  demo.setAttribute('aria-label', 'Comenzi demonstratie');
  demo.innerHTML = '<div class="demo-titlu"><strong>DEMO</strong><div><b>Simulare festival</b>' +
    '<span class="eticheta">Date fictive · control pentru prezentare</span></div></div>' +
    scenariuDemo() +
    '<div class="demo-comenzi"><div id="viteze" aria-label="Viteza simularii">' +
    VITEZE_ZI.map(function (v) { return '<button data-viteza="' + v + '">x' + v + '</button>'; }).join('') +
    '<button id="pauza">Pauza</button><button id="reporneste" title="Reporneste demo-ul de la 12:00">Restart</button></div></div>';
  document.body.appendChild(demo);
  const start = document.getElementById('start');
  start.textContent = 'Porneste demo';
  demo.querySelector('.demo-comenzi').appendChild(start);
  document.getElementById('viteze').addEventListener('click', apasaButonViteza);
  document.getElementById('reporneste').addEventListener('click', function () { location.reload(); }); // aceeasi seed: demo-ul identic de la capat
}

// Harta cat mai mare in spatiul liber, cu proportia 1000x600 pastrata
function potrivesteHarta() {
  const cadru = document.getElementById('cadru-harta');
  const latime = Math.min(cadru.clientWidth, cadru.clientHeight * Festival.cfg.W / Festival.cfg.H);
  document.getElementById('interior-harta').style.width = latime + 'px';
}

// Straturi doar pentru prezentare: calculul riscului merge oricum, non-stop
function comutaStrat(e) {
  if (e.target.id === 'comuta-caldura') Festival.decor.arataCaldura = !Festival.decor.arataCaldura;
  if (e.target.id === 'comuta-oameni') Festival.decor.arataOameni = !Festival.decor.arataOameni;
  document.getElementById('comuta-caldura').classList.toggle('activ', Festival.decor.arataCaldura);
  document.getElementById('comuta-oameni').classList.toggle('activ', Festival.decor.arataOameni);
}

// Harta si comenzile au cadre separate: zoom-ul si straturile nu se deplaseaza cu imaginea.
function construiesteButoaneHarta() {
  const harta = document.getElementById('harta');
  const zona = document.createElement('section');
  zona.className = 'zona-harta';
  zona.setAttribute('aria-label', 'Harta festivalului');
  zona.innerHTML = '<div class="titlu-harta"><h2>Harta festivalului</h2><span>Vedere operationala</span></div>' +
    '<div id="cadru-harta"><div id="interior-harta"></div></div><div class="bara-harta"></div>';
  harta.parentNode.insertBefore(zona, harta);
  zona.querySelector('#interior-harta').appendChild(harta);
  const bara = zona.querySelector('.bara-harta');
  window.addEventListener('resize', potrivesteHarta);
  const butoane = document.createElement('div');
  butoane.className = 'butoane-harta';
  const comutatoare = document.createElement('div');
  comutatoare.className = 'comutatoare-harta';
  comutatoare.innerHTML = '<button id="comuta-caldura" class="activ">Harta de caldura</button><button id="comuta-oameni">Puncte multime</button>';
  comutatoare.addEventListener('click', comutaStrat);
  bara.appendChild(comutatoare);
  butoane.innerHTML = '<button data-zoom="1.25" aria-label="Mareste">+</button>' +
    '<button data-zoom="0.8" aria-label="Micsoreaza">-</button><button id="ansamblu" aria-label="Toata harta">&#9635;</button>';
  butoane.addEventListener('click', function (e) {
    if (e.target.id === 'ansamblu') Festival.camera.reseteaza();
    else if (e.target.dataset.zoom) Festival.camera.mareste(Number(e.target.dataset.zoom));
  });
  bara.appendChild(butoane);
}

function randDrona(d) {
  return randObiect(d.id, 'albastru', 'Drona ' + d.id, 'mod-' + d.id,
    '<span id="baterie-' + d.id + '" class="numar"></span><span class="baterie"><span id="umplere-' + d.id + '" class="umplere"></span></span>');
}

function nivelBaterie(baterie) {
  if (baterie < PRAG_INTOARCERE) return 'rosu'; // acelasi prag ca in drona.js
  return baterie < PRAG_BATERIE_GALBEN ? 'galben' : 'verde';
}

function actualizeazaDronePanou() {
  Festival.drone.forEach(function (d) {
    document.getElementById('mod-' + d.id).textContent = NUME_MODURI[d.mod] + (d.sector === null || d.sector === undefined ? '' : ' · Sector ' + (d.sector + 1));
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
// Capacul docului se deschide cand drona lui e in aer si se inchide cand s-a intors
function deseneazaDocuri() {
  const px = Festival.cfg.PX;
  const jumatate = LATURA_DOC / 2;
  Festival.docuri.forEach(function (doc) {
    const drona = Festival.drone.find(function (d) { return d.id === doc.dronaId; });
    const tinta = drona && drona.mod !== 'doc' ? 1 : 0;
    const acum = deschidereDoc[doc.id] || 0;
    deschidereDoc[doc.id] = acum + (tinta - acum) * VITEZA_CAPAC;
    const x = doc.x * px;
    const y = doc.y * px;
    const deplasare = deschidereDoc[doc.id] * jumatate;
    ctxDesen.strokeStyle = CULOARE_TEXT_HARTA;
    ctxDesen.strokeRect(x - jumatate, y - jumatate, LATURA_DOC, LATURA_DOC);
    ctxDesen.fillStyle = CULOARE_CAPAC_DOC;
    ctxDesen.fillRect(x - jumatate - deplasare, y - jumatate, jumatate, LATURA_DOC);
    ctxDesen.fillRect(x + deplasare, y - jumatate, jumatate, LATURA_DOC);
  });
}

// Linie punctata in fata fiecarei drone, spre urmatorul ei punct: arata directia benzii
function deseneazaDirectii() {
  const px = Festival.cfg.PX;
  ctxDesen.strokeStyle = CULOARE_DIRECTIE;
  ctxDesen.lineWidth = 1.5;
  ctxDesen.setLineDash(LINIE_PUNCTATA);
  Festival.drone.forEach(function (d) {
    if (MODURI_IN_MERS.indexOf(d.mod) < 0) return;
    const tinta = d.alerta || (d.mod === 'intoarcere' ? Festival.docuri.find(function (k) { return k.dronaId === d.id; }) : d.traseu[d.punctCurent]);
    if (!tinta) return;
    const dx = tinta.x - d.x;
    const dy = tinta.y - d.y;
    const distanta = Math.hypot(dx, dy);
    if (distanta === 0) return;
    const lungime = Math.min(distanta, LUNGIME_DIRECTIE);
    ctxDesen.beginPath();
    ctxDesen.moveTo(d.x * px, d.y * px);
    ctxDesen.lineTo((d.x + dx / distanta * lungime) * px, (d.y + dy / distanta * lungime) * px);
    ctxDesen.stroke();
  });
  ctxDesen.setLineDash([]);
  ctxDesen.lineWidth = 1;
}

// Traseul echipajului: linie punctata rosie pana la pacient (insigna o pune deseneazaEtichete)
function deseneazaMedici() {
  const px = Festival.cfg.PX;
  ctxDesen.strokeStyle = CULOARE_TRASEU_MEDIC;
  ctxDesen.lineWidth = 3;
  ctxDesen.setLineDash(LINIE_TRASEU);
  Festival.medici.forEach(function (m) {
    if (!m.tinta) return;
    ctxDesen.beginPath();
    ctxDesen.moveTo(m.x * px, m.y * px);
    ctxDesen.lineTo(m.tinta.x * px, m.tinta.y * px);
    ctxDesen.stroke();
  });
  ctxDesen.setLineDash([]);
  ctxDesen.lineWidth = 1;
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

// Lumina farului sub drona; drona insasi o deseneaza decor.js
function deseneazaFaruri() {
  const px = Festival.cfg.PX;
  Festival.drone.forEach(function (d) {
    if (d.mod === 'far') deseneazaFar(d.x * px, d.y * px);
  });
}

// HUD in vederea drona (tasta 3): cruce de vizare + datele dronei, fixe pe ecran
function deseneazaHud() {
  const cam = Festival.camera;
  if (cam.vedere !== 'drona') return;
  const d = Festival.drone.find(function (x) { return x.id === cam.dronaId; });
  if (!d) return;
  const latime = Festival.cfg.W * Festival.cfg.PX;
  const inaltime = Festival.cfg.H * Festival.cfg.PX;
  const altitudine = d.mod === 'far' ? ALTITUDINE_FAR : d.mod === 'doc' ? 0 : ALTITUDINE_PATRULA;
  const viteza = MODURI_IN_MERS.indexOf(d.mod) >= 0 ? VITEZA_DRONA : 0;
  ctxHarta.strokeStyle = CULOARE_TEXT_HARTA;
  ctxHarta.beginPath();
  ctxHarta.moveTo(latime / 2 - MARIME_CRUCE, inaltime / 2);
  ctxHarta.lineTo(latime / 2 + MARIME_CRUCE, inaltime / 2);
  ctxHarta.moveTo(latime / 2, inaltime / 2 - MARIME_CRUCE);
  ctxHarta.lineTo(latime / 2, inaltime / 2 + MARIME_CRUCE);
  ctxHarta.stroke();
  ctxHarta.font = FONT_HARTA;
  ctxHarta.textBaseline = 'top';
  ctxHarta.fillStyle = CULOARE_FUNDAL_ETICHETA;
  ctxHarta.fillRect(MARGINE_HUD - DECALAJ_TEXT, MARGINE_HUD - DECALAJ_TEXT, LATIME_HUD, 4 * RAND_HUD + DECALAJ_TEXT);
  ctxHarta.fillStyle = CULOARE_TEXT_HARTA;
  [d.id + '  ' + NUME_MODURI[d.mod], 'Altitudine ' + altitudine + ' m', 'Baterie ' + Math.round(d.baterie) + '%',
    'Viteza ' + viteza + ' m/s'].forEach(function (linie, i) {
    ctxHarta.fillText(linie, MARGINE_HUD, MARGINE_HUD + i * RAND_HUD);
  });
}

function beep() {
  const audio = Festival.audio;
  const oscilator = audio.createOscillator();
  const volum = audio.createGain();
  oscilator.frequency.value = FRECVENTA_BEEP;
  volum.gain.value = VOLUM_BEEP;
  oscilator.connect(volum);
  volum.connect(audio.destination);
  oscilator.start();
  oscilator.stop(audio.currentTime + DURATA_BEEP);
}

// Un beep pe secunda cat timp o drona e far; tace pe pauza si inainte de Start (fara Festival.audio)
function suna() {
  const esteFar = Festival.drone.some(function (d) { return d.mod === 'far'; });
  if (!esteFar || Festival.timp.min >= MINUT_FINAL || !Festival.audio || Festival.timp.pauza || Date.now() - ultimulBeep < PERIOADA_BEEP_MS) return;
  ultimulBeep = Date.now();
  beep();
}

function deseneazaAlerte() {
  const px = Festival.cfg.PX;
  ctxDesen.lineWidth = 2;
  Festival.alerte.forEach(function (a) {
    if (STARI_ACTIVE.indexOf(a.stare) < 0) return;
    if (a.tip === 'densitate') { deseneazaPulsDensitate(a); return; }
    ctxDesen.strokeStyle = a.stare === 'confirmat' ? CULOARE_CONFIRMAT : CULOARE_ALERTA;
    ctxDesen.beginPath();
    ctxDesen.arc(a.x * px, a.y * px, RAZA_ALERTA, 0, 2 * Math.PI);
    ctxDesen.stroke();
  });
  ctxDesen.lineWidth = 1;
}

// Inel rosu care creste si se stinge: aici trebuie deschis un culoar
function deseneazaPulsDensitate(a) {
  const px = Festival.cfg.PX;
  const faza = (Date.now() % PERIOADA_PULS_MS) / PERIOADA_PULS_MS;
  ctxDesen.strokeStyle = CULOARE_CONFIRMAT;
  ctxDesen.globalAlpha = 1 - faza;
  ctxDesen.lineWidth = 3;
  ctxDesen.beginPath();
  ctxDesen.arc(a.x * px, a.y * px, (4 + faza * RAZA_PULS) * px, 0, 2 * Math.PI);
  ctxDesen.stroke();
  ctxDesen.globalAlpha = 1;
  ctxDesen.lineWidth = 2;
}

// Tot ce e pe teren, fara etichete: folosit si de harta mare, si de livestream
function deseneazaTeren() {
  Festival.decor.fundal(ctxDesen);
  Festival.decor.caldura(ctxDesen);
  deseneazaDocuri();
  Festival.decor.oameni(ctxDesen);
  deseneazaMedici();
  deseneazaAlerte();
  deseneazaDirectii();
  deseneazaFaruri();
  Festival.decor.drone(ctxDesen);
}

// Textele vin ultimele, peste zone si oameni, ca sa ramana lizibile pe proiector
// Dupa camera.gata: textele raman la 16 px si drepte in orice vedere. vedere = transformarea camerei.
function deseneazaEtichete(vedere) {
  const px = Festival.cfg.PX;
  ctxHarta.font = FONT_HARTA;
  ctxHarta.textBaseline = 'top';
  ctxHarta.textAlign = 'left';
  ctxHarta.fillStyle = CULOARE_TEXT_HARTA;
  Festival.turnuri.forEach(function (t) { eticheta(t.id, vedere.transformPoint({ x: t.x * px, y: t.y * px }), DECALAJ_TEXT * 1.5, -DECALAJ_TEXT); });
  Festival.alerte.forEach(function (a) {
    if (a.tip === 'densitate' && a.stare === 'nou') eticheta('Deschideti culoar', vedere.transformPoint({ x: a.x * px, y: a.y * px }), 40, -10);
  });
  Festival.medici.forEach(function (m, i) {
    if (!m.tinta && Math.hypot(m.x - centruCort().x, m.y - centruCort().y) < DISTANTA_IN_CORT) return;
    const p = vedere.transformPoint({ x: m.x * px, y: m.y * px });
    Festival.decor.insigna(ctxHarta, p, FOND_MEDIC, 'cruce');
    eticheta('SMURD ' + (i + 1), p, -28, 22);
  });
}

// Text cu fundal inchis, ca sa se citeasca pe iarba
function eticheta(text, p, dx, dy) {
  const latime = ctxHarta.measureText(text).width;
  ctxHarta.fillStyle = CULOARE_FUNDAL_ETICHETA;
  ctxHarta.fillRect(p.x + dx - 4, p.y + dy - 2, latime + 8, 20);
  ctxHarta.fillStyle = CULOARE_TEXT_ETICHETA;
  ctxHarta.fillText(text, p.x + dx, p.y + dy);
}

function centruCort() {
  const c = Festival.harta.cort;
  return { x: c.x + c.w / 2, y: c.y + c.h / 2 };
}

function actualizeazaMediciPanou() {
  Festival.medici.forEach(function (m, i) {
    const el = document.getElementById('medic-' + i);
    const inCort = Math.hypot(m.x - centruCort().x, m.y - centruCort().y) < DISTANTA_IN_CORT;
    el.textContent = m.tinta ? 'Spre pacient, ' + Math.round(Math.hypot(m.tinta.x - m.x, m.tinta.y - m.y) * Festival.cfg.SCARA) + ' m' : inCort ? 'In cort, gata' : 'La pacient';
    el.className = 'eticheta stare-medic ' + (m.tinta ? 'pe-drum' : inCort ? '' : 'ajuns');
  });
}

function actualizeazaProtocol() {
  const activ = Festival.decor.protocolActiv();
  document.querySelectorAll('#pasi li').forEach(function (li) { li.classList.toggle('activ', li.dataset.cheie === activ); });
  document.getElementById('descriere-pas').textContent = Festival.decor.protocoale.find(function (p) { return p.cheie === activ; }).text;
}

function decideAlerta(a, stare) {
  if (a.stare !== 'verificare') return; // un singur click conteaza
  a.stare = stare;
  a.tConfirmat = Festival.timp.min;
  Festival.log(stare === 'confirmat' ? 'Operator: Confirma, echipaj SMURD trimis' : 'Operator: Alarma falsa');
  actualizeazaPanou(); // inchide apelul si dupa 15:00, cand bucla s-a oprit
}

// Alerta vine ca un apel de telefon peste harta: Accepta = Confirma, Respinge = Alarma falsa
function creeazaCard(a) {
  const card = document.createElement('div');
  card.className = 'apel';
  card.innerHTML = '<div class="telefon">' +
    '<div class="semnal-incident">Verificare necesara</div>' +
    '<h2 class="apelant">Persoana cazuta</h2>' +
    '<div class="motiv">Drona ' + a.dronaId + ' · Incredere ' + Math.round(a.incredere * 100) + '%</div>' +
    '<div class="live">' + (CU_VIDEO ? '<video src="' + VIDEO_LIVE + '" muted loop autoplay playsinline hidden></video>' : '') + '<canvas width="320" height="200"></canvas>' +
    '<span class="eticheta-live">LIVE ' + a.dronaId + '</span></div>' +
    '<p class="indiciu-incident">Verifica imaginea inainte de a trimite echipajul.</p>' +
    '<div class="butoane-apel">' +
    '<button class="fals">Alarma falsa</button>' +
    '<button class="confirma">Confirma</button>' +
    '</div></div>';
  card.querySelector('.confirma').addEventListener('click', function () { decideAlerta(a, 'confirmat'); selecteazaFila('incidente'); });
  card.querySelector('.fals').addEventListener('click', function () { decideAlerta(a, 'fals'); });
  arataVideoDacaExista(card);
  document.body.appendChild(card);
  return card;
}

function ton(frecventa, start, durata) {
  const audio = Festival.audio;
  const oscilator = audio.createOscillator();
  const volum = audio.createGain();
  oscilator.frequency.value = frecventa;
  volum.gain.value = VOLUM_BEEP;
  oscilator.connect(volum);
  volum.connect(audio.destination);
  oscilator.start(audio.currentTime + start);
  oscilator.stop(audio.currentTime + start + durata);
}

// Soneria cat timp exista un apel nepreluat
function sunaApel() {
  if (!Object.keys(carduri).length || Festival.timp.min >= MINUT_FINAL || !Festival.audio || Festival.timp.pauza || Date.now() - ultimaSonerie < PERIOADA_SONERIE_MS) return;
  ultimaSonerie = Date.now();
  FRECVENTE_SONERIE.forEach(function (f, i) { ton(f, i * 0.25, 0.2); ton(f, 0.6 + i * 0.25, 0.2); });
}

// Pacientii confirmati raman in Monitorizare pana ii preia echipajul (si inca putin dupa)
function actualizeazaMonitorizare() {
  const pacienti = Festival.alerte.filter(function (a) { return a.tip === 'cazut' && (a.stare === 'confirmat' || a.stare === 'rezolvat'); });
  document.getElementById('monitorizare').innerHTML = pacienti.map(function (a) {
    const medic = Festival.medici.find(function (m) { return m.tinta === a; });
    const minute = Math.round((a.tAjuns || Festival.timp.min) - a.tNou);
    const stare = a.stare === 'rezolvat' ? 'Preluat de SMURD' : raspunsEchipaj ? raspunsEchipaj : medic ? 'Echipaj la ' + Math.round(Math.hypot(medic.x - a.x, medic.y - a.y) * Festival.cfg.SCARA) + ' m' : 'Asteapta echipaj';
    return '<div class="pacient ' + a.stare + '"><div class="rand"><span>Pacient ' + a.id + '</span><span class="numar">' + minute + ' min</span></div>' +
      '<div class="rand"><span class="eticheta">Drona ' + a.dronaId + (a.stare === 'rezolvat' ? '' : ' far deasupra') + '</span><span class="stare-pacient">' + stare + '</span></div></div>';
  }).join('');
  return pacienti.length;
}

// Daca echipa a pus un clip Veo in video/, il aratam in locul livestream-ului desenat (etichetat AI)
function arataVideoDacaExista(card) {
  const video = card.querySelector('video');
  if (!video) return;
  video.addEventListener('loadeddata', function () {
    video.hidden = false;
    card.querySelector('canvas').hidden = true;
    card.querySelector('.eticheta-live').textContent = 'Generat cu AI (Veo)';
  });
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
  const arata = Festival.decor.arataOameni;
  Festival.decor.arataOameni = true; // in livestream se vede mereu omul cazut
  try { deseneazaTeren(); } finally { Festival.decor.arataOameni = arata; ctxDesen = ctxHarta; }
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
    const panza = carduri[a.id] && carduri[a.id].querySelector('canvas');
    if (panza && !panza.hidden) deseneazaLivestream(a, panza);
  });
}

function actualizeazaJurnal() {
  if (liniiJurnalAfisate === Festival.jurnal.length) return;
  liniiJurnalAfisate = Festival.jurnal.length;
  document.getElementById('jurnal').innerHTML = Festival.jurnal.slice(-LINII_JURNAL).reverse().map(function (linie) {
    return '<div>' + linie + '</div>';
  }).join('');
}

function actualizeazaAntet() {
  const temperatura = Festival.meteo.temp.toFixed(1) + ' °C';
  const ruleaza = !Festival.timp.pauza;
  const live = document.getElementById('live');
  document.getElementById('ceas').textContent = ceasText();
  document.getElementById('temperatura').textContent = temperatura;
  document.getElementById('acoperire').textContent = Festival.acoperire + '%';
  document.getElementById('acoperire-ceata').textContent = Festival.acoperireCeata + '%';
  actualizeazaVreme();
  document.getElementById('tel-wbgt').textContent = wbgtDinAer(Festival.meteo.temp, Festival.meteo.umiditate).toFixed(1);
  document.getElementById('tel-oameni').textContent = Math.round(Festival.oameni.length * Festival.cfg.OAMENI_PE_PUNCT).toLocaleString('ro-RO');
  live.textContent = ruleaza ? 'LIVE' : 'PAUZA';
  live.className = 'pastila ' + (ruleaza ? 'verde' : 'galben');
}

// Siguranta zborului din drona.js: vant peste prag sau ploaie -> dronele stau la sol
function actualizeazaVreme() {
  const v = Festival.vreme;
  const el = document.getElementById('vreme');
  if (!v) return;
  const laSol = (v.ploaie && OPRIRE_LA_PLOAIE) || v.vantMs > VANT_MAXIM;
  el.textContent = (v.ploaie ? 'Ploaie' : 'Vant ' + v.vantMs + ' m/s') + (laSol ? ' · la sol' : '');
  el.className = 'numar' + (laSol ? ' risc-rosu' : '');
}

// Ruleaza simularea fara desen pana la minutul cerut; alertele de pe drum se decid ca in povestea demo-ului
function deruleazaPana(minut) {
  const t = Festival.timp, dt = 1 / PASI_PE_SECUNDA;
  while (t.min < minut) {
    t.min += dt * t.viteza / 60;
    Festival.pasi.forEach(function (f) { f(dt); });
    Festival.alerte.forEach(function (a) {
      if (a.stare !== 'verificare') return;
      a.stare = Festival.oameni[a.omId].tip === 'fals' ? 'fals' : 'confirmat';
      a.tConfirmat = t.min;
    });
  }
}

function sariLaMoment(e) {
  const m = MOMENTE_DEMO.find(function (x) { return e.shiftKey && e.code === 'Digit' + x.tasta; });
  if (m) location.search = '?prezentare=1&sari=' + m.tasta;
  if (e.key === '?') document.getElementById('ajutor-prezentare').hidden = !document.getElementById('ajutor-prezentare').hidden;
}

function pregatestePrezentarea() {
  if (!PREZENTARE) return;
  document.body.classList.add('prezentare');
  const ajutor = document.createElement('div');
  ajutor.id = 'ajutor-prezentare';
  ajutor.hidden = true;
  ajutor.innerHTML = MOMENTE_DEMO.map(function (m) { return '<div>Shift+' + m.tasta + '  ' + m.nume + '</div>'; }).join('') + '<div>?  ascunde</div>';
  document.body.appendChild(ajutor);
  document.addEventListener('keydown', sariLaMoment);
  const m = MOMENTE_DEMO.find(function (x) { return String(x.tasta) === PARAMETRI.get('sari'); });
  if (m) deruleazaPana(m.min);
}

function actualizeazaViteze() {
  document.querySelectorAll('#viteze [data-viteza]').forEach(function (b) {
    b.classList.toggle('activ', Number(b.dataset.viteza) === Festival.timp.viteza);
  });
  const pauza = document.getElementById('pauza');
  pauza.disabled = Boolean(document.getElementById('start')); // bucla porneste abia la Start
  document.getElementById('reporneste').disabled = pauza.disabled;
  pauza.textContent = Festival.timp.pauza && !pauza.disabled ? 'Continua' : 'Pauza';
}

// Oameni reali, oameni/m2 si riscul maxim din jurul unui loc de pe harta
function statisticaZona(z) {
  const d = Festival.harta[z.loc], m = z.margine, Z = Festival.cfg.ZONA;
  const r = { x: d.x - m, y: d.y - m, w: d.w + 2 * m, h: d.h + 2 * m };
  const puncte = Festival.oameni.filter(function (om) { return inDreptunghi(om.x, om.y, r); }).length;
  const oameni = puncte * Festival.cfg.OAMENI_PE_PUNCT;
  let risc = 0;
  Festival.zone.forEach(function (rand, ri) {
    rand.forEach(function (c, ci) { if (inDreptunghi(ci * Z + Z / 2, ri * Z + Z / 2, r)) risc = Math.max(risc, c.scor); });
  });
  return { oameni: oameni, densitate: oameni / (r.w * r.h * Math.pow(Festival.cfg.SCARA, 2)), risc: Math.round(risc) };
}

function sageata(acum, inainte) {
  if (inainte === undefined || Math.abs(acum - inainte) < PRAG_TENDINTA) return '→';
  return acum > inainte ? '↑' : '↓';
}

function actualizeazaZone() {
  const stat = ZONE_URMARITE.map(statisticaZona);
  stat.forEach(function (s, i) {
    document.getElementById('zona-' + i).textContent = Math.round(s.oameni).toLocaleString('ro-RO') + ' oameni · ' +
      s.densitate.toFixed(1) + '/m2 ' + sageata(s.densitate, masuratoareZone.densitati[i]);
    const el = document.getElementById('risc-zona-' + i);
    el.textContent = 'Risc ' + s.risc;
    el.className = 'numar risc-' + (s.risc > PRAG_ROSU ? 'rosu' : s.risc >= PRAG_GALBEN ? 'galben' : 'verde');
  });
  if (Festival.timp.min - masuratoareZone.min < PERIOADA_TENDINTA) return;
  masuratoareZone.min = Festival.timp.min;
  masuratoareZone.densitati = stat.map(function (s) { return s.densitate; });
}

// Trimite un semnal spre telefonul juriului si ecranul scenei; fara net, demo-ul merge mai departe
function trimiteSemnal(cheie, mesaj, subiect) {
  if (semnaleTrimise[cheie] || document.getElementById('start')) return; // dupa Start, o singura data
  semnaleTrimise[cheie] = true;
  if (canalLocal) canalLocal.postMessage(mesaj);
  posteaza(subiect || SUBIECT_NTFY, mesaj, INCERCARI_SEMNAL);
}

// ntfy respinge (429) cand trimitem des: reincercam, ca alerta sa ajunga totusi pe telefon
function posteaza(url, mesaj, ramase) {
  fetch(url, { method: 'POST', body: mesaj })
    .then(function (r) { if (!r.ok) throw new Error(r.status); })
    .catch(function () { if (ramase > 1) setTimeout(function () { posteaza(url, mesaj, ramase - 1); }, PAUZA_REINCERCARE_MS); });
}

function zonaLanga(x, y) {
  const aproape = ZONE_URMARITE.map(function (z) {
    const d = Festival.harta[z.loc];
    return { nume: z.nume, dist: Math.hypot(d.x + d.w / 2 - x, d.y + d.h / 2 - y) };
  }).sort(function (a, b) { return a.dist - b.dist; })[0];
  return aproape.nume;
}

// Raspunsurile echipajului (accept / ajuns / preluat) ajung in jurnal si in Monitorizare
let ascultaDeja = false;
function ascultaEchipaj() {
  if (ascultaDeja || !window.EventSource) return;
  ascultaDeja = true; // conexiunea porneste abia la prima misiune
  new EventSource(SUBIECT_ECHIPAJ + '/sse').onmessage = function (e) {
    let date = null;
    try { date = JSON.parse(e.data); } catch (err) { return; }
    const text = date && date.event === 'message' && RASPUNSURI_ECHIPAJ[date.message];
    if (!text) return;
    raspunsEchipaj = 'SMURD 1 ' + text;
    Festival.log(raspunsEchipaj + ' (telefon)');
  };
}

function zonaCeaMaiFierbinte() {
  const stat = ZONE_URMARITE.map(statisticaZona);
  return ZONE_URMARITE[stat.reduce(function (iMax, s, i) { return s.risc > stat[iMax].risc ? i : iMax; }, 0)].nume;
}

// Coordonatele GPS ale dronei de deasupra persoanei (doar pe harta 3D, unde exista window.Harta), pentru dispeceratul de pe telefon
function coordonateDrona(a) {
  const d = Festival.drone.find(function (x) { return x.id === a.dronaId; }) || a;
  if (!window.Harta) return {};
  const p = window.Harta.metriInLngLat(d.x, d.y);
  return { lat: Number(p[1].toFixed(ZECIMALE_GPS)), lng: Number(p[0].toFixed(ZECIMALE_GPS)) };
}

function trimiteSemnale() {
  if (Festival.turnuri.some(function (t) { return t.pornit; })) { const zona = zonaCeaMaiFierbinte(); trimiteSemnal('caldura-' + zona, 'caldura:' + zona); }
  Festival.alerte.forEach(function (a) {
    if (a.tip === 'densitate' && a.stare === 'nou') trimiteSemnal('culoar-' + a.id, 'culoar');
    if (a.tip === 'cazut' && a.stare === 'confirmat' && !document.getElementById('start')) ascultaEchipaj();
    if (a.tip === 'cazut' && a.stare === 'confirmat') trimiteSemnal('misiune-' + a.id, 'misiune:' + zonaLanga(a.x, a.y) + ':' + Math.round(a.x) + ':' + Math.round(a.y), SUBIECT_ECHIPAJ);
    // telefonul suna abia dupa ce operatorul a confirmat
    if (a.tip === 'cazut' && a.stare === 'confirmat') trimiteSemnal('cazut-' + a.id, JSON.stringify(Object.assign({ tip: 'cazut', id: a.id, dronaId: a.dronaId, incredere: a.incredere }, coordonateDrona(a))));
  });
}

function actualizeazaPanou() {
  actualizeazaZone();
  trimiteSemnale();
  actualizeazaAntet();
  actualizeazaViteze();
  actualizeazaDronePanou();
  actualizeazaMediciPanou();
  actualizeazaProtocol();
  actualizeazaCarduri();
  document.getElementById('fara-alerte').hidden = actualizeazaMonitorizare() > 0;
  sunaApel();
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
  deseneazaHud();
  Festival.decor.legenda(ctxHarta);
  suna();
  actualizeazaPanou();
}

construiesteAntet();
construiesteButoaneHarta();
construiestePanou();
pregatestePrezentarea();
potrivesteHarta();
Festival.deseneaza = deseneazaTot;
deseneazaTot();
