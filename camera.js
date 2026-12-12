// camera.js: (1) cele 4 vederi ale hartii (Ansamblu, Urmarire, Vedere drona, Termic) cu tranzitii line;
// (2) livestream-ul dronei din cardul de alerta si de pe telefon: Termic (paleta ironbow) / Optic, HUD de drona, zoom lent pe persoana.
// Citeste: drone, oameni, alerte, docuri, timp, cfg. Scrie: Festival.camera, Festival.pornesteLivestream(canvas, { alerta }).
// dispecerat.js: Festival.camera.aplica(ctx) inainte de harta, Festival.camera.gata(ctx) dupa drone. Se incarca si fara simulare (telefon.html).

const NETEZIRE = 0.25;           // cat din drum face camera la fiecare desen (~0,8 s pana ajunge)
const ZOOM_URMARIRE = 2.5;
const ZOOM_DRONA = 4;
const DRONA_IMPLICITA = 'D1';
const ZOOM_MIN = 1;
const ZOOM_MAX = 8;
const PAS_ROTITA = 1.15;         // cat mareste o rotire de rotita
const RAZA_TERMIC = 1.2;         // m, pata calda a unui om in vederea termica (mica: 1.500 de puncte)
const CULOARE_TERMIC_FUNDAL = 'rgba(10,10,14,0.8)';
const CULOARE_TERMIC_OM = 'rgba(255,150,60,0.35)'; // petele se aduna: unde e aglomerat, straluceste mai tare
const AUTO = new URLSearchParams(location.search).get('auto') === '1';
const ASTEPTARE_AUTO = 3000;     // ms: in ?auto=1 operatorul "apasa" singur la 3 s dupa card (pentru video)

// Livestream (distante in metri reali, nu de harta)
const LIVE_FPS = 30;                     // cadre pe secunda, maxim: cat un stream video obisnuit, fara sa incarce laptopul
const LIVE_ZOOM_MS = 3000;               // zoom-ul lent pe persoana dureaza 3 s
const LIVE_LATIME_START = 60;            // m vazuti pe latime la inceput (cadru larg, ca sa se vada unde e)
const LIVE_LATIME_FINAL = 18;            // m vazuti dupa zoom: persoana ocupa ~1/10 din latime
const LIVE_LATIME_PANZA = 640;           // px: panza din card (CSS o micsoreaza; HUD-ul ramane clar)
const LIVE_INALTIME_PANZA = 400;
const LIVE_LATIME_TERMIC = 240;          // px pe latime ai imaginii termice: mai putin decat 640x512 al camerei reale, ca petele sa fie moi si desenul rapid
const LIVE_OAMENI_PE_PUNCT = 5;          // oameni desenati pentru un punct al multimii (un punct = ~66 de oameni; 5 ajung pentru aspect)
const LIVE_PUNCTE_TELEFON = 140;        // puncte de multime inventate pe telefon.html (fara simulare): multimea mai deasa spre scena (sus)
const LIVE_OAMENI_MAX = 600;             // plafon de desen pe cadru
const LIVE_RASPANDIRE = 2.5;             // m: cat de imprastiati sunt oamenii unui punct
const LIVE_LOC_LIBER = 1.5;              // m: oamenii se dau inapoi din jurul persoanei cazute
const LIVE_LEGANARE = 0.15;              // m: cat se misca pe loc un om in picioare
const RAZA_OM_DE_SUS = 0.35;             // m: un om vazut de sus (cap + umeri)
const LUNGIME_CORP = 1.7;                // m: persoana culcata
const LATIME_CORP = 0.45;                // m
const RAZA_CAP_LIVE = 0.12;                   // m
const TEMP_SOL = 0.1;                    // 0-1 pe paleta: solul e mai rece decat oamenii (seara, iarba/pamant)
const TEMP_VARIATIE_SOL = 0.04;          // pete mai calde / mai reci pe sol
const TEMP_OM = 0.74;                    // corp imbracat vazut de sus
const TEMP_CAZUT = 0.92;                 // persoana culcata: tot corpul spre camera, deci cea mai calda pata
const TEMP_CAP = 1;                      // capul descoperit e cel mai cald punct
const GRAUNTE_TERMIC = 0.05;             // zgomotul senzorului termic, pe paleta 0-1
const GRAUNTE_OPTIC = 0.07;              // opacitatea zgomotului peste imaginea optica
const DERIVA_M = 0.4;                    // m: camera deriva lent (vant, stabilizator)
const DERIVA_GRADE = 0.6;                // grade de rotatie lenta a imaginii
const TREMUR_PX = 0.8;                   // px: tremur mic de la cadru la cadru
const MARIRE_MARGINI = 1.04;             // imaginea termica e putin mai mare ca panza, ca rotatia sa nu arate marginile
const PALETA_IRONBOW = [[0, 0, 0, 0], [0.3, 70, 10, 125], [0.55, 235, 95, 25], [0.8, 255, 215, 45], [1, 255, 255, 255]]; // negru-violet-portocaliu-galben-alb
const CULOARE_SOL_OPTIC = '#5d6b43';     // iarba calcata, vazuta de sus ziua
const CULORI_HAINE = ['#2b3a67', '#b23a48', '#e0e0e0', '#1f1f1f', '#3f7d58', '#d9a441', '#6b4c9a', '#4a90c2'];
const CULOARE_PIELE_LIVE = '#c99a7a';
const CULOARE_HUD = 'rgba(255,255,255,0.92)';
const CULOARE_REC = '#ff3b30';
const LIVE_IMPLICIT = { altitudine: 15, baterie: 76, directie: 245, incredere: 0.82, dronaId: 'D2' }; // telefon.html fara simulare

