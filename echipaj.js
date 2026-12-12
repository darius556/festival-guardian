// echipaj.js: telefon independent pentru SMURD 1; mesaje ntfy si traseu simulat.
// Citeste window.FG.canal din comun.js; nu citeste/modifica window.Festival.
// Coordonatele sunt cele din lume.js (200 x 120, scara 3), nu GPS.
'use strict';

const CU_TEST = new URLSearchParams(location.search).get('test') === '1';
const HARTA = { w: 200, h: 120, scara: 3 }; // unitati harta -> metri
const BAZA = { x: 180, y: 106 }; // centrul cortului medical din lume.js
const VITEZA_MERS = 1.5; // metri pe secunda
const DURATA_TEST = 8; // secunde pentru deplasarea demonstrativa
const INTARZIERE_TEST = 1500; // ms inaintea alertei de test
const PULS_MS = 1400; // puls lent; fara flash rapid
const MARGINE = 30; // pixeli canvas
const CULORI = { albastru: '#2f80ed', rosu: '#e5484d', text: '#35465b' };
const MISIUNE_TEST = 'misiune:Bar dreapta:172:62';
const el = {};
['asteptare', 'misiune', 'titlu-stare', 'disponibil', 'ocupat', 'nota-stare',
  'conexiune', 'titlu-misiune', 'etapa', 'distanta', 'eta', 'navigatie', 'harta',
  'accept', 'ajuns', 'preluat', 'eroare', 'rezultat', 'test'].forEach(function (id) {
  el[id] = document.getElementById(id);
});
let disponibil = true;
let misiune = null;
let inAsteptare = null;
let stare = 'idle';
let trimite = false;
let pozitie = { x: BAZA.x, y: BAZA.y };

function seteazaDisponibil(valoare) {
  if (misiune) return;
  disponibil = valoare;
  el['titlu-stare'].textContent = 'Echipaj SMURD 1 - ' + (valoare ? 'Disponibil' : 'Ocupat');
  el.disponibil.setAttribute('aria-pressed', String(valoare));
  el.ocupat.setAttribute('aria-pressed', String(!valoare));
  el['nota-stare'].textContent = valoare ? 'Asteptam misiunea de la dispecerat.' : 'Misiunile primite asteapta pana devii disponibil.';
  if (valoare && inAsteptare) {
    const mesaj = inAsteptare;
    inAsteptare = null;
    primesteMisiune(mesaj);
  }
}

function parseazaMisiune(mesaj) {
  if (typeof mesaj !== 'string') return null;
  const parti = mesaj.trim().split(':');
  if (parti.length !== 4 || parti[0] !== 'misiune' || !parti[1].trim()) return null;
  if (!parti[2].trim() || !parti[3].trim()) return null;
  const x = Number(parti[2]), y = Number(parti[3]);
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > HARTA.w || y < 0 || y > HARTA.h) return null;
  return { zona: parti[1].trim(), x: x, y: y };
}

function primesteMisiune(mesaj) {
  const tinta = parseazaMisiune(mesaj);
  if (!tinta || misiune) return; // nu suprascrie interventia curenta
  if (!disponibil) {
    inAsteptare = mesaj;
    el['nota-stare'].textContent = 'Misiune in asteptare. Selecteaza Disponibil pentru a o vedea.';
    return;
  }
  misiune = tinta;
  misiune.start = { x: pozitie.x, y: pozitie.y };
  misiune.distanta = Math.hypot(tinta.x - pozitie.x, tinta.y - pozitie.y) * HARTA.scara;
  misiune.durata = CU_TEST ? DURATA_TEST : misiune.distanta / VITEZA_MERS;
  stare = 'oferta';
  el['titlu-misiune'].textContent = 'Persoana cazuta - Zona ' + tinta.zona;
  el.asteptare.hidden = true;
  el.misiune.hidden = false;
  el.test.hidden = true;
  el.rezultat.textContent = '';
  actualizeazaButoane();
  actualizeazaValori(misiune.distanta, misiune.durata);
  el['titlu-misiune'].focus();
}

