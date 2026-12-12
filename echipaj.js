// echipaj.js: telefon independent pentru SMURD 1; mesaje ntfy si traseu simulat.
// Citeste canalul folosit de telefon.js; nu citeste/modifica window.Festival.
// Coordonatele sunt cele din lume.js (200 x 120, scara 3), nu GPS.
'use strict';

const NTFY_TOPIC = 'fg-smurd-7x4k9m'; // identic cu telefon.js
const NTFY_URL = 'https://ntfy.sh/' + NTFY_TOPIC;
const CU_TEST = new URLSearchParams(location.search).get('test') === '1';
const HARTA = { w: 200, h: 120, scara: 3 }; // unitati harta -> metri
const BAZA = { x: 180, y: 106 }; // centrul cortului medical din lume.js
const VITEZA_MERS = 1.5; // metri pe secunda
const DURATA_TEST = 8; // secunde pentru deplasarea demonstrativa
const INTARZIERE_TEST = 1500; // ms inaintea alertei de test
const TIMEOUT_POST = 10000; // ms pana la posibilitatea reincercarii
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
let sursa = null;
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

async function publica(actiune) {
  if (CU_TEST) return; // testul este complet local, fara mesaje catre echipajul real
  const control = new AbortController();
  const timer = setTimeout(function () { control.abort(); }, TIMEOUT_POST);
  try {
    const raspuns = await fetch(NTFY_URL, { method: 'POST', body: 'echipaj:' + actiune, signal: control.signal });
    if (!raspuns.ok) throw new Error('Publicare esuata');
  } finally {
    clearTimeout(timer);
  }
}

async function confirma(actiune, stareNecesara) {
  if (trimite || stare !== stareNecesara) return;
  trimite = true;
  el.eroare.hidden = true;
  actualizeazaButoane();
  try {
    await publica(actiune);
    avanseaza(actiune);
    el.rezultat.textContent = (CU_TEST ? 'Test local: ' : 'Trimis: ') + 'echipaj:' + actiune;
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

function citesteEveniment(e) {
  try {
    const date = JSON.parse(e.data);
    if (date.event === 'message') primesteMisiune(date.message);
  } catch (_) { /* Ignora mesaje care nu sunt pachete ntfy. */ }
}

function conecteaza() {
  if (CU_TEST) {
    el.conexiune.textContent = 'Mod test local - fara dispecerat';
    el.test.hidden = false;
    setTimeout(function () { primesteMisiune(MISIUNE_TEST); }, INTARZIERE_TEST);
    return;
  }
  if (sursa) sursa.close();
  sursa = new EventSource(NTFY_URL + '/sse');
  sursa.onopen = function () { el.conexiune.textContent = 'Conectat la dispecerat'; };
  sursa.onerror = function () { el.conexiune.textContent = 'Conexiune intrerupta. Reconectare...'; };
  sursa.onmessage = citesteEveniment;
}

el.disponibil.addEventListener('click', function () { seteazaDisponibil(true); });
el.ocupat.addEventListener('click', function () { seteazaDisponibil(false); });
el.accept.addEventListener('click', function () { confirma('accept', 'oferta'); });
el.ajuns.addEventListener('click', function () { confirma('ajuns', 'drum'); });
el.preluat.addEventListener('click', function () { confirma('preluat', 'ajuns'); });
el.test.addEventListener('click', function () { primesteMisiune(MISIUNE_TEST); });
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

/* Integrare dashboard (nu este modificat aici):
   Canalul exact din telefon.js este fg-smurd-7x4k9m. SUBIECT_NTFY din
   dispecerat.js poate indica alt canal: folositi URL-urile de mai jos.
   zona nu contine ':'; x/y sunt coordonate Festival, NU pixeli sau GPS.
   Trimitere, dupa confirmarea operatorului (zona, x si y sunt valori reale din alerta):
   fetch('https://ntfy.sh/fg-smurd-7x4k9m', { method: 'POST', body: 'misiune:' + zona + ':' + x + ':' + y });
   Ascultare live (SSE, nu fetch POST); creati o singura sursa:
   const canalEchipaj = new EventSource('https://ntfy.sh/fg-smurd-7x4k9m/sse');
   canalEchipaj.onmessage = function (e) {
     const date = JSON.parse(e.data);
     if (date.event !== 'message') return;
     if (date.message === 'echipaj:accept') Festival.log('SMURD 1 a acceptat misiunea');
     if (date.message === 'echipaj:ajuns') Festival.log('SMURD 1 a ajuns la pacient');
     if (date.message === 'echipaj:preluat') Festival.log('SMURD 1 a preluat pacientul');
   };
   Alternativa fetch pentru citirea mesajelor recente (poll, nu ascultare live):
   fetch('https://ntfy.sh/fg-smurd-7x4k9m/json?poll=1&since=10m').then(function (r) { return r.text(); }).then(function (text) { return text.trim().split('\n').filter(Boolean).map(JSON.parse); });
   POST-urile exacte trimise de butoanele echipajului:
   fetch('https://ntfy.sh/fg-smurd-7x4k9m', { method: 'POST', body: 'echipaj:accept' });
   fetch('https://ntfy.sh/fg-smurd-7x4k9m', { method: 'POST', body: 'echipaj:ajuns' });
   fetch('https://ntfy.sh/fg-smurd-7x4k9m', { method: 'POST', body: 'echipaj:preluat' });
   Protocolul nu include ID de incident: dispeceratul trimite o singura misiune
   activa pentru SMURD 1 si trateaza confirmarile repetate idempotent.
   ?test=1 simuleaza local primirea si POST-urile, fara trafic ntfy.
*/
