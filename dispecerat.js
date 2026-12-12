// dispecerat.js: deseneaza tot ce se vede (harta pe canvas + panoul operatorului).
// Citeste: cfg, timp, meteo. Scrie: Festival.deseneaza (apelat de bucla din lume.js).

const CULOARE_TEREN = '#1b2229';   // fundalul hartii, mat, ca sa iasa in evidenta doar alertele
const CULOARE_GRILA = '#232b33';   // liniile zonelor de 10 x 10 m

const ctxHarta = document.getElementById('harta').getContext('2d');

function construiestePanou() {
  document.getElementById('panou').innerHTML =
    '<h1>Festival Guardian</h1>' +
    '<div class="eticheta">Ora</div><div id="ceas" class="valoare-mare"></div>' +
    '<div class="eticheta">Temperatura</div><div id="temperatura" class="valoare-mare"></div>';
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

function actualizeazaPanou() {
  document.getElementById('ceas').textContent = ceasText();
  document.getElementById('temperatura').textContent = Festival.meteo.temp.toFixed(1) + ' °C';
}

function deseneazaTot() {
  const c = Festival.cfg;
  ctxHarta.fillStyle = CULOARE_TEREN;
  ctxHarta.fillRect(0, 0, c.W * c.PX, c.H * c.PX);
  deseneazaGrila();
  actualizeazaPanou();
}

construiestePanou();
Festival.deseneaza = deseneazaTot;
deseneazaTot();