function actualizeazaButoane() {
  el.accept.hidden = stare !== 'oferta';
  el.ajuns.hidden = stare === 'oferta';
  el.preluat.hidden = stare === 'oferta';
  el.accept.disabled = trimite;
  el.ajuns.disabled = trimite || stare !== 'drum';
  el.preluat.disabled = trimite || stare !== 'ajuns';
  el.navigatie.hidden = stare === 'oferta';
  el.etapa.textContent = stare === 'oferta' ? 'Misiune noua' : stare === 'drum' ? 'In drum spre pacient' : 'La pacient';
}

async function confirma(actiune, stareNecesara) {
  if (trimite || stare !== stareNecesara) return;
  trimite = true;
  el.eroare.hidden = true;
  actualizeazaButoane();
  try {
    const livrare = await window.FG.canal.publish('echipaj:' + actiune);
    avanseaza(actiune);
    const prefix = livrare.transport === 'test' ? 'Test local: ' :
      livrare.transport === 'local' ? 'Trimis doar intre taburi locale, fara confirmare la distanta: ' : 'Trimis: ';
    el.rezultat.textContent = prefix + 'echipaj:' + actiune;
  } catch (_) {
    el.eroare.textContent = 'Confirmarea nu a fost verificata. Verifica reteaua si apasa din nou.';
    el.eroare.hidden = false;
  } finally {
    trimite = false;
    actualizeazaButoane();
  }
}

function avanseaza(actiune) {
  if (actiune === 'accept') {
    stare = 'drum';
    misiune.pornire = Date.now();
    requestAnimationFrame(cadru);
  } else if (actiune === 'ajuns') {
    stare = 'ajuns';
    pozitie = { x: misiune.x, y: misiune.y };
    actualizeazaValori(0, 0);
  } else {
    stare = 'idle';
    misiune = null;
    el.misiune.hidden = true;
    el.asteptare.hidden = false;
    el.test.hidden = !CU_TEST;
    seteazaDisponibil(true);
    el.disponibil.focus();
  }
}