// ---------- Vederile hartii ----------

function dronaUrmarita() {
  return Festival.drone.find(function (d) { return d.id === Festival.camera.dronaId; });
}

// Directia de zbor din ultimele doua pozitii (dronele nu au camp de directie)
function directieDrona(d) {
  const ult = Festival.camera.ultimaPozitie[d.id];
  Festival.camera.ultimaPozitie[d.id] = { x: d.x, y: d.y, unghi: ult ? ult.unghi : 0 };
  if (!ult || Math.hypot(d.x - ult.x, d.y - ult.y) < 0.01) return Festival.camera.ultimaPozitie[d.id].unghi;
  Festival.camera.ultimaPozitie[d.id].unghi = Math.atan2(d.y - ult.y, d.x - ult.x) + Math.PI / 2;
  return Festival.camera.ultimaPozitie[d.id].unghi;
}

function tintaCamera() {
  const cam = Festival.camera;
  const d = dronaUrmarita();
  if (cam.vedere === 'liber') return cam.liber;
  if (cam.vedere === 'ansamblu' || !d) return { x: Festival.cfg.W / 2, y: Festival.cfg.H / 2, zoom: 1, unghi: 0 };
  if (cam.vedere === 'urmarire') return { x: d.x, y: d.y, zoom: ZOOM_URMARIRE, unghi: 0 };
  return { x: d.x, y: d.y, zoom: ZOOM_DRONA, unghi: directieDrona(d) };
}

// Unghiul merge pe drumul cel mai scurt (fara rotire de 350 de grade)
function apropieUnghi(acum, tinta) {
  const dif = Math.atan2(Math.sin(tinta - acum), Math.cos(tinta - acum));
  return acum + dif * NETEZIRE;
}

// ?auto=1: alarma falsa pentru omul care doar doarme, Confirma pentru restul
function operatorAuto() {
  Festival.alerte.forEach(function (a) {
    if (a.stare !== 'verificare' || Festival.timp.pauza) return;
    a.asteptareAuto = (a.asteptareAuto || 0) + 1000 / PASI_PE_SECUNDA; // numaram doar cat timp nu e pauza
    if (a.asteptareAuto < ASTEPTARE_AUTO) return;
    const om = Festival.oameni[a.omId];
    a.stare = om && om.tip === 'fals' ? 'fals' : 'confirmat';
    a.tConfirmat = Festival.timp.min;
    Festival.log(a.stare === 'fals' ? 'Operator (auto): Alarma falsa' : 'Operator (auto): Confirma, echipaj SMURD trimis');
  });
}

function regizorAuto() {
  const cam = Festival.camera;
  operatorAuto();
  const deVerificat = Festival.alerte.find(function (a) { return a.stare === 'verificare' && a.dronaId; });
  if (deVerificat && !deVerificat.focusatDeCamera) { deVerificat.focusatDeCamera = true; cam.vedere = 'drona'; cam.dronaId = deVerificat.dronaId; return; }
  const terminata = Festival.alerte.some(function (a) { return (a.stare === 'fals' || a.stare === 'rezolvat') && !a.vazutDeCamera && (a.vazutDeCamera = true); });
  if (terminata) cam.vedere = 'ansamblu';
}

function aplicaCamera(ctx) {
  if (AUTO) regizorAuto();
  const a = Festival.camera.acum;
  const t = tintaCamera();
  const px = Festival.cfg.PX;
  a.x += (t.x - a.x) * NETEZIRE;
  a.y += (t.y - a.y) * NETEZIRE;
  a.zoom += (t.zoom - a.zoom) * NETEZIRE;
  a.unghi = apropieUnghi(a.unghi, t.unghi);
  ctx.save();
  ctx.translate(Festival.cfg.W * px / 2, Festival.cfg.H * px / 2);
  ctx.rotate(-a.unghi);
  ctx.scale(a.zoom, a.zoom);
  ctx.translate(-a.x * px, -a.y * px);
}

