// investigatie.js (A): pe harta.html, cardul de alerta are un singur buton, "Investigheaza".
// El deschide o fereastra pe 70% din ecran cu imaginea termica a dronei (Festival.pornesteLivestream din camera.js),
// cu zoom (rotita, +/-) si deciziile operatorului (Confirma / Alarma falsa, apasa butoanele originale din dispecerat.js).
(function () {
  const LATIME_PANZA = 1280;          // px: panza mare, HUD-ul ramane clar pe tot ecranul
  const INALTIME_PANZA = 800;
  const ZOOM_MIN = 1;
  const ZOOM_MAX = 6;
  const PAS_ZOOM = 1.25;              // cat mareste un clic pe + sau o treapta de rotita
  const PERIOADA_VERIFICARE_MS = 300; // cat de des cautam carduri noi / disparute

  let fereastra = null, livestream = null, cardCurent = null, zoom = ZOOM_MIN;

  function aplicaZoom(nou, ox, oy) {
    zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, nou));
    const panza = fereastra.querySelector('canvas');
    if (ox !== undefined) panza.style.transformOrigin = ox + '% ' + oy + '%';
    panza.style.transform = 'scale(' + zoom + ')';
    fereastra.querySelector('.nivel-zoom').textContent = 'x' + zoom.toFixed(1);
  }

  function construiesteFereastra() {
    fereastra = document.createElement('div');
    fereastra.id = 'investigatie';
    fereastra.hidden = true;
    fereastra.innerHTML = '<div class="investigatie-cutie">' +
      '<div class="investigatie-antet"><div><div class="semnal-incident">Investigatie</div><h2 class="investigatie-titlu"></h2></div>' +
      '<button class="inchide" aria-label="Inchide">&#x2715;</button></div>' +
      '<div class="investigatie-imagine"><canvas width="' + LATIME_PANZA + '" height="' + INALTIME_PANZA + '"></canvas>' +
      '<div class="zoom-comenzi"><button data-zoom="-">&minus;</button><span class="nivel-zoom">x1.0</span><button data-zoom="+">+</button></div></div>' +
      '<div class="investigatie-subsol"><span class="indiciu-incident">Imagine termica live. Video live (optic) vine in faza urmatoare.</span>' +
      '<div class="butoane-apel"><button class="fals">Alarma falsa</button><button class="confirma">Confirma</button></div></div></div>';
    document.body.appendChild(fereastra);
    legaComenzi();
  }

  function legaComenzi() {
    const imagine = fereastra.querySelector('.investigatie-imagine');
    imagine.addEventListener('wheel', function (e) {
      e.preventDefault();
      const r = imagine.getBoundingClientRect();
      aplicaZoom(e.deltaY < 0 ? zoom * PAS_ZOOM : zoom / PAS_ZOOM, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
    }, { passive: false });
    fereastra.querySelectorAll('[data-zoom]').forEach(function (b) {
      b.addEventListener('click', function () { aplicaZoom(b.dataset.zoom === '+' ? zoom * PAS_ZOOM : zoom / PAS_ZOOM); });
    });
    fereastra.querySelector('.inchide').addEventListener('click', inchide);
    fereastra.addEventListener('click', function (e) { if (e.target === fereastra) inchide(); });
    fereastra.querySelector('.confirma').addEventListener('click', function () { decide('.confirma'); });
    fereastra.querySelector('.fals').addEventListener('click', function () { decide('.fals'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !fereastra.hidden) inchide(); });
  }

  // Deciziile trec prin butoanele originale ale cardului, deci dispecerat.js face exact ce facea
  function decide(selector) {
    const buton = cardCurent && cardCurent.querySelector('.butoane-apel ' + selector);
    inchide();
    if (buton) buton.click();
  }

  function deschide(card) {
    const alerta = alertaCardului(card);
    if (!alerta) return;
    if (!fereastra) construiesteFereastra();
    cardCurent = card;
    fereastra.querySelector('.investigatie-titlu').textContent = 'Persoana cazuta · Drona ' + alerta.dronaId + ' · Incredere ' + Math.round(alerta.incredere * 100) + '%';
    fereastra.hidden = false;
    aplicaZoom(ZOOM_MIN, 50, 50);
    livestream = Festival.pornesteLivestream(fereastra.querySelector('canvas'), { alerta: alerta });
  }

  function inchide() {
    if (!fereastra || fereastra.hidden) return;
    fereastra.hidden = true;
    if (livestream) livestream.opreste();
    livestream = null;
  }

  function adaugaButon(card) {
    if (card.dataset.investigatie) return;
    card.dataset.investigatie = '1';
    const buton = document.createElement('button');
    buton.className = 'investigheaza';
    buton.textContent = 'Investigheaza';
    buton.addEventListener('click', function () { deschide(card); });
    card.querySelector('.butoane-apel').after(buton);
  }

  setInterval(function () {
    document.querySelectorAll('.apel').forEach(adaugaButon);
    if (cardCurent && !cardCurent.isConnected) inchide(); // operatorul (sau ?auto=1) a decis deja
  }, PERIOADA_VERIFICARE_MS);
})();
