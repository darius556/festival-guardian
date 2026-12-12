// film.js: regizor automat de 2 minute (120 s) pe harta 3D MapLibre, fara click-uri.
// Citeste: Festival (cfg, drone, alerte, oameni, turnuri, medici, timp, camera), Harta (map, onStep, metriInLngLat, urmareste, vedereGenerala, comutaStrat).
// Scrie: miscari line de camera MapLibre (flyTo 2500-4000 ms), strat termic, decizii operator si suprapuneri cinematice (titluri, livestream, progres).

(function () {
  'use strict';

  const DURATA_FILM_S = 120;             // s: durata totala a filmului (2 minute)
  const TIMP_FADE_TITLU_MS = 200;        // ms: pauza scurta intre schimbarea titlurilor
  const TIMP_DECIZIE_FALS_S = 44;        // s: operatorul respinge alarma falsa
  const TIMP_REVENIRE_FALS_S = 47;       // s: camera revine in vedere generala dupa alarma falsa
  const TIMP_DECIZIE_REAL_S = 84;        // s: operatorul confirma a doua persoana
  const TIMP_ECRAN_FINAL_S = 115;        // s: apare ecranul final cu logo
  const MINUT_FALS = 751;                // 12:31 sim: persoana pe patura la soare (LOC_FALS)
  const MINUT_CEATA = 785;               // 13:05 sim: turn de ceata pornit la Bar 1
  const MINUT_CULOAR = 811;              // 13:31 sim: strivire in fata scenei (>3 oameni/m2)
  const MINUT_CAZUT = 841.5;             // 14:01.5 sim: persoana cazuta langa Bar 2 (LOC_CAZUT)
  const ID_OM_FALS = 100;                // id punct alarma falsa din lume.js
  const ID_OM_CAZUT = 102;               // id punct persoana cazuta reala din lume.js
  const VITEZA_DERULARE = 120;           // x: viteza pentru deruleazaPana
  const VITEZA_ASTEPTARE_ALERTA = 120;   // x: accelereaza scurt daca drona inca zboara spre persoana
  const VITEZA_CARD_DESCHIS = 18;        // x: incetineste usor cat e deschis cardul de verificare
  const UNGHI_FINAL_PLUS = 28;           // grade: rotatie lenta la retragerea finala
  const ZOOM_GENERALA_OFFSET = 0;        // offset zoom peste cameraForBounds la vedere generala
  const PITCH_GENERAL = 55;              // grade: inclinare vedere generala
  const BEARING_GENERAL = 162;           // grade: scena principala jos-centru
  const PADDING_GENERAL = 56;            // px: incadrare curata fara panourile laterale
  const CURBA_ZBOR = 1.2;                // curba lina MapLibre flyTo
  const DURATA_ZBOR_URMARIT = 3000;      // ms: zbor lin spre D1 inainte de urmarire
  const DURATA_ZBOR_GENERAL = 3200;      // ms: revenire lina in vedere generala
  const DURATA_ZBOR_FINAL = 3800;        // ms: retragere cinematica finala
  const ZOOM_URMARIT_D1 = 17.8;          // zoom la urmarirea dronei D1 cu termic
  const PITCH_URMARIT_D1 = 62;           // grade inclinare pe D1
  const LIVE_LATIME = 640;               // px: rezolutie livestream termic in card
  const LIVE_INALTIME = 400;             // px: proportie 16:10
  const DRONA_TERMIC_ID = 'D1';          // drona urmarita in modul termic (storyboard sect. 8)
  const LOC_FALS = { x: 40, y: 40 };     // m harta: prima persoana (alarma falsa)
  const LOC_GROAPA = { x: 95, y: 16 };   // m harta: strivire in fata scenei
  const LOC_CAZUT = { x: 172, y: 62 };   // m harta: a doua persoana (Bar 2)
  const LOC_SMURD = { x: 176, y: 84 };   // m harta: mijloc intre cort medical si Bar 2
  const MISCARE_REDUSA = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const STIL_FILM =
    'body.mod-film #antet, body.mod-film #panou, body.mod-film #start, body.mod-film .apel, ' +
    'body.mod-film #ui-flota, body.mod-film #ui-jos-stanga, body.mod-film #ui-vederi, ' +
    'body.mod-film #ui-comenzi, body.mod-film #ui-aplicatii, body.mod-film #ui-toasturi, ' +
    'body.mod-film .perspective, body.mod-film .maplibregl-ctrl-group { display: none !important; }\n' +
    'body.mod-film #ui-status { top: 14px !important; z-index: 38; }\n' +
    '#film-bara { position: fixed; top: 0; left: 0; right: 0; height: 3px; background: rgba(255,255,255,0.12); z-index: 50; }\n' +
    '#film-progres { height: 100%; width: 0%; background: #0A84FF; }\n' +
    '#film-pauza { position: fixed; top: 14px; right: 16px; z-index: 51; padding: 6px 12px; border-radius: 999px; ' +
    'background: rgba(22,24,28,0.82); border: 1px solid rgba(255,255,255,0.12); color: #F5F5F7; font: 600 12px Inter, system-ui, sans-serif; }\n' +
    '#film-rezolvat { position: fixed; left: 50%; top: 68px; transform: translateX(-50%); z-index: 44; padding: 8px 18px; border-radius: 999px; ' +
    'background: rgba(48,209,88,0.92); color: #0B0D10; font: 600 14px Inter, system-ui, sans-serif; opacity: 0; transition: opacity 0.4s ease; pointer-events: none; }\n' +
    '#film-rezolvat.vizibil { opacity: 1; }\n' +
    '#film-titlu { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 45; max-width: 86vw; padding: 12px 24px; ' +
    'border-radius: 12px; background: rgba(22,24,28,0.8); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); ' +
    'border: 1px solid rgba(255,255,255,0.1); color: #F5F5F7; text-align: center; font: 600 clamp(18px, 2.2vw, 28px)/1.25 Inter, system-ui, sans-serif; ' +
    'opacity: 0; transition: opacity 0.4s ease; pointer-events: none; }\n' +
    '#film-titlu.vizibil { opacity: 1; }\n' +
    '#film-card-live { position: fixed; right: 24px; top: 50%; transform: translateY(-50%) translateX(24px); z-index: 43; width: min(440px, 40vw); ' +
    'padding: 14px; border-radius: 12px; background: rgba(22,24,28,0.84); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); ' +
    'border: 1px solid rgba(255,255,255,0.12); display: flex; flex-direction: column; gap: 10px; opacity: 0; transition: opacity 0.4s ease, transform 0.4s ease; pointer-events: none; }\n' +
    '#film-card-live.vizibil { opacity: 1; transform: translateY(-50%) translateX(0); }\n' +
    '#film-card-live button { display: none !important; }\n' +
    '#film-live-header { font: 600 12px/1.2 Inter, system-ui, sans-serif; letter-spacing: 0.04em; text-transform: uppercase; color: #A1A1A6; }\n' +
    '#film-canvas-live { width: 100%; height: auto; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); display: block; }\n' +
    '#film-badge { padding: 10px 14px; border-radius: 8px; text-align: center; background: rgba(255,69,58,0.92); color: #FFFFFF; font: 600 14px Inter, system-ui, sans-serif; }\n' +
    '#film-badge.verde { background: rgba(48,209,88,0.92); color: #0B0D10; }\n' +
    '#film-badge.neutru { background: rgba(255,255,255,0.12); color: #F5F5F7; }\n' +
    '#film-final { position: fixed; inset: 0; z-index: 48; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; ' +
    'background: rgba(11,13,16,0.9); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); color: #F5F5F7; opacity: 0; transition: opacity 0.7s ease; pointer-events: none; }\n' +
    '#film-final.vizibil { opacity: 1; }\n' +
    '#film-final img { width: 92px; height: 92px; border-radius: 20px; }\n' +
    '#film-final .nume { font: 600 clamp(28px, 4vw, 48px)/1.1 Inter, system-ui, sans-serif; }\n' +
    '#film-final .sub { font: 450 18px Inter, system-ui, sans-serif; color: #A1A1A6; }';

  // Storyboard AGENTS.md sectiunea 8 (~2 minute, tranzitii flyTo 2800-3800 ms)
  const SCENARIU = [
    { timp: 0, actiune: 'ansamblu', titlu: 'Festival Guardian - 100.000 de oameni sub supraveghere', viteza: 60, termic: false },
    { timp: 14, actiune: 'urmareste-d1', titlu: 'Urmarire drona D1 - strat termic activ', viteza: 60, termic: true },
    { timp: 28, actiune: 'zoom-fals', titlu: 'Persoana intinsa detectata - verificare operator', viteza: 45, termic: false, minut: MINUT_FALS,
      zbor: { x: LOC_FALS.x, y: LOC_FALS.y, zoom: 18.2, pitch: 64, bearing: 155, durata: 3200 } },
    { timp: 42, actiune: 'alarma-falsa', titlu: 'Alarma falsa - respinsa de operator', viteza: 40 },
    { timp: 52, actiune: 'turn-ceata', titlu: 'Turn de ceata pornit automat in zona fierbinte', viteza: 50, inchideLive: true, minut: MINUT_CEATA,
      zbor: { zoom: 17.2, pitch: 58, bearing: 170, durata: 2800 } },
    { timp: 59, actiune: 'culoar', titlu: 'Peste 3 oameni/m2 - fara ceata, deschideti culoar', viteza: 50, minut: MINUT_CULOAR,
      zbor: { x: LOC_GROAPA.x, y: LOC_GROAPA.y, zoom: 17.0, pitch: 58, bearing: 162, durata: 3000 } },
    { timp: 66, actiune: 'a-doua-persoana', titlu: 'A doua persoana cazuta langa Bar 2 - apel SMURD', viteza: 45, minut: MINUT_CAZUT,
      zbor: { x: LOC_CAZUT.x, y: LOC_CAZUT.y, zoom: 18.3, pitch: 65, bearing: 148, durata: 3400 } },
    { timp: 80, actiune: 'confirma', titlu: 'Operatorul SMURD confirma interventia', viteza: 20,
      zbor: { x: LOC_CAZUT.x, y: LOC_CAZUT.y, zoom: 18.5, pitch: 66, bearing: 185, durata: 3500 } },
    { timp: 92, actiune: 'far-smurd', titlu: 'Far aerian rosu/albastru si echipaj SMURD spre pacient', viteza: 65, inchideLive: true,
      zbor: { x: LOC_SMURD.x, y: LOC_SMURD.y, zoom: 17.2, pitch: 58, bearing: 145, durata: 3200 } },
    { timp: 112, actiune: 'final', titlu: 'Festival Guardian - Echipa DMT', viteza: 30, inchideLive: true }
  ];

  let hartaGata = false;
  let pornit = false;
  let timpFilmS = 0;
  let ultimCadruMs = null;
  let pauzaFilm = false;
  let terminat = false;
  let pasCurent = -1;
  let zborUrmarire = null;
  let zborGeneral = null;
  let cardFalsAratat = false;
  let falsDecis = false;
  let revenitDupaFals = false;
  let cardRealAratat = false;
  let realDecis = false;
  let rezolvatAfisat = false;
  let finalAfisat = false;
  let alertaFalsa = null;
  let alertaReala = null;
  let livestreamActiv = null;
  const ui = {};

  // ---------- stil si suprapuneri cinematice (control-room calm)

  function injecteazaStil() {
    const style = document.createElement('style');
    style.textContent = STIL_FILM;
    document.head.appendChild(style);
  }

  function adaugaElement(id, html) {
    const el = document.createElement('div');
    el.id = id;
    if (html) el.innerHTML = html;
    document.body.appendChild(el);
    return el;
  }

  function creeazaUi() {
    document.body.classList.add('mod-film');
    adaugaElement('film-bara', '<div id="film-progres"></div>');
    ui.pauza = adaugaElement('film-pauza', 'PAUZA (Space)');
    ui.pauza.hidden = true;
    ui.rezolvat = adaugaElement('film-rezolvat', '');
    ui.titlu = adaugaElement('film-titlu', '');
    ui.cardLive = adaugaElement('film-card-live',
      '<div id="film-live-header">LIVESTREAM TERMIC DRONA</div>' +
      '<canvas id="film-canvas-live" width="' + LIVE_LATIME + '" height="' + LIVE_INALTIME + '"></canvas>' +
      '<div id="film-badge">VERIFICARE OPERATOR</div>');
    ui.final = adaugaElement('film-final',
      '<img src="assets/logo.webp" alt="" onerror="this.remove()">' +
      '<div class="nume">Festival Guardian</div>' +
      '<div class="sub">AI-ul semnaleaza - Operatorul SMURD decide - Echipa DMT</div>');
    ui.progres = document.getElementById('film-progres');
    ui.liveHeader = document.getElementById('film-live-header');
    ui.canvasLive = document.getElementById('film-canvas-live');
    ui.badge = document.getElementById('film-badge');
  }

  function arataTitlu(text) {
    ui.titlu.classList.remove('vizibil');
    if (!text) return;
    setTimeout(function () {
      ui.titlu.textContent = text;
      ui.titlu.classList.add('vizibil');
    }, TIMP_FADE_TITLU_MS);
  }

  // ---------- control camera 3D prin window.Harta

  function seteazaTermic(activ) {
    Festival.camera.termic = Boolean(activ);
    if (!Harta.map) return;
    Harta.comutaStrat('termic', Boolean(activ));
    Harta.comutaStrat('celule', !activ);
  }

  function zboaraCamera(opts) {
    if (!Harta.map) return;
    Festival.camera.vedere = 'liber';
    zborUrmarire = null;
    zborGeneral = null;
    Harta.map.flyTo({
      center: Harta.metriInLngLat(opts.x, opts.y),
      zoom: opts.zoom,
      pitch: opts.pitch,
      bearing: opts.bearing,
      duration: MISCARE_REDUSA ? 0 : opts.durata,
      curve: CURBA_ZBOR,
      essential: true
    });
  }

  function zboaraLaGeneral(durata, bearing) {
    if (!Harta.map) return;
    Harta.vedereGenerala();
    zborUrmarire = null;
    zborGeneral = { durata: durata, bearing: bearing };
  }

  function executaZborGeneral(map) {
    const cfg = zborGeneral;
    zborGeneral = null;
    const limite = [Harta.metriInLngLat(0, Festival.cfg.H), Harta.metriInLngLat(Festival.cfg.W, 0)];
    const cam = map.cameraForBounds(limite, { padding: PADDING_GENERAL, bearing: cfg.bearing });
    map.flyTo({
      center: cam.center,
      zoom: cam.zoom + ZOOM_GENERALA_OFFSET,
      pitch: PITCH_GENERAL,
      bearing: cfg.bearing,
      duration: MISCARE_REDUSA ? 0 : cfg.durata,
      curve: CURBA_ZBOR,
      essential: true
    });
  }

  function pornesteUrmarireDrona(id) {
    Harta.urmareste(id);
    zborGeneral = null;
    zborUrmarire = id;
  }

  function executaZborUrmarire(map) {
    const id = zborUrmarire;
    zborUrmarire = null;
    const d = Festival.drone.find(function (x) { return x.id === id; });
    if (!d) return;
    map.flyTo({
      center: Harta.metriInLngLat(d.x, d.y),
      zoom: ZOOM_URMARIT_D1,
      pitch: PITCH_URMARIT_D1,
      bearing: BEARING_GENERAL,
      duration: MISCARE_REDUSA ? 0 : DURATA_ZBOR_URMARIT,
      curve: CURBA_ZBOR,
      essential: true
    });
  }

  // ---------- livestream termic in card + simulare

  function deschideCardLive(alerta, eticheta, mesajBadge) {
    ui.liveHeader.textContent = eticheta + ' - DRONA ' + (alerta.dronaId || DRONA_TERMIC_ID);
    ui.badge.textContent = mesajBadge;
    ui.badge.className = '';
    ui.cardLive.classList.add('vizibil');
    if (livestreamActiv) livestreamActiv.opreste();
    if (Festival.pornesteLivestream) livestreamActiv = Festival.pornesteLivestream(ui.canvasLive, { alerta: alerta });
  }

  function inchideCardLive() {
    ui.cardLive.classList.remove('vizibil');
    if (livestreamActiv) {
      livestreamActiv.opreste();
      livestreamActiv = null;
    }
  }

  function sareLaMinut(minut) {
    if (Festival.timp.min >= minut) return;
    const vitezaVeche = Festival.timp.viteza;
    Festival.timp.viteza = VITEZA_DERULARE;
    deruleazaPana(minut);
    Festival.timp.viteza = vitezaVeche;
  }

  function gasesteAlertaDupaOm(omId) {
    return Festival.alerte.find(function (a) { return a.tip === 'cazut' && a.omId === omId; }) ||
      Festival.alerte.find(function (a) { return a.tip === 'cazut' && a.stare === 'verificare'; });
  }

  function turnActivSauPrimul() {
    return Festival.turnuri.find(function (t) { return t.pornit; }) || Festival.turnuri[0];
  }

  // ---------- executie storyboard

  function executaActiune(moment) {
    Festival.timp.viteza = moment.viteza;
    arataTitlu(moment.titlu);
    if (moment.termic !== undefined) seteazaTermic(moment.termic);
    if (moment.inchideLive) inchideCardLive();
    if (moment.minut) sareLaMinut(moment.minut);
    if (moment.actiune === 'ansamblu') zboaraLaGeneral(DURATA_ZBOR_GENERAL, BEARING_GENERAL);
    else if (moment.actiune === 'urmareste-d1') pornesteUrmarireDrona(DRONA_TERMIC_ID);
    else if (moment.actiune === 'turn-ceata') {
      const t = turnActivSauPrimul();
      zboaraCamera(Object.assign({ x: t.x, y: t.y }, moment.zbor));
    } else if (moment.actiune === 'final') {
      ui.rezolvat.classList.remove('vizibil');
      zboaraLaGeneral(DURATA_ZBOR_FINAL, BEARING_GENERAL + UNGHI_FINAL_PLUS);
    } else if (moment.zbor) zboaraCamera(moment.zbor);
  }

  function gestioneazaAlarmaFalsa() {
    if (timpFilmS < 28 || timpFilmS >= 52) return;
    if (!alertaFalsa || alertaFalsa.stare !== 'verificare') alertaFalsa = gasesteAlertaDupaOm(ID_OM_FALS);
    if (timpFilmS >= 36 && timpFilmS < TIMP_DECIZIE_FALS_S && (!alertaFalsa || alertaFalsa.stare !== 'verificare')) {
      Festival.timp.viteza = VITEZA_ASTEPTARE_ALERTA;
    }
    if (alertaFalsa && alertaFalsa.stare === 'verificare' && !cardFalsAratat) {
      Festival.timp.viteza = VITEZA_CARD_DESCHIS;
      deschideCardLive(alertaFalsa, 'VERIFICARE TERMIC', 'PERSOANA INTINSA - VERIFICARE OPERATOR');
      cardFalsAratat = true;
    }
    if (!falsDecis && timpFilmS >= TIMP_DECIZIE_FALS_S) {
      if (alertaFalsa && alertaFalsa.stare === 'verificare') decideAlerta(alertaFalsa, 'fals');
      ui.badge.textContent = 'ALARMA FALSA - RESPINSA DE OPERATOR';
      ui.badge.className = 'neutru';
      falsDecis = true;
    }
    if (!revenitDupaFals && timpFilmS >= TIMP_REVENIRE_FALS_S) {
      inchideCardLive();
      zboaraLaGeneral(DURATA_ZBOR_GENERAL, BEARING_GENERAL);
      revenitDupaFals = true;
    }
  }

  function gestioneazaCazReal() {
    if (timpFilmS < 66) return;
    if (!alertaReala) alertaReala = gasesteAlertaDupaOm(ID_OM_CAZUT);
    if (timpFilmS >= 74 && timpFilmS < TIMP_DECIZIE_REAL_S && (!alertaReala || alertaReala.stare !== 'verificare')) {
      Festival.timp.viteza = VITEZA_ASTEPTARE_ALERTA;
    }
    if (alertaReala && alertaReala.stare === 'verificare' && !cardRealAratat && timpFilmS < 92) {
      Festival.timp.viteza = VITEZA_CARD_DESCHIS;
      deschideCardLive(alertaReala, 'APEL URGENTA SMURD', 'PERSOANA CAZUTA - ASTEAPTA CONFIRMARE');
      cardRealAratat = true;
    }
    if (!realDecis && timpFilmS >= TIMP_DECIZIE_REAL_S && alertaReala && alertaReala.stare === 'verificare') {
      decideAlerta(alertaReala, 'confirmat');
      ui.badge.textContent = 'CONFIRMAT - FAR ACTIV - SMURD TRIMIS';
      ui.badge.className = 'verde';
      realDecis = true;
    }
    if (!rezolvatAfisat && realDecis && alertaReala && alertaReala.stare === 'rezolvat' && alertaReala.tAjuns) {
      const gasit = Math.max(1, Math.round((alertaReala.tGasit || alertaReala.tNou) - alertaReala.tNou));
      const medici = Math.max(1, Math.round(alertaReala.tAjuns - (alertaReala.tConfirmat || alertaReala.tGasit)));
      ui.rezolvat.textContent = 'Rezolvat: gasit in ' + gasit + ' min, medici in ' + medici + ' min';
      ui.rezolvat.classList.add('vizibil');
      rezolvatAfisat = true;
    }
  }

  // Opreste regizorul ?auto=1 din camera.js sa nu preia camera sau deciziile inaintea filmului
  function sincronizeazaCuAuto() {
    Festival.alerte.forEach(function (a) {
      a.focusatDeCamera = true;
      a.vazutDeCamera = true;
      if (a.stare === 'verificare') a.asteptareAuto = 0;
    });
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
      gestioneazaAlarmaFalsa();
      gestioneazaCazReal();
      if (!finalAfisat && timpFilmS >= TIMP_ECRAN_FINAL_S) {
        ui.final.classList.add('vizibil');
        finalAfisat = true;
      }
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

  function laPasHarta(map) {
    sincronizeazaCuAuto();
    if (!hartaGata) {
      hartaGata = true;
      if (document.getElementById('start')) porneste();
      if (!pornit) {
        pornit = true;
        requestAnimationFrame(pasFilm);
      }
      return;
    }
    if (zborGeneral) executaZborGeneral(map);
    if (zborUrmarire) executaZborUrmarire(map);
  }

  function initializeaza() {
    Festival.pasi.push(sincronizeazaCuAuto);
    injecteazaStil();
    creeazaUi();
    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space') { e.preventDefault(); comutaPauza(); }
    });
    if (window.Harta) {
      Harta.onStep(laPasHarta);
      if (Harta.map) laPasHarta(Harta.map);
    }
  }

  initializeaza();
})();