function terminaCamera(ctx) {
  const px = Festival.cfg.PX;
  if (Festival.camera.termic) {
    ctx.fillStyle = CULOARE_TERMIC_FUNDAL;
    ctx.fillRect(0, 0, Festival.cfg.W * px, Festival.cfg.H * px);
    ctx.fillStyle = CULOARE_TERMIC_OM;
    ctx.globalCompositeOperation = 'lighter';
    Festival.oameni.forEach(function (om) {
      ctx.beginPath();
      ctx.arc(om.x * px, om.y * px, RAZA_TERMIC * px, 0, 2 * Math.PI);
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

// Punctul de pe harta (in px de canvas) aflat sub mouse
function pozitieMouse(e) {
  const panza = e.target;
  const box = panza.getBoundingClientRect();
  return { x: (e.clientX - box.left) * panza.width / box.width, y: (e.clientY - box.top) * panza.height / box.height };
}

function intraInLiber() {
  const cam = Festival.camera;
  if (cam.vedere === 'liber') return;
  cam.liber = { x: cam.acum.x, y: cam.acum.y, zoom: cam.acum.zoom, unghi: 0 };
  cam.vedere = 'liber';
}

function limiteazaLiber() {
  const l = Festival.camera.liber;
  l.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, l.zoom));
  l.x = Math.max(0, Math.min(Festival.cfg.W, l.x));
  l.y = Math.max(0, Math.min(Festival.cfg.H, l.y));
}

// Rotita: zoom spre punctul de sub mouse
function zoomCuRotita(e) {
  e.preventDefault();
  intraInLiber();
  const l = Festival.camera.liber;
  const px = Festival.cfg.PX;
  const m = pozitieMouse(e);
  const dx = (m.x - Festival.cfg.W * px / 2) / px;
  const dy = (m.y - Festival.cfg.H * px / 2) / px;
  const zoomNou = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, l.zoom * (e.deltaY < 0 ? PAS_ROTITA : 1 / PAS_ROTITA)));
  l.x += dx / l.zoom - dx / zoomNou;
  l.y += dy / l.zoom - dy / zoomNou;
  l.zoom = zoomNou;
  limiteazaLiber();
}

let ultimMouse = null;

function trageHarta(e) {
  if (!ultimMouse) return;
  intraInLiber();
  const m = pozitieMouse(e);
  const l = Festival.camera.liber;
  l.x -= (m.x - ultimMouse.x) / (l.zoom * Festival.cfg.PX);
  l.y -= (m.y - ultimMouse.y) / (l.zoom * Festival.cfg.PX);
  ultimMouse = m;
  limiteazaLiber();
}

function tastaCamera(e) {
  const cam = Festival.camera;
  if (document.querySelector('.apel')) return; // cat suna apelul, tastele nu misca harta din spate
  if (e.key === '1') cam.vedere = 'ansamblu';
  if (e.key === '2') cam.vedere = 'urmarire';
  if (e.key === '3') cam.vedere = 'drona';
  if (e.key === 't' || e.key === 'T') cam.termic = !cam.termic;
  if (e.key === 'd' || e.key === 'D') {
    const ids = Festival.drone.map(function (d) { return d.id; });
    cam.dronaId = ids[(ids.indexOf(cam.dronaId) + 1) % ids.length];
  }
}

function pornesteCameraHarta() {
  Festival.camera = {
    vedere: 'ansamblu',            // 'ansamblu' | 'urmarire' | 'drona' | 'liber' (rotita + tras cu mouse-ul)
    liber: { x: Festival.cfg.W / 2, y: Festival.cfg.H / 2, zoom: 1, unghi: 0 },
    dronaId: DRONA_IMPLICITA,
    termic: false,
    acum: { x: Festival.cfg.W / 2, y: Festival.cfg.H / 2, zoom: 1, unghi: 0 },
    ultimaPozitie: {},
    aplica: aplicaCamera,
    gata: terminaCamera,
    mareste: function (factor) { // butoanele + / - din panou (dispecerat.js)
      intraInLiber();
      Festival.camera.liber.zoom *= factor;
      limiteazaLiber();
    },
    reseteaza: function () { Festival.camera.vedere = 'ansamblu'; }
  };
  const panzaHarta = document.getElementById('harta');
  panzaHarta.addEventListener('wheel', zoomCuRotita, { passive: false });
  panzaHarta.addEventListener('mousedown', function (e) { ultimMouse = pozitieMouse(e); });
  panzaHarta.addEventListener('mousemove', trageHarta);
  window.addEventListener('mouseup', function () { ultimMouse = null; });
  document.addEventListener('keydown', tastaCamera);
}

