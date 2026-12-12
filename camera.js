// camera.js: cele 4 vederi (Ansamblu, Urmarire, Vedere drona, Termic) cu tranzitii line.
// Citeste: drone, oameni, alerte, cfg. Scrie: Festival.camera.
// dispecerat.js: Festival.camera.aplica(ctx) inainte de harta, Festival.camera.gata(ctx) dupa drone.

const NETEZIRE = 0.25;           // cat din drum face camera la fiecare desen (~0,8 s pana ajunge)
const ZOOM_URMARIRE = 2.5;
const ZOOM_DRONA = 4;
const DRONA_IMPLICITA = 'D1';
const RAZA_TERMIC = 3;           // m, pata calda a unui om in vederea termica
const CULOARE_TERMIC_FUNDAL = 'rgba(10,10,14,0.75)';
const CULOARE_TERMIC_OM = 'rgba(255,190,90,0.55)';
const AUTO = new URLSearchParams(location.search).get('auto') === '1';

Festival.camera = {
  vedere: 'ansamblu',            // 'ansamblu' | 'urmarire' | 'drona'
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
  if (cam.vedere === 'ansamblu' || !d) return { x: Festival.cfg.W / 2, y: Festival.cfg.H / 2, zoom: 1, unghi: 0 };
  if (cam.vedere === 'urmarire') return { x: d.x, y: d.y, zoom: ZOOM_URMARIRE, unghi: 0 };
  return { x: d.x, y: d.y, zoom: ZOOM_DRONA, unghi: directieDrona(d) };
}

// Unghiul merge pe drumul cel mai scurt (fara rotire de 350 de grade)
function apropieUnghi(acum, tinta) {
  const dif = Math.atan2(Math.sin(tinta - acum), Math.cos(tinta - acum));
  return acum + dif * NETEZIRE;
}

function regizorAuto() {
  const cam = Festival.camera;
  const deVerificat = Festival.alerte.find(function (a) { return a.stare === 'verificare' && a.dronaId; });
  if (deVerificat) { cam.vedere = 'drona'; cam.dronaId = deVerificat.dronaId; return; }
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
    Festival.oameni.forEach(function (om) {
      ctx.beginPath();
      ctx.arc(om.x * px, om.y * px, RAZA_TERMIC * px, 0, 2 * Math.PI);
      ctx.fill();
    });
  }
  ctx.restore();
};

document.addEventListener('keydown', function (e) {
  const cam = Festival.camera;
  if (e.key === '1') cam.vedere = 'ansamblu';
  if (e.key === '2') cam.vedere = 'urmarire';
  if (e.key === '3') cam.vedere = 'drona';
  if (e.key === 't' || e.key === 'T') cam.termic = !cam.termic;
  if (e.key === 'd' || e.key === 'D') {
    const ids = Festival.drone.map(function (d) { return d.id; });
    cam.dronaId = ids[(ids.indexOf(cam.dronaId) + 1) % ids.length];
  }
});
