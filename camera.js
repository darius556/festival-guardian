// camera.js: cele 4 vederi (Ansamblu, Urmarire, Vedere drona, Termic) cu tranzitii line.
// Citeste: drone, oameni, alerte, cfg. Scrie: Festival.camera.
// dispecerat.js: Festival.camera.aplica(ctx) inainte de harta, Festival.camera.gata(ctx) dupa drone.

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

Festival.camera = {
  vedere: 'ansamblu',            // 'ansamblu' | 'urmarire' | 'drona' | 'liber' (rotita + tras cu mouse-ul)
  liber: { x: Festival.cfg.W / 2, y: Festival.cfg.H / 2, zoom: 1, unghi: 0 },
  dronaId: DRONA_IMPLICITA,
  termic: false,
  acum: { x: Festival.cfg.W / 2, y: Festival.cfg.H / 2, zoom: 1, unghi: 0 },
  ultimaPozitie: {}
};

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

Festival.camera.aplica = function (ctx) {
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
};

Festival.camera.gata = function (ctx) {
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
};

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

// Pentru butoanele + / - / reset din panou (dispecerat.js)
Festival.camera.mareste = function (factor) {
  intraInLiber();
  Festival.camera.liber.zoom *= factor;
  limiteazaLiber();
};

Festival.camera.reseteaza = function () {
  Festival.camera.vedere = 'ansamblu';
};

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

const panzaHarta = document.getElementById('harta');
panzaHarta.addEventListener('wheel', zoomCuRotita, { passive: false });
panzaHarta.addEventListener('mousedown', function (e) { ultimMouse = pozitieMouse(e); });
panzaHarta.addEventListener('mousemove', trageHarta);
window.addEventListener('mouseup', function () { ultimMouse = null; });

document.addEventListener('keydown', function (e) {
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
});