// ---------- Livestream drona: scena ----------

// Numar pseudo-aleator stabil 0..1 pentru un indice (fara Festival.rand, ca simularea sa ramana identica)
function aleatorStabil(n) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

// Oamenii din jurul persoanei, in metri reali fata de ea: din multimea simulata sau, pe telefon, o multime inventata stabila
function oameniInJur(alerta, t) {
  const scara = Festival.cfg ? Festival.cfg.SCARA : 1;
  const puncte = Festival.oameni && alerta.x !== undefined
    ? Festival.oameni.filter(function (om) { return om.id !== alerta.omId; }).map(function (om) { return { id: om.id, x: (om.x - alerta.x) * scara, y: (om.y - alerta.y) * scara }; })
    : Array.from({ length: LIVE_PUNCTE_TELEFON }, function (_, i) { return { id: i, x: (aleatorStabil(i) - 0.5) * LIVE_LATIME_START, y: (aleatorStabil(i + 500) - 0.35) * LIVE_LATIME_START * 0.7 }; });
  const oameni = [];
  puncte.forEach(function (p) {
    if (Math.hypot(p.x, p.y) > LIVE_LATIME_START || oameni.length >= LIVE_OAMENI_MAX) return;
    for (let k = 0; k < LIVE_OAMENI_PE_PUNCT; k++) {
      const n = p.id * LIVE_OAMENI_PE_PUNCT + k;
      const x = p.x + (aleatorStabil(n) - 0.5) * 2 * LIVE_RASPANDIRE + Math.sin(t / 900 + n) * LIVE_LEGANARE;
      const y = p.y + (aleatorStabil(n + 7777) - 0.5) * 2 * LIVE_RASPANDIRE + Math.cos(t / 1100 + n) * LIVE_LEGANARE;
      if (Math.hypot(x, y) > LIVE_LOC_LIBER) oameni.push({ x: x, y: y, n: n });
    }
  });
  return oameni;
}

// Ce vede camera acum: latimea cadrului (zoom lent in primele 3 s), deriva lenta + tremur, unghiul corpului
function cadruCamera(stare, t) {
  const p = Math.min(1, (t - stare.start) / LIVE_ZOOM_MS);
  const lin = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // incepe si se opreste lin
  return {
    latime: (LIVE_LATIME_START + (LIVE_LATIME_FINAL - LIVE_LATIME_START) * lin) / (stare.zoom || 1), // stare.zoom: zoom-ul operatorului (investigatie.js), HUD-ul ramane fix
    cx: Math.sin(t / 2300) * DERIVA_M + Math.sin(t / 830) * DERIVA_M * 0.3,
    cy: Math.cos(t / 2900) * DERIVA_M + Math.sin(t / 970) * DERIVA_M * 0.3,
    unghi: Math.sin(t / 3700) * DERIVA_GRADE * Math.PI / 180,
    tremurX: (Math.random() - 0.5) * 2 * TREMUR_PX,
    tremurY: (Math.random() - 0.5) * 2 * TREMUR_PX
  };
}

// Datele dronei pentru HUD: altitudine si baterie din drona.js, directia din miscare (sau de la doc spre persoana)
function datePentruHud(stare) {
  const a = stare.alerta;
  const drona = Festival.drone && Festival.drone.find(function (d) { return d.id === a.dronaId; });
  if (!drona) return { altitudine: LIVE_IMPLICIT.altitudine, baterie: LIVE_IMPLICIT.baterie, directie: LIVE_IMPLICIT.directie, incredere: a.incredere || LIVE_IMPLICIT.incredere, dronaId: a.dronaId || LIVE_IMPLICIT.dronaId };
  const ultim = stare.ultimaPozitie;
  if (!ultim) {
    const doc = Festival.docuri.find(function (d) { return d.dronaId === drona.id; });
    stare.directie = doc ? Math.atan2(a.x - doc.x, doc.y - a.y) * 180 / Math.PI : 0;
  } else if (Math.hypot(drona.x - ultim.x, drona.y - ultim.y) > 0.01) {
    stare.directie = Math.atan2(drona.x - ultim.x, ultim.y - drona.y) * 180 / Math.PI;
  }
  stare.ultimaPozitie = { x: drona.x, y: drona.y };
  return { altitudine: drona.altitudine, baterie: drona.baterie, directie: (stare.directie + 360) % 360, incredere: a.incredere, dronaId: drona.id };
}

// ---------- Livestream: imaginea termica ----------