function actualizeazaValori(metri, secunde) {
  const total = Math.max(0, Math.ceil(secunde));
  el.distanta.textContent = Math.ceil(metri) + ' m';
  el.eta.textContent = Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

function conecteaza() {
  window.FG.canal.subscribe(primesteMisiune, function (stareCanal) {
    el.conexiune.textContent = stareCanal === 'test' ? 'Mod test local - fara dispecerat' :
      stareCanal === 'conectat' ? 'Conectat la dispecerat' : 'Conexiune intrerupta. Canal local activ; reconectare...';
  });
  if (CU_TEST) {
    el.test.hidden = false;
    setTimeout(function () { window.FG.canal.publish(MISIUNE_TEST); }, INTARZIERE_TEST);
  }
}

el.disponibil.addEventListener('click', function () { seteazaDisponibil(true); });
el.ocupat.addEventListener('click', function () { seteazaDisponibil(false); });
el.accept.addEventListener('click', function () { confirma('accept', 'oferta'); });
el.ajuns.addEventListener('click', function () { confirma('ajuns', 'drum'); });
el.preluat.addEventListener('click', function () { confirma('preluat', 'ajuns'); });
el.test.addEventListener('click', function () { window.FG.canal.publish(MISIUNE_TEST); });
conecteaza();

// Modelul dashboard-ului nu are obstacole de navigatie: segmentul direct este
// drumul minim in dreptunghiul festivalului, identic cu deseneazaMedici().
function cadru(timp) {
  if (!misiune || stare === 'oferta') return;
  const progres = stare === 'ajuns' || misiune.durata === 0 ? 1 :
    Math.min(1, (Date.now() - misiune.pornire) / (misiune.durata * 1000));
  pozitie.x = misiune.start.x + (misiune.x - misiune.start.x) * progres;
  pozitie.y = misiune.start.y + (misiune.y - misiune.start.y) * progres;
  actualizeazaValori(misiune.distanta * (1 - progres), misiune.durata * (1 - progres));
  if (progres === 1 && stare === 'drum') el.etapa.textContent = 'La destinatie - confirma sosirea';
  deseneazaHarta(timp);
  requestAnimationFrame(cadru);
}

function peCanvas(p) {
  return { x: MARGINE + p.x / HARTA.w * (el.harta.width - MARGINE * 2),
    y: MARGINE + p.y / HARTA.h * (el.harta.height - MARGINE * 2) };
}

function punct(ctx, p, raza, culoare) {
  ctx.beginPath();
  ctx.arc(p.x, p.y, raza, 0, Math.PI * 2);
  ctx.fillStyle = culoare;
  ctx.fill();
}

function reper(ctx, x, y, w, h, nume) {
  const p = peCanvas({ x: x, y: y });
  const final = peCanvas({ x: x + w, y: y + h });
  ctx.fillStyle = '#d6dfd1';
  ctx.fillRect(p.x, p.y, final.x - p.x, final.y - p.y);
  ctx.fillStyle = CULORI.text;
  ctx.font = '26px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(nume, (p.x + final.x) / 2, (p.y + final.y) / 2 + 9);
}

function deseneazaHarta(timp) {
  const ctx = el.harta.getContext('2d');
  ctx.clearRect(0, 0, el.harta.width, el.harta.height);
  ctx.strokeStyle = '#a4b49e';
  ctx.lineWidth = 3;
  ctx.strokeRect(MARGINE, MARGINE, el.harta.width - MARGINE * 2, el.harta.height - MARGINE * 2);
  reper(ctx, 70, 0, 60, 12, 'Scena');
  reper(ctx, 30, 95, 30, 15, 'Umbra');
  reper(ctx, 170, 100, 20, 12, 'SMURD');
  const start = peCanvas(misiune.start), tinta = peCanvas(misiune);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(tinta.x, tinta.y);
  ctx.strokeStyle = CULORI.albastru;
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
  deseneazaFar(ctx, tinta, timp);
  punct(ctx, peCanvas(pozitie), 17, '#ffffff');
  punct(ctx, peCanvas(pozitie), 12, CULORI.albastru);
}

function deseneazaFar(ctx, tinta, timp) {
  const redus = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const faza = redus ? 0.4 : (timp % PULS_MS) / PULS_MS;
  ctx.globalAlpha = 0.3 * (1 - faza);
  punct(ctx, tinta, 20 + faza * 30, CULORI.rosu);
  ctx.globalAlpha = 1;
  punct(ctx, tinta, 13, CULORI.rosu);
  ctx.fillStyle = CULORI.text;
  ctx.font = 'bold 26px system-ui';
  ctx.textAlign = tinta.x > el.harta.width / 2 ? 'right' : 'left';
  ctx.fillText('D6', tinta.x, tinta.y < 70 ? tinta.y + 48 : tinta.y - 28);
}

/* Integrare dashboard: canalul si transportul sunt definite numai in comun.js.
   Scripturile HTML se incarca in ordinea comun.js -> echipaj.js.
   Payload misiune: 'misiune:' + zona + ':' + x + ':' + y (unitati Festival).
   Payload raspuns: 'echipaj:accept', 'echipaj:ajuns', 'echipaj:preluat'.
   Dashboard-ul foloseste SUBIECT_ECHIPAJ = SUBIECT_NTFY.
   Exemple pentru o pagina care incarca comun.js:
   window.FG.canal.publish('misiune:Bar dreapta:172:62');
   const dezaboneaza = window.FG.canal.subscribe(function (mesaj) {
     if (typeof mesaj === 'string' && mesaj.indexOf('echipaj:') === 0) Festival.log(mesaj);
   });
   Protocolul nu include ID de incident: o singura misiune activa pentru SMURD 1.
   Retry dupa timeout poate repeta un POST: receptorul trebuie sa fie idempotent.
   ?test=1 foloseste numai canalul local de test, fara trafic ntfy.
*/
