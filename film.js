// film.js: regizor automat de 2 minute (120 s) pe harta 3D MapLibre, fara click-uri.
// Citeste: Festival (cfg, drone, alerte, oameni, turnuri, medici, docuri, timp, camera), Harta (map, onStep, metriInLngLat, urmareste, vedereGenerala, comutaStrat).
// Scrie: miscari cinematice flyTo pe fiecare functie noua (termic, Investigheaza Termic+Optic cu zoom, puf ceata, zona densa langa scena, schimb baterie, far 3D + SMURD S1).

(function () {
  'use strict';

  const DURATA_FILM_S = 120;             // s: durata totala a showcase-ului (2 minute)
  const TIMP_FADE_TITLU_MS = 200;        // ms: tranzitie scurta intre titluri
  const TIMP_DECIZIE_FALS_S = 41;        // s: operatorul respinge alarma falsa in Investigheaza
  const TIMP_REVENIRE_FALS_S = 44;       // s: camera se retrage scurt dupa alarma falsa
  const TIMP_DECIZIE_REAL_S = 99;        // s: operatorul confirma interventia in Investigheaza
  const TIMP_ECRAN_FINAL_S = 115;        // s: apare ecranul final Protected by Festival Guardian
  const PAS_ZOOM_INV_S = 1.5;            // s: interval intre treptele automate de zoom in Investigheaza
  const TREPTE_ZOOM_FALS = 3;            // click-uri pe + in Investigheaza la alarma falsa (~x2.0)
  const TREPTE_ZOOM_REAL = 5;            // click-uri pe + in Investigheaza la cazul real (~x3.1+)
  const MINUT_FALS = 751;                // 12:31 sim: persoana pe patura la soare (LOC_FALS)
  const MINUT_CEATA = 782;               // 13:02 sim: turn de ceata pornit cu puf de abur la Bar 1
  const MINUT_CULOAR = 811;              // 13:31 sim: presiune mare in fata scenei (>3 oameni/m2)
  const MINUT_BATERIE = 823;             // 13:43 sim: schimb automat de baterie D2 in doc
  const MINUT_CAZUT = 841.5;             // 14:01.5 sim: persoana cazuta langa Bar 2 (LOC_CAZUT)
  const ID_OM_FALS = 100;                // id punct alarma falsa din lume.js
  const ID_OM_CAZUT = 102;               // id punct persoana cazuta reala din lume.js
  const VITEZA_DERULARE = 120;           // x: viteza pentru sareLaMinut
  const VITEZA_ASTEPTARE = 120;          // x: accelereaza scurt daca drona inca zboara spre tinta
  const VITEZA_INVESTIGATIE = 12;        // x: incetineste cat e deschis modalul Investigheaza
  const UNGHI_FINAL_PLUS = 28;           // grade: rotatie lenta la retragerea finala
  const PITCH_GENERAL = 55;              // grade: inclinare vedere generala
  const BEARING_GENERAL = 162;           // grade: scena principala jos-centru
  const PADDING_GENERAL = 56;            // px: incadrare curata a intregului perimetru
  const CURBA_ZBOR = 1.25;               // curba lina MapLibre flyTo
  const DURATA_ZBOR_URMARIT = 2800;      // ms: zbor lin spre D1 inainte de urmarire
  const DURATA_ZBOR_GENERAL = 3000;      // ms: revenire lina in vedere generala
  const DURATA_ZBOR_FINAL = 3800;        // ms: retragere cinematica finala
  const ZOOM_URMARIT_D1 = 18.0;          // zoom strans pe drona 3D D1 + strat termic
  const PITCH_URMARIT_D1 = 62;           // grade inclinare pe D1
  const DRONA_TERMIC_ID = 'D1';          // drona urmarita in modul termic
  const LOC_FALS = { x: 40, y: 40 };     // m harta: prima persoana (alarma falsa)
  const LOC_GROAPA = { x: 96, y: 18 };   // m harta: zona densa in fata Scenei A
  const LOC_DOCURI = { x: 118, y: 88 };  // m harta: linia docurilor de incarcare
  const LOC_CAZUT = { x: 172, y: 62 };   // m harta: persoana cazuta langa Bar 2
  const LOC_SMURD = { x: 175, y: 84 };   // m harta: traseu cort medical -> Bar 2 (eticheta S1)
  const MISCARE_REDUSA = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const STIL_FILM =
    'body.mod-film #antet, body.mod-film #panou, body.mod-film #start, body.mod-film .apel, ' +
    'body.mod-film #ui-flota, body.mod-film #ui-jos-stanga, body.mod-film #ui-vederi, ' +
    'body.mod-film #ui-comenzi, body.mod-film #ui-aplicatii, body.mod-film #ui-echipaj, body.mod-film #ui-toasturi, ' +
    'body.mod-film .perspective, body.mod-film .maplibregl-ctrl-group { display: none !important; }\n' +
    'body.mod-film #ui-status { top: 14px !important; z-index: 38; }\n' +
    'body.mod-film #investigatie { z-index: 44 !important; }\n' +
    '#film-bara { position: fixed; top: 0; left: 0; right: 0; height: 3px; background: rgba(255,255,255,0.12); z-index: 60; }\n' +
    '#film-progres { height: 100%; width: 0%; background: #0A84FF; }\n' +
    '#film-marca { position: fixed; top: 14px; left: 16px; z-index: 42; display: flex; align-items: center; gap: 10px; ' +
    'padding: 8px 14px; border-radius: 10px; background: rgba(16,19,24,0.82); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); ' +
    'border: 1px solid rgba(255,255,255,0.1); pointer-events: none; }\n' +
    '#film-marca img { width: 26px; height: 26px; border-radius: 6px; }\n' +
    '#film-marca .et { display: block; font: 600 9px/1.1 Inter, system-ui, sans-serif; letter-spacing: 0.12em; text-transform: uppercase; color: #8E8E93; }\n' +
    '#film-marca .nm { display: block; font: 600 13px/1.2 Inter, system-ui, sans-serif; color: #F5F5F7; }\n' +
    '#film-pauza { position: fixed; top: 14px; right: 16px; z-index: 61; padding: 6px 12px; border-radius: 999px; ' +
    'background: rgba(22,24,28,0.84); border: 1px solid rgba(255,255,255,0.12); color: #F5F5F7; font: 600 12px Inter, system-ui, sans-serif; }\n' +
    '#film-rezolvat { position: fixed; left: 50%; top: 68px; transform: translateX(-50%); z-index: 48; padding: 9px 20px; border-radius: 999px; ' +
    'background: rgba(48,209,88,0.94); color: #0B0D10; font: 600 14px Inter, system-ui, sans-serif; opacity: 0; transition: opacity 0.4s ease; pointer-events: none; }\n' +
    '#film-rezolvat.vizibil { opacity: 1; }\n' +
    '#film-titlu { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 50; max-width: 88vw; padding: 11px 22px; ' +
    'border-radius: 12px; background: rgba(16,19,24,0.86); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); ' +
    'border: 1px solid rgba(255,255,255,0.12); color: #F5F5F7; text-align: center; font: 600 clamp(16px, 2vw, 24px)/1.28 Inter, system-ui, sans-serif; ' +
    'opacity: 0; transition: opacity 0.4s ease; pointer-events: none; }\n' +
    '#film-titlu.vizibil { opacity: 1; }\n' +
    '#film-final { position: fixed; inset: 0; z-index: 55; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; ' +
    'background: rgba(11,13,16,0.92); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); color: #F5F5F7; opacity: 0; transition: opacity 0.7s ease; pointer-events: none; }\n' +
    '#film-final.vizibil { opacity: 1; }\n' +
    '#film-final img { width: 96px; height: 96px; border-radius: 22px; }\n' +
    '#film-final .supratitlu { font: 600 12px/1.2 Inter, system-ui, sans-serif; letter-spacing: 0.16em; text-transform: uppercase; color: #0A84FF; }\n' +
    '#film-final .nume { font: 600 clamp(30px, 4.2vw, 52px)/1.1 Inter, system-ui, sans-serif; }\n' +
    '#film-final .sub { font: 450 18px Inter, system-ui, sans-serif; color: #A1A1A6; text-align: center; max-width: 680px; padding: 0 20px; }';

  // Showcase 2 minute cu zoom cinematografic pe fiecare functie noua (ordine cronologica de simulare)
  const SCENARIU = [
    { timp: 0, actiune: 'ansamblu', titlu: 'Flota autonoma 3D - 6 drone in aer, 2 rezerve in doc', viteza: 50, termic: false },
    { timp: 12, actiune: 'urmareste-d1', titlu: 'Heat check din aer - semnaturi termice in timp real, fara recunoastere faciala', viteza: 55, termic: true },
    { timp: 26, actiune: 'zoom-fals', titlu: 'AI-ul doar semnaleaza - verificare live Termic si Optic', viteza: 45, termic: false, minut: MINUT_FALS,
      zbor: { x: LOC_FALS.x, y: LOC_FALS.y, zoom: 18.5, pitch: 64, bearing: 148, durata: 3000 } },
    { timp: 46, actiune: 'turn-ceata', titlu: 'Racorire automata cu ceata in zonele sigure - departe de scena', viteza: 45, minut: MINUT_CEATA,
      zbor: { zoom: 17.8, pitch: 60, bearing: 176, durata: 3000 } },
    { timp: 60, actiune: 'culoar', titlu: 'Langa scena: electronice, pirotehnice si presiune mare - fara apa, alerta de culoar', viteza: 45, minut: MINUT_CULOAR,
      zbor: { x: LOC_GROAPA.x, y: LOC_GROAPA.y, zoom: 17.4, pitch: 60, bearing: 162, durata: 3000 } },
    { timp: 74, actiune: 'schimb-baterie', titlu: 'Schimb automat de baterie in doc - acoperirea ramane continua', viteza: 60, minut: MINUT_BATERIE,
      zbor: { zoom: 17.2, pitch: 58, bearing: 150, durata: 2800 } },
    { timp: 84, actiune: 'a-doua-persoana', titlu: 'Persoana cazuta langa Bar 2 - verificare live Termic si Optic', viteza: 45, minut: MINUT_CAZUT,
      zbor: { x: LOC_CAZUT.x, y: LOC_CAZUT.y, zoom: 18.6, pitch: 65, bearing: 146, durata: 3200 } },
    { timp: 100, actiune: 'far-smurd', titlu: 'Confirmat - far aerian rosu/albastru si echipaj SMURD S1 direct la pacient', viteza: 65,
      zbor: { x: LOC_SMURD.x, y: LOC_SMURD.y, zoom: 17.3, pitch: 58, bearing: 142, durata: 3200 } },
    { timp: 112, actiune: 'final', titlu: 'Protected by Festival Guardian', viteza: 25 }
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
  let rezolvatAfisat = false;
  let finalAfisat = false;
  const cazFals = { alerta: null, deschis: false, decis: false, revenit: false, zoomuri: 0, ultimZoomS: 0 };
  const cazReal = { alerta: null, deschis: false, decis: false, zoomuri: 0, ultimZoomS: 0 };
  const ui = {};

  // ---------- stil si suprapuneri cinematice (Palantir-style calm)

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
    adaugaElement('film-marca',
      '<img src="assets/logo.webp" alt="" onerror="this.remove()">' +
      '<div><span class="et">Protected by</span><span class="nm">Festival Guardian</span></div>');
    ui.pauza = adaugaElement('film-pauza', 'PAUZA (Space)');
    ui.pauza.hidden = true;
    ui.rezolvat = adaugaElement('film-rezolvat', '');
    ui.titlu = adaugaElement('film-titlu', '');
    ui.final = adaugaElement('film-final',
      '<img src="assets/logo.webp" alt="" onerror="this.remove()">' +
      '<div class="supratitlu">Protected by</div>' +
      '<div class="nume">Festival Guardian</div>' +
      '<div class="sub">Monitorizare termica live - Decizie umana SMURD - Echipa DMT</div>');
    ui.progres = document.getElementById('film-progres');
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
      zoom: cam.zoom,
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

  // ---------- control automat modal Investigheaza (Termic + Optic + zoom)

  function deschideInvestigatie(alerta) {
    const card = document.querySelector('.apel[data-id="' + alerta.id + '"]') || document.querySelector('.apel');
    const btn = card && card.querySelector('.investigheaza');
    if (!btn) return false;
    btn.click();
    return true;
  }

  function apasaZoomInvestigatie() {
    const f = document.getElementById('investigatie');
    if (!f || f.hidden) return;
    const plus = f.querySelector('[data-zoom="+"]');
    if (plus) plus.click();
  }

  function decideInInvestigatie(alerta, stare) {
    const f = document.getElementById('investigatie');
    const sel = stare === 'confirmat' ? '.confirma' : '.fals';
    const btn = f && !f.hidden && f.querySelector('.butoane-apel ' + sel);
    if (btn) btn.click();
    else if (alerta && alerta.stare === 'verificare') decideAlerta(alerta, stare);
  }

  function inchideInvestigatie() {
    const f = document.getElementById('investigatie');
    if (!f || f.hidden) return;
    const x = f.querySelector('.inchide');
    if (x) x.click();
  }

  // ---------- utilitare simulare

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

  function punctSchimbBaterie() {
    const d = Festival.drone.find(function (x) { return x.mod === 'intoarcere'; }) ||
      Festival.drone.find(function (x) { return x.id === 'D2'; });
    return d ? { x: (d.x + LOC_DOCURI.x) / 2, y: (d.y + LOC_DOCURI.y) / 2 } : LOC_DOCURI;
  }

  // ---------- executie storyboard

  function executaActiune(moment) {
    Festival.timp.viteza = moment.viteza;
    arataTitlu(moment.titlu);
    if (moment.termic !== undefined) seteazaTermic(moment.termic);
    if (moment.minut) sareLaMinut(moment.minut);
    if (moment.actiune === 'ansamblu') zboaraLaGeneral(DURATA_ZBOR_GENERAL, BEARING_GENERAL);
    else if (moment.actiune === 'urmareste-d1') pornesteUrmarireDrona(DRONA_TERMIC_ID);
    else if (moment.actiune === 'turn-ceata') {
      inchideInvestigatie();
      const t = turnActivSauPrimul();
      zboaraCamera(Object.assign({ x: t.x, y: t.y }, moment.zbor));
    } else if (moment.actiune === 'schimb-baterie') {
      zboaraCamera(Object.assign(punctSchimbBaterie(), moment.zbor));
    } else if (moment.actiune === 'final') {
      inchideInvestigatie();
      ui.rezolvat.classList.remove('vizibil');
      zboaraLaGeneral(DURATA_ZBOR_FINAL, BEARING_GENERAL + UNGHI_FINAL_PLUS);
    } else if (moment.zbor) zboaraCamera(moment.zbor);
  }

  function gestioneazaZoomModal(caz, maxZoomuri) {
    if (!caz.deschis || caz.decis || caz.zoomuri >= maxZoomuri) return;
    if (timpFilmS - caz.ultimZoomS < PAS_ZOOM_INV_S) return;
    apasaZoomInvestigatie();
    caz.zoomuri++;
    caz.ultimZoomS = timpFilmS;
  }

  function gestioneazaAlarmaFalsa() {
    if (timpFilmS < 26 || timpFilmS >= 46) return;
    if (!cazFals.alerta || cazFals.alerta.stare !== 'verificare') cazFals.alerta = gasesteAlertaDupaOm(ID_OM_FALS);
    if (timpFilmS >= 31 && !cazFals.deschis && (!cazFals.alerta || cazFals.alerta.stare !== 'verificare')) {
      Festival.timp.viteza = VITEZA_ASTEPTARE;
    }
    if (cazFals.alerta && cazFals.alerta.stare === 'verificare' && !cazFals.deschis && timpFilmS >= 30) {
      if (deschideInvestigatie(cazFals.alerta)) {
        Festival.timp.viteza = VITEZA_INVESTIGATIE;
        cazFals.deschis = true;
        cazFals.ultimZoomS = timpFilmS;
      }
    }
    gestioneazaZoomModal(cazFals, TREPTE_ZOOM_FALS);
    if (!cazFals.decis && timpFilmS >= TIMP_DECIZIE_FALS_S) {
      decideInInvestigatie(cazFals.alerta, 'fals');
      arataTitlu('Alarma falsa respinsa de operator - drona revine in patrula');
      cazFals.decis = true;
    }
    if (!cazFals.revenit && timpFilmS >= TIMP_REVENIRE_FALS_S) {
      zboaraLaGeneral(DURATA_ZBOR_GENERAL, BEARING_GENERAL);
      cazFals.revenit = true;
    }
  }

  function gestioneazaCazReal() {
    if (timpFilmS < 84) return;
    if (!cazReal.alerta) cazReal.alerta = gasesteAlertaDupaOm(ID_OM_CAZUT);
    if (timpFilmS >= 88 && !cazReal.deschis && (!cazReal.alerta || cazReal.alerta.stare !== 'verificare')) {
      Festival.timp.viteza = VITEZA_ASTEPTARE;
    }
    if (cazReal.alerta && cazReal.alerta.stare === 'verificare' && !cazReal.deschis && timpFilmS >= 88 && timpFilmS < TIMP_DECIZIE_REAL_S) {
      if (deschideInvestigatie(cazReal.alerta)) {
        Festival.timp.viteza = VITEZA_INVESTIGATIE;
        cazReal.deschis = true;
        cazReal.ultimZoomS = timpFilmS;
      }
    }
    gestioneazaZoomModal(cazReal, TREPTE_ZOOM_REAL);
    if (!cazReal.decis && timpFilmS >= TIMP_DECIZIE_REAL_S) {
      decideInInvestigatie(cazReal.alerta, 'confirmat');
      cazReal.decis = true;
    }
    if (!rezolvatAfisat && cazReal.decis && cazReal.alerta && cazReal.alerta.stare === 'rezolvat') {
      ui.rezolvat.textContent = 'Pacient preluat de echipajul SMURD - interventie incheiata';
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