function tabelPaleta() {
  const tabel = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let k = 0;
    while (k < PALETA_IRONBOW.length - 2 && v > PALETA_IRONBOW[k + 1][0]) k++;
    const a = PALETA_IRONBOW[k];
    const b = PALETA_IRONBOW[k + 1];
    const f = (v - a[0]) / (b[0] - a[0]);
    for (let c = 1; c <= 3; c++) tabel[i * 3 + c - 1] = a[c] + (b[c] - a[c]) * f;
  }
  return tabel;
}

// Solul: rece, cu pete usor mai calde care se misca odata cu camera
function umpleSol(caldura, w, h, cadru, metriPePx) {
  for (let y = 0; y < h; y++) {
    const wy = (y - h / 2) * metriPePx + cadru.cy;
    for (let x = 0; x < w; x++) {
      const wx = (x - w / 2) * metriPePx + cadru.cx;
      caldura[y * w + x] = TEMP_SOL + TEMP_VARIATIE_SOL * Math.sin(wx * 0.37 + Math.cos(wy * 0.21)) * Math.cos(wy * 0.29);
    }
  }
}

// O pata calda (eliptica, rotita); se pastreaza maximul, ca oamenii alaturati sa ramana pete distincte
function adaugaPata(caldura, w, h, pata) {
  const raza = Math.max(pata.rx, pata.ry) * 2.5;
  const cos = Math.cos(pata.unghi);
  const sin = Math.sin(pata.unghi);
  for (let y = Math.max(0, Math.floor(pata.y - raza)); y <= Math.min(h - 1, Math.ceil(pata.y + raza)); y++) {
    for (let x = Math.max(0, Math.floor(pata.x - raza)); x <= Math.min(w - 1, Math.ceil(pata.x + raza)); x++) {
      const u = ((x - pata.x) * cos + (y - pata.y) * sin) / pata.rx;
      const v = (-(x - pata.x) * sin + (y - pata.y) * cos) / pata.ry;
      const valoare = pata.temp * Math.exp(-(u * u + v * v) * 1.5);
      if (valoare > caldura[y * w + x]) caldura[y * w + x] = valoare;
    }
  }
}

function deseneazaTermic(stare, cadru, oameni) {
  const w = stare.termic.width;
  const h = stare.termic.height;
  const metriPePx = cadru.latime / w;
  const caldura = stare.caldura;
  const ecran = function (p) { return { x: (p.x - cadru.cx) / metriPePx + w / 2, y: (p.y - cadru.cy) / metriPePx + h / 2 }; };
  umpleSol(caldura, w, h, cadru, metriPePx);
  const razaOm = RAZA_OM_DE_SUS / metriPePx;
  oameni.forEach(function (om) {
    const e = ecran(om);
    adaugaPata(caldura, w, h, { x: e.x, y: e.y, rx: razaOm, ry: razaOm, unghi: 0, temp: TEMP_OM + (aleatorStabil(om.n) - 0.5) * 0.12 });
  });
  const corp = ecran({ x: 0, y: 0 });
  adaugaPata(caldura, w, h, { x: corp.x, y: corp.y, rx: LUNGIME_CORP / 2 / metriPePx, ry: LATIME_CORP / 2 / metriPePx, unghi: stare.unghiCorp, temp: TEMP_CAZUT });
  const cap = LUNGIME_CORP / 2 / metriPePx;
  adaugaPata(caldura, w, h, { x: corp.x + Math.cos(stare.unghiCorp) * cap, y: corp.y + Math.sin(stare.unghiCorp) * cap, rx: RAZA_CAP_LIVE / metriPePx * 1.4, ry: RAZA_CAP_LIVE / metriPePx * 1.4, unghi: 0, temp: TEMP_CAP });
  const pixeli = stare.imagine.data;
  for (let i = 0; i < caldura.length; i++) {
    const v = Math.max(0, Math.min(255, Math.round((caldura[i] + (Math.random() - 0.5) * GRAUNTE_TERMIC) * 255)));
    pixeli[i * 4] = stare.paleta[v * 3];
    pixeli[i * 4 + 1] = stare.paleta[v * 3 + 1];
    pixeli[i * 4 + 2] = stare.paleta[v * 3 + 2];
    pixeli[i * 4 + 3] = 255;
  }
  stare.termic.getContext('2d').putImageData(stare.imagine, 0, 0);
  pozeazaImagine(stare, cadru, function (ctx, W, H) { ctx.drawImage(stare.termic, -W / 2, -H / 2, W, H); });
}

// Pe panza, imaginea e putin mai mare decat cadrul (MARIRE_MARGINI), la fel in Termic si Optic
function pixeliPeMetru(stare, cadru) {
  return stare.panza.width * MARIRE_MARGINI / cadru.latime;
}

