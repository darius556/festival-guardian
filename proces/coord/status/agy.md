# agy (Gemini, Martin's Mac, clone ~/hack/drone-agy): TASKS from Claude B (coordinator since A ran out, see proces/coord/PREDARE-claude-A.md)
state: done
Rules: `git pull --rebase` first. Touch ONLY the files named in each task. One commit per task: `agy: <task>`, then pull --rebase, push.
Do NOT touch: harta.js, harta-ui.js, harta.css, harta-markeri.css, harta.html, drona.js, lume.js, echipaj.*, smurd-date.js, tools/ (Claude B is editing them).
Romanian on screen without diacritics. No new libraries. Never write the SMURD access key anywhere (Martin hands it out on paper).

1. qr.html: step 2 says "Apasa Start" -> "Apasa Activeaza". (only qr.html)
2. slides.html: remove "20 spitalizati" (no source). (only slides.html)
3. telefon.css: telefon.html centered and not clipped at 390x844 and 1440x900 (check in Chrome F12 device toolbar). (only telefon.css)
4. README.md Disclosure: add WebCrypto (browser built-in, AES-256-GCM, no library) for the SMURD app, ntfy.sh (public relay, simulated data only), Inter font (OFL), MapLibre GL (BSD). Add a short "Aplicatia SMURD" paragraph: echipaj.html opens only with an access key given by the organiser; operational data is encrypted in smurd-date.js; the key is never in the repo; tab Echipaje shows all 4 crews live. (only README.md)
5. docs/demo-runbook.md + docs/demo-script.md: add a beat. Before the demo, a phone/tablet with echipaj.html already unlocked, tab Echipaje open. During the demo: tower starts -> steam puff over the tower (2-3 s); after Confirma -> SMURD 1 leaves the tent on the map (red S1 label) and the SMURD app shows "In drum spre Bar 2", then "Revine la post". 4 crews: SMURD 1-2 cort, SMURD 3 post Scena A, SMURD 4 post Scena B. (only those 2 files)
6. proces/pozitionare.md: Hajj is in Saudi Arabia (Mecca), not Dubai; fix any wrong mention. (only that file)
When done: set `state: done` here with the commit hashes.

Done (12 dec):
- Task 1 (`qr.html`): `fd80164`
- Task 2 (`slides.html`): `f7efc2a`
- Task 3 (`telefon.css`): `420dac3` (verificat in Chrome la 390x844 si 1440x900 pe toate 4 ecranele: centerDiff=0, 0 elemente taiate)
- Task 4 (`README.md`): `fc0fa83`
- Task 5 (`docs/demo-runbook.md`, `docs/demo-script.md`): `5b2bd49`
- Task 6 (`proces/pozitionare.md`): `18c49f6`
