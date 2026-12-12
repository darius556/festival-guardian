// film.js: regizor automat de 2 minute (120 s) pentru inregistrare video, fara click-uri.
// Foloseste API-ul existent al aplicatiei (porneste, deruleazaPana, decideAlerta, Festival.camera, Festival.decor, Festival.pornesteLivestream).
// Ascunde interfata de dev, afiseaza bara de progres sus, titluri sobre jos-centru (fade 0.5 s) si pauza pe tasta Space.

(function () {
  'use strict';

  const DURATA_FILM_S = 120;          // s: durata fixa de 2 minute
  const DURATA_CAMERA_S = 2.4;        // s: tranzitie lina (easing) pentru miscarile camerei
  const TIMP_FADE_TITLU_MS = 180;     // ms: intarziere scurta intre fade-out si fade-in titlu
  const TIMP_CONFIRMARE_FALS_S = 50;  // s: operatorul respinge live alarma falsa
  const TIMP_CONFIRMARE_REAL_S = 103; // s: operatorul confirma pe ecranul termic (2 s inainte de harta SMURD)
  const VITEZA_INTERVENTIE = 120;     // x: ceas simulat calibrat (~7 min sim pentru traseul SMURD)
  const MINUT_CULOAR = 810.5;         // 13:30.5 sim: chiar inainte de alerta de strivire din fata scenei
  const MINUT_CAZUT = 841.5;          // 14:01.5 sim: persoana cazuta langa Bar 2, drona in zbor spre ea
  const SCALA_TERMIC_LATIME = 960;    // px: rezolutie livestream termic full-screen
  const SCALA_TERMIC_INALTIME = 540;  // px: proportie 16:9

  // Tabelul unic al momentelor filmului (timp in secunde, actiune, titlu afisat jos-centru)
  const SCENARIU = [
    { timp: 0, actiune: 'ansamblu', titlu: '100.000 de oameni. 35 C.', camera: { x: 100, y: 60, zoom: 1 }, viteza: 90 },
    { timp: 12, actiune: 'zona-fierbinte', titlu: 'Zona fierbinte detectata', camera: { x: 65, y: 42, zoom: 2.2 }, viteza: 55 },
    { timp: 30, actiune: 'turnuri-ceata', titlu: 'Ceata pornita automat', camera: { x: 105, y: 15, zoom: 3.1 }, viteza: 20 },
    { timp: 45, actiune: 'alarma-falsa', titlu: 'Alarma falsa - respinsa de operator', camera: { x: 40, y: 40, zoom: 3.4 }, viteza: 20 },
    { timp: 60, actiune: 'culoar', titlu: 'Culoar de evacuare - fara ceata in strivire', camera: { x: 95, y: 18, zoom: 2.7 }, viteza: 60 },
    { timp: 75, actiune: 'om-cazut', titlu: 'Persoana cazuta - detectata in 10 s', camera: { x: 172, y: 62, zoom: 5.2 }, viteza: 20 },
    { timp: 90, actiune: 'apel-termic', titlu: 'Operatorul SMURD confirma', camera: { x: 172, y: 62, zoom: 4.2 }, viteza: 15 },
    { timp: 105, actiune: 'echipaj-smurd', titlu: 'Medici la pacient in 7 minute', camera: { x: 174, y: 82, zoom: 2.6 }, viteza: 120 },
    { timp: 115, actiune: 'final-logo', titlu: 'Festival Guardian - DMT', camera: { x: 100, y: 60, zoom: 1 }, viteza: 30 }
  ];

  let timpFilmS = 0;
  let ultimCadruMs = null;
  let pauzaFilm = false;
  let terminat = false;
  let pasCurent = -1;
  let falsDecis = false;
  let realDecis = false;
  let rezolvatAfisat = false;
  let alertaReala = null;
  let livestreamActiv = null;
  let camStart = { x: 100, y: 60, zoom: 1 };
  let camTinta = { x: 100, y: 60, zoom: 1 };
  let camStartS = 0;
  const ui = {};

  function stilFilm() {
    const style = document.createElement('style');
    style.textContent =
      'body.mod-film #antet, body.mod-film #panou, body.mod-film .butoane-harta, body.mod-film .comutatoare-harta, body.mod-film #start, body.mod-film .apel { display: none !important; }' +
      'body.mod-film { background: #0b1b3a; overflow: hidden; }' +
      'body.mod-film #aplicatie { display: flex; align-items: center; justify-content: center; width: 100vw; height: 100vh; padding: 0; gap: 0; }' +
      'body.mod-film #cadru-harta { width: 100vw; height: 100vh; }' +
      'body.mod-film #harta { border-radius: 0; box-shadow: none; }' +
      '#film-bara { position: fixed; top: 0; left: 0; right: 0; height: 4px; background: rgba(255,255,255,0.18); z-index: 40; }' +
      '#film-progres { height: 100%; width: 0%; background: #2F80ED; }' +
      '#film-pauza { position: fixed; top: 16px; right: 20px; z-index: 41; padding: 6px 14px; border-radius: 999px; background: rgba(11,27,58,0.88); color: #fff; font: 600 13px system-ui, sans-serif; letter-spacing: 0.08em; }' +
      '#film-rezolvat { position: fixed; left: 50%; top: 28px; transform: translateX(-50%); z-index: 41; padding: 10px 22px; border-radius: 999px; background: #1e7e34; color: #fff; font: 700 18px system-ui, sans-serif; opacity: 0; transition: opacity 0.5s ease; pointer-events: none; }' +
      '#film-rezolvat.vizibil { opacity: 1; }' +
      '#film-titlu { position: fixed; left: 50%; bottom: 44px; transform: translateX(-50%); z-index: 42; max-width: 88vw; padding: 14px 28px; border-radius: 14px; background: rgba(11,27,58,0.88); color: #ffffff; text-align: center; font: 700 clamp(22px, 3vw, 40px) / 1.2 system-ui, -apple-system, sans-serif; letter-spacing: -0.01em; opacity: 0; transition: opacity 0.5s ease; pointer-events: none; }' +
      '#film-titlu.vizibil { opacity: 1; }' +
      '#film-ecran-termic { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; background: #080d18; opacity: 0; transition: opacity 0.5s ease; pointer-events: none; }' +
      '#film-ecran-termic.vizibil { opacity: 1; }' +
      '#film-ecran-termic button { display: none !important; }' +
      '#film-canvas-termic { width: min(86vw, 130vh); height: auto; border-radius: 14px; border: 1px solid rgba(255,255,255,0.16); }' +
      '#film-badge-decizie { padding: 10px 22px; border-radius: 999px; background: rgba(229,72,77,0.92); color: #fff; font: 700 18px system-ui, sans-serif; letter-spacing: 0.04em; }' +
      '#film-badge-decizie.confirmat { background: #1e7e34; }' +
      '#film-final { position: fixed; inset: 0; z-index: 35; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; background: rgba(11,27,58,0.92); color: #fff; opacity: 0; transition: opacity 0.6s ease; pointer-events: none; }' +
      '#film-final.vizibil { opacity: 1; }' +
      '#film-final img { width: 108px; height: 108px; border-radius: 24px; }' +
      '#film-final .nume-final { font: 700 clamp(32px, 4.5vw, 56px) / 1.1 system-ui, sans-serif; }' +
      '#film-final .sub-final { font: 500 20px system-ui, sans-serif; color: rgba(255,255,255,0.78); }';
    document.head.appendChild(style);
  }

  function adaugaStrat(id, html) {
    const el = document.createElement('div');
    el.id = id;
    if (html) el.innerHTML = html;
    document.body.appendChild(el);
    return el;
  }

  function creeazaStraturiUi() {
    document.body.classList.add('mod-film');
    adaugaStrat('film-bara', '<div id="film-progres"></div>');
    ui.pauza = adaugaStrat('film-pauza', 'PAUZA (Space)');
    ui.pauza.hidden = true;
    ui.rezolvat = adaugaStrat('film-rezolvat', '');
    ui.titlu = adaugaStrat('film-titlu', '');
    ui.termic = adaugaStrat(
      'film-ecran-termic',
      '<canvas id="film-canvas-termic" width="' + SCALA_TERMIC_LATIME + '" height="' + SCALA_TERMIC_INALTIME + '"></canvas>' +
      '<div id="film-badge-decizie">APEL URGENTA · VERIFICARE OPERATOR</div>'
    );
    ui.final = adaugaStrat(
      'film-final',
      '<img src="assets/logo.webp" alt="" onerror="this.remove()">' +
      '<div class="nume-final">Festival Guardian</div>' +
      '<div class="sub-final">AI-ul semnaleaza · Operatorul SMURD decide · Echipa DMT</div>'
    );
    ui.progres = document.getElementById('film-progres');
    ui.canvasTermic = document.getElementById('film-canvas-termic');
    ui.badgeDecizie = document.getElementById('film-badge-decizie');
  }

  function arataTitlu(text) {
    ui.titlu.classList.remove('vizibil');
    if (!text) return;
    setTimeout(function () {
      ui.titlu.textContent = text;
      ui.titlu.classList.add('vizibil');
    }, TIMP_FADE_TITLU_MS);
  }

  function mutaCameraSpre(tinta) {
    const acum = Festival.camera.acum;
    camStart = { x: acum.x, y: acum.y, zoom: acum.zoom };
    camTinta = { x: tinta.x, y: tinta.y, zoom: tinta.zoom };
    camStartS = timpFilmS;
    Festival.camera.vedere = 'liber';
  }

  function actualizeazaCameraLina() {
    const p = Math.min(1, (timpFilmS - camStartS) / DURATA_CAMERA_S);
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    Festival.camera.vedere = 'liber';
    Festival.camera.liber = {
      x: camStart.x + (camTinta.x - camStart.x) * e,
      y: camStart.y + (camTinta.y - camStart.y) * e,
      zoom: camStart.zoom + (camTinta.zoom - camStart.zoom) * e,
      unghi: 0
    };
  }

  function inchideTermicFull() {
    ui.termic.classList.remove('vizibil');
    if (livestreamActiv) {
      livestreamActiv.opreste();
      livestreamActiv = null;
    }
  }

  function gasesteAlertaReala() {
    return Festival.alerte.find(function (a) { return a.tip === 'cazut' && a.stare === 'verificare'; }) ||
      Festival.alerte.find(function (a) { return a.tip === 'cazut' && a.omId === 102; }) ||
      { dronaId: 'D1', incredere: 0.9, x: 172, y: 62, omId: 102 };
  }

  function deschideTermicFull() {
    alertaReala = gasesteAlertaReala();
    ui.badgeDecizie.textContent = 'APEL URGENTA · DRONA ' + (alertaReala.dronaId || 'D1') + ' · VERIFICARE OPERATOR';
    ui.badgeDecizie.classList.remove('confirmat');
    ui.termic.classList.add('vizibil');
    if (livestreamActiv) livestreamActiv.opreste();
    if (Festival.pornesteLivestream) livestreamActiv = Festival.pornesteLivestream(ui.canvasTermic, { alerta: alertaReala });
  }

  function turnActivSauPrimul() {
    return Festival.turnuri.find(function (t) { return t.pornit; }) || Festival.turnuri[0];
  }

  function sareLaMinut(minut) {
    if (Festival.timp.min >= minut) return;
    const vitezaVeche = Festival.timp.viteza;
    Festival.timp.viteza = VITEZA_INTERVENTIE;
    deruleazaPana(minut);
    Festival.timp.viteza = vitezaVeche;
  }

  function aplicaDecorSiTimp(moment) {
    if (moment.actiune === 'ansamblu') {
      Festival.decor.arataCaldura = false;
      Festival.decor.arataOameni = false;
    } else if (moment.actiune === 'zona-fierbinte') {
      Festival.decor.arataCaldura = true;
    } else if (moment.actiune === 'alarma-falsa') {
      Festival.decor.arataOameni = true;
    } else if (moment.actiune === 'culoar') {
      Festival.decor.arataOameni = false;
      sareLaMinut(MINUT_CULOAR);
    } else if (moment.actiune === 'om-cazut') {
      sareLaMinut(MINUT_CAZUT);
      Festival.decor.arataOameni = true;
    } else if (moment.actiune === 'echipaj-smurd') {
      inchideTermicFull();
      Festival.decor.arataOameni = true;
    } else if (moment.actiune === 'final-logo') {
      inchideTermicFull();
      Festival.decor.arataOameni = false;
      ui.rezolvat.classList.remove('vizibil');
      ui.final.classList.add('vizibil');
    }
  }

  function executaActiune(moment) {
    Festival.timp.viteza = moment.viteza;
    arataTitlu(moment.titlu);
    aplicaDecorSiTimp(moment);

    if (moment.actiune === 'turnuri-ceata') {
      const t = turnActivSauPrimul();
      mutaCameraSpre({ x: t.x, y: t.y, zoom: moment.camera.zoom });
      return;
    }
    mutaCameraSpre(moment.camera);
    if (moment.actiune === 'apel-termic') deschideTermicFull();
  }

  function verificaDeciziiOperator() {
    if (!falsDecis && timpFilmS >= TIMP_CONFIRMARE_FALS_S) {
      const aFals = Festival.alerte.find(function (a) { return a.tip === 'cazut' && a.stare === 'verificare' && Festival.oameni[a.omId] && Festival.oameni[a.omId].tip === 'fals'; });
      if (aFals) {
        decideAlerta(aFals, 'fals');
        falsDecis = true;
      }
    }
    if (!realDecis && timpFilmS >= TIMP_CONFIRMARE_REAL_S) {
      const aReal = (alertaReala && alertaReala.stare === 'verificare') ? alertaReala : gasesteAlertaReala();
      alertaReala = aReal;
      Festival.timp.viteza = VITEZA_INTERVENTIE;
      if (aReal && aReal.stare === 'verificare') decideAlerta(aReal, 'confirmat');
      ui.badgeDecizie.textContent = 'CONFIRMAT · FAR ACTIV · ECHIPAJ SMURD TRIMIS';
      ui.badgeDecizie.classList.add('confirmat');
      realDecis = true;
    }
    if (!rezolvatAfisat && realDecis && alertaReala && alertaReala.stare === 'rezolvat' && alertaReala.tAjuns) {
      const minMedici = Math.max(1, Math.round(alertaReala.tAjuns - (alertaReala.tConfirmat || alertaReala.tGasit)));
      ui.rezolvat.textContent = 'Rezolvat: medici in ' + minMedici + ' min';
      ui.rezolvat.classList.add('vizibil');
      rezolvatAfisat = true;
    }
  }

  function pasFilm(acumMs) {
    if (terminat) return;
    if (ultimCadruMs === null) ultimCadruMs = acumMs;
    const dtS = Math.min(0.1, (acumMs - ultimCadruMs) / 1000);
    ultimCadruMs = acumMs;

    if (!pauzaFilm) {
      timpFilmS = Math.min(DURATA_FILM_S, timpFilmS + dtS);
      ui.progres.style.width = (timpFilmS / DURATA_FILM_S * 100).toFixed(2) + '%';

      while (pasCurent + 1 < SCENARIU.length && timpFilmS >= SCENARIU[pasCurent + 1].timp) {
        pasCurent++;
        executaActiune(SCENARIU[pasCurent]);
      }
      verificaDeciziiOperator();
      actualizeazaCameraLina();

      if (timpFilmS >= DURATA_FILM_S) {
        terminat = true;
        Festival.timp.pauza = true;
        return;
      }
    }
    requestAnimationFrame(pasFilm);
  }

  function comutaPauza() {
    if (terminat) return;
    pauzaFilm = !pauzaFilm;
    Festival.timp.pauza = pauzaFilm;
    ui.pauza.hidden = !pauzaFilm;
  }

  function protejeazaTraseuDrone() {
    Festival.drone.forEach(function (d) {
      if (d.traseu && d.traseu.length && d.punctCurent >= d.traseu.length) d.punctCurent = 0;
    });
  }

  function initializeazaFilm() {
    Festival.pasi.unshift(protejeazaTraseuDrone);
    stilFilm();
    creeazaStraturiUi();
    potrivesteHarta();
    window.addEventListener('resize', potrivesteHarta);
    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space') { e.preventDefault(); comutaPauza(); }
    });
    if (document.getElementById('start')) porneste();
    requestAnimationFrame(pasFilm);
  }

  initializeazaFilm();
})();