// Imaginea (termica sau optica) se roteste si tremura putin, centrata pe panza
function pozeazaImagine(stare, cadru, deseneaza) {
  const ctx = stare.ctx;
  const W = stare.panza.width;
  const H = stare.panza.height;
  ctx.save();
  ctx.translate(W / 2 + cadru.tremurX, H / 2 + cadru.tremurY);
  ctx.rotate(cadru.unghi);
  deseneaza(ctx, W * MARIRE_MARGINI, H * MARIRE_MARGINI);
  ctx.restore();
}

// ---------- Livestream: imaginea optica ----------

function zgomotOptic() {
  const panza = document.createElement('canvas');
  panza.width = 128;
  panza.height = 128;
  const ctx = panza.getContext('2d');
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return panza;
}

function deseneazaOptic(stare, cadru, oameni) {
  pozeazaImagine(stare, cadru, function (ctx, W, H) {
    const pxPeMetru = pixeliPeMetru(stare, cadru);
    ctx.fillStyle = CULOARE_SOL_OPTIC;
    ctx.fillRect(-W / 2, -H / 2, W, H);
    ctx.save();
    ctx.scale(pxPeMetru, pxPeMetru);
    ctx.translate(-cadru.cx, -cadru.cy);
    oameni.forEach(function (om) {
      ctx.fillStyle = CULORI_HAINE[Math.floor(aleatorStabil(om.n + 3) * CULORI_HAINE.length)];
      ctx.beginPath();
      ctx.ellipse(om.x, om.y, RAZA_OM_DE_SUS, RAZA_OM_DE_SUS * 0.7, aleatorStabil(om.n) * Math.PI, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = CULOARE_PIELE_LIVE;
      ctx.beginPath();
      ctx.arc(om.x, om.y, RAZA_CAP_LIVE, 0, 2 * Math.PI);
      ctx.fill();
    });
    deseneazaCorpOptic(ctx, stare.unghiCorp);
    ctx.restore();
  });
  graunteOptic(stare);
}

// Zgomot de senzor peste imaginea optica, mutat aleator la fiecare cadru
function graunteOptic(stare) {
  const ctx = stare.ctx;
  ctx.globalAlpha = GRAUNTE_OPTIC;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(stare.zgomot, 'repeat');
  ctx.save();
  ctx.translate(Math.random() * 128, Math.random() * 128);
  ctx.fillRect(-128, -128, stare.panza.width + 256, stare.panza.height + 256);
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

// Persoana culcata: corp alungit + cap la un capat, in coordonate de metri
function deseneazaCorpOptic(ctx, unghi) {
  ctx.save();
  ctx.rotate(unghi);
  ctx.fillStyle = CULORI_HAINE[0];
  ctx.beginPath();
  ctx.ellipse(0, 0, LUNGIME_CORP / 2, LATIME_CORP / 2, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = CULOARE_PIELE_LIVE;
  ctx.beginPath();
  ctx.arc(LUNGIME_CORP / 2, 0, RAZA_CAP_LIVE * 1.3, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
}

// ---------- Livestream: HUD ----------

function textHud(ctx, text, x, y, aliniere) {
  ctx.textAlign = aliniere || 'left';
  ctx.fillText(text, x, y);
}

function ceasLive() {
  const minute = Festival.timp ? Festival.timp.min : (Date.now() / 60000 - new Date().getTimezoneOffset()) % 1440;
  const secunde = Math.floor(minute * 60);
  return [Math.floor(secunde / 3600) % 24, Math.floor(secunde / 60) % 60, secunde % 60].map(function (n) { return String(n).padStart(2, '0'); }).join(':');
}

// Banda de directie sus: gradatii la 10 grade, cifra la 30, valoarea in mijloc
function benzaDirectie(ctx, s, directie, W) {
  const latime = 160 * s;
  const pePas = 9 * s;
  const y = 18 * s;
  for (let g = Math.ceil((directie - 90) / 10) * 10; g <= directie + 90; g += 10) {
    const x = W / 2 + (g - directie) / 10 * pePas;
    if (Math.abs(x - W / 2) > latime / 2) continue;
    const major = ((g % 30) + 30) % 30 === 0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + (major ? 7 : 4) * s);
    ctx.stroke();
    if (major) textHud(ctx, String(((g % 360) + 360) % 360), x, y + 17 * s, 'center');
  }
  ctx.beginPath();
  ctx.moveTo(W / 2 - 4 * s, y - 6 * s);
  ctx.lineTo(W / 2, y - 1 * s);
  ctx.lineTo(W / 2 + 4 * s, y - 6 * s);
  ctx.stroke();
  textHud(ctx, 'HDG ' + String(Math.round(directie) % 360).padStart(3, '0') + '\u00b0', W / 2, y + 30 * s, 'center');
}

function crucea(ctx, s, W, H) {
  const lung = 14 * s;
  const gol = 5 * s;
  ctx.beginPath();
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
    ctx.moveTo(W / 2 + d[0] * gol, H / 2 + d[1] * gol);
    ctx.lineTo(W / 2 + d[0] * (gol + lung), H / 2 + d[1] * (gol + lung));
  });
  ctx.stroke();
}

// Colturi de cadru (folosite si pentru cadrul ecranului, si pentru cutia din jurul persoanei)
function colturi(ctx, x, y, w, h, l) {
  ctx.beginPath();
  [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (c) {
    ctx.moveTo(c[0] + c[2] * l, c[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.lineTo(c[0], c[1] + c[3] * l);
  });
  ctx.stroke();
}

function bateriaHud(ctx, s, procent, x, y) {
  ctx.strokeRect(x - 22 * s, y - 8 * s, 18 * s, 9 * s);
  ctx.fillRect(x - 4 * s, y - 5.5 * s, 2 * s, 4 * s);
  ctx.fillRect(x - 21 * s, y - 7 * s, 16 * s * Math.max(0, Math.min(1, procent / 100)), 7 * s);
  textHud(ctx, Math.round(procent) + '%', x - 26 * s, y, 'right');
}

// Cutia de incredere urmareste persoana pe ecran (cu deriva si tremurul imaginii)
function cutiaPersoanei(ctx, s, stare, cadru, incredere) {
  const pxPeMetru = pixeliPeMetru(stare, cadru);
  const cos = Math.cos(cadru.unghi);
  const sin = Math.sin(cadru.unghi);
  const dx = -cadru.cx * pxPeMetru;
  const dy = -cadru.cy * pxPeMetru;
  const x = stare.panza.width / 2 + cadru.tremurX + dx * cos - dy * sin;
  const y = stare.panza.height / 2 + cadru.tremurY + dx * sin + dy * cos;
  const latura = Math.max(28 * s, LUNGIME_CORP * 1.4 * pxPeMetru);
  colturi(ctx, x - latura / 2, y - latura / 2, latura, latura, latura / 4);
  const eticheta = 'PERSOANA CULCATA ' + Math.round(incredere * 100) + '%';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x - latura / 2, y - latura / 2 - 15 * s, ctx.measureText(eticheta).width + 8 * s, 13 * s);
  ctx.fillStyle = CULOARE_HUD;
  textHud(ctx, eticheta, x - latura / 2 + 4 * s, y - latura / 2 - 5 * s);
}

function deseneazaHudLive(stare, cadru, t) {
  const ctx = stare.ctx;
  const W = stare.panza.width;
  const H = stare.panza.height;
  const s = W / 320;
  const date = datePentruHud(stare);
  ctx.strokeStyle = ctx.fillStyle = CULOARE_HUD;
  ctx.lineWidth = Math.max(1, 0.75 * s);
  ctx.font = Math.round(9 * s) + 'px ui-monospace, Menlo, Consolas, monospace';
  ctx.textBaseline = 'alphabetic';
  colturi(ctx, 10 * s, 10 * s, W - 20 * s, H - 20 * s, 14 * s);
  crucea(ctx, s, W, H);
  benzaDirectie(ctx, s, date.directie, W);
  textHud(ctx, 'ALT ' + Math.round(date.altitudine) + ' m', 18 * s, H / 2 + 3 * s);
  textHud(ctx, date.dronaId + '  ' + (stare.mod === 'termic' ? 'IR 640x512 IRONBOW' : 'EO') + '  x' + (LIVE_LATIME_START / cadru.latime).toFixed(1), 18 * s, H - 18 * s);
  textHud(ctx, ceasLive(), W - 18 * s, 50 * s, 'right');
  bateriaHud(ctx, s, date.baterie, W - 18 * s, H / 2 + 3 * s);
  if (Math.floor(t / 500) % 2 === 0) {
    ctx.fillStyle = CULOARE_REC;
    ctx.beginPath();
    ctx.arc(W - 46 * s, 34 * s, 3.5 * s, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = CULOARE_HUD;
  }
  textHud(ctx, 'REC', W - 18 * s, 37 * s, 'right');
  cutiaPersoanei(ctx, s, stare, cadru, date.incredere);
}

// ---------- Livestream: pornire (o singura functie, folosita de card si de telefon.html) ----------

if (typeof Festival === 'undefined') window.Festival = {}; // telefon.html incarca doar camera.js, fara simulare

function butonMod(stare) {
  const buton = document.createElement('button');
  buton.type = 'button';
  buton.style.cssText = 'position:absolute;right:8px;bottom:8px;padding:3px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.7);' +
    'background:rgba(0,0,0,.45);color:#fff;font:12px system-ui,sans-serif;cursor:pointer;z-index:2';
  const scrie = function () {
    buton.innerHTML = stare.mod === 'termic' ? '<b>Termic</b> / Optic' : 'Termic / <b>Optic</b>';
  };
  buton.addEventListener('click', function (e) {
    e.stopPropagation();
    stare.mod = stare.mod === 'termic' ? 'optic' : 'termic';
    scrie();
  });
  scrie();
  if (getComputedStyle(stare.panza.parentElement).position === 'static') stare.panza.parentElement.style.position = 'relative';
  stare.panza.parentElement.appendChild(buton);
  return buton;
}

function cadruLive(stare, t) {
  const cadru = cadruCamera(stare, t);
  const oameni = oameniInJur(stare.alerta, t);
  stare.ctx.fillStyle = '#000';
  stare.ctx.fillRect(0, 0, stare.panza.width, stare.panza.height);
  if (stare.mod === 'termic') deseneazaTermic(stare, cadru, oameni);
  else deseneazaOptic(stare, cadru, oameni);
  deseneazaHudLive(stare, cadru, t);
}

// canvas: panza unde se deseneaza; sursa.alerta: alerta 'cazut' (x, y, omId, dronaId, incredere) sau, fara simulare, doar { dronaId, incredere }.
// Ruleaza singur pana cand panza iese din pagina sau se apeleaza opreste().
Festival.pornesteLivestream = function (canvas, sursa) {
  const latimeTermic = LIVE_LATIME_TERMIC;
  const inaltimeTermic = Math.round(LIVE_LATIME_TERMIC * canvas.height / canvas.width);
  const termic = document.createElement('canvas');
  termic.width = latimeTermic;
  termic.height = inaltimeTermic;
  const alerta = (sursa && sursa.alerta) || {};
  const stare = {
    panza: canvas, ctx: canvas.getContext('2d'), alerta: alerta, mod: 'termic', start: performance.now(), oprit: false,
    termic: termic, caldura: new Float32Array(latimeTermic * inaltimeTermic), imagine: termic.getContext('2d').createImageData(latimeTermic, inaltimeTermic),
    paleta: tabelPaleta(), zgomot: zgomotOptic(), unghiCorp: aleatorStabil((alerta.omId || 1) + 0.5) * Math.PI, ultimaPozitie: null, directie: 0
  };
  const buton = butonMod(stare);
  let ultimCadru = 0;
  function bucla(t) {
    const video = canvas.parentElement && canvas.parentElement.querySelector('video');
    if (video && !video.hidden) canvas.hidden = true; // clipul Veo ia locul livestream-ului desenat
    if (stare.oprit || !canvas.isConnected || canvas.hidden) { buton.remove(); return; }
    requestAnimationFrame(bucla);
    if (t - ultimCadru < 1000 / LIVE_FPS - 1) return;
    ultimCadru = t;
    cadruLive(stare, t);
  }
  requestAnimationFrame(bucla);
  return { opreste: function () { stare.oprit = true; }, zoom: function (z) { stare.zoom = z; } };
};

// ---------- Livestream in cardul de alerta (fara modificari in dispecerat.js) ----------

// Cardul nu are id-ul alertei: il gasim dupa drona din titlu ("Drona D2")
function alertaCardului(card) {
  const text = card.querySelector('.apelant') ? card.querySelector('.apelant').textContent : '';
  const dinVerificare = Festival.alerte.filter(function (a) { return a.tip === 'cazut' && a.stare === 'verificare'; });
  return dinVerificare.find(function (a) { return text.indexOf(a.dronaId) >= 0; }) || dinVerificare[0];
}

// Canvasul vechi din card ramane ascuns (dispecerat.js nu mai deseneaza in el); al nostru se pune imediat dupa el
function ataseazaLaCard(live) {
  if (live.dataset.livestream) return;
  live.dataset.livestream = '1';
  const vechi = live.querySelector('canvas');
  const alerta = alertaCardului(live.closest('.apel'));
  if (!vechi || !alerta) return;
  const nou = document.createElement('canvas');
  nou.width = LIVE_LATIME_PANZA;
  nou.height = LIVE_INALTIME_PANZA;
  vechi.hidden = true;
  vechi.after(nou);
  Festival.pornesteLivestream(nou, { alerta: alerta });
}

function urmaresteCarduri() {
  new MutationObserver(function () {
    document.querySelectorAll('.apel .live').forEach(ataseazaLaCard);
  }).observe(document.body, { childList: true });
}

if (Festival.cfg) {
  pornesteCameraHarta();
  urmaresteCarduri();
}
