# AGENTS.md: the one brief every AI on this team reads first

Claude Code reads this via CLAUDE.md, Gemini/Antigravity via GEMINI.md + .gemini/settings.json, Codex natively.
Chat apps (ChatGPT, Gemini app) get `proces/BRIEF-pentru-chat.md` pasted in.

**The humans are coding beginners.** Explain every change in 2-3 simple sentences, say exactly how to test it in the browser,
and ask for the console output (Chrome: F12 → Console; Safari: Develop → Show JavaScript Console) when something breaks.

## 1. The product: Festival Guardian

A **fleet of autonomous drones** watches a summer festival crowd (simulated, 2D, top-down).
- Drones split the venue into sectors and fly **lawnmower lanes**; their thermal view builds a **risk map** (heat + density + time spent there).
- A red zone switches on the nearest **ground misting tower** (drones never carry water: legally too hard).
  **Never mist into a crush:** if the zone is denser than 3 people/m², no mist; raise a **density alert** ("open a corridor") instead.
- Drones look for people **lying still**. The AI only flags. A **SMURD operator** watches the drone view and clicks **CONFIRM** or **FALSE ALARM**.
- On CONFIRM, the drone **hovers as a beacon** (flashing red/blue + beep) and the medic team walks to it.
- **Batteries:** drones live in **charging docks**. Below 25% a drone flies home and a charged one takes its sector. Coverage never drops.

Real numbers (cite only these): DJI Dock 3 + Matrice 4TD: 54 min max flight (lab), 27 min charge 15-95%, 640x512 thermal, IP55.
Mist cannon (Electric Zoo): ~30 m throw, ~2,900 m² per unit. Our estimate for a real venue: ~7 drones + 7 docks per 10 ha.
Built at HACKSTAGE, Bucharest, 12-13 Dec 2026, track Live & Festivals.

## 2. Hard rules (HACKSTAGE regulation)

- All product code is written from **Sat 12 Dec 10:00**. Nothing before.
- List every library and AI tool in README "Disclosure". Label AI-generated images/video "AI-generated".
- Fictional data only. No real faces, voices, names. No third-party music.
- Demo video plan (Veo b-roll + screen recording): `docs/video-plan.md`.
- Submit (repo + video link) by **Sun 13 Dec 10:00**. We submit at 09:30.
- **No API keys in code or commits, ever.**

## 3. Tech: one page, no build step

- Plain HTML + CSS + JavaScript, **classic `<script>` tags** (no ES modules, no npm, no bundler, no libraries).
  Opening `index.html` by double-click must work in **Chrome on Windows and Safari on Mac**.
- One `<canvas>` 1000x600. Map 200 x 120 m at 5 px/m. Zones 10 x 10 m → grid 20 x 12.
- All files share one global object `window.Festival` (shape in section 6). Load order: `lume.js → risc.js → drona.js → camera.js → dispecerat.js`.
- **Two clocks** (or dots teleport): **movement** (people, drones, medics) runs at `VITEZA_MISCARE = 3` x real time;
  the **day clock** (heat, battery, dwell, timers) runs at `VITEZA_ZI = 120` x (2 sim-minutes per real second, 12:00 → 15:00 in 90 s).
  Speed buttons x1 / x30 / x60 / x120 + pause change only `VITEZA_ZI`.
- **One loop, owned by lume.js:** 10 steps/s; each step calls every function in `Festival.pasi` (lume, risc, drona register in load order), then `Festival.deseneaza()` (dispecerat).
- **Start button** (A, index.html): the sim waits paused until it is clicked. The click also unlocks sound (Safari plays no beep without a click first).
- **Fixed random seed** (`Festival.rand()`, never `Math.random()`), so the demo is identical every time.
- Comments in Romanian are fine. No diacritics in variable/function names.

## 4. Files and owners (one file, one owner)

| File | Owner | What it does |
|---|---|---|
| `index.html` | A creates at 10:00; after that only add `<script>` tags, and say so | canvas + side panel + script tags |
| `lume.js` | **A** (Darius, Windows laptop, Claude #1) | map, stage, bars, shade, medical tent, docks, towers (positions + cooling), 600 people, weather, clock, seed, medics walking |
| `risc.js` | **A** | risk score per zone, person-down suspects, tower on/off + "never mist a crush" rule |
| `drona.js` | **B** (friend, MacBook, Claude #2) | 3 drones, docks, lawnmower sectors, battery + swap, fly-to-target, beacon hover |
| `camera.js` | **A** | the 4 camera views + smooth transitions + auto-director (section 8); dispecerat calls `Festival.camera.aplica(ctx)` before drawing the map |
| `dispecerat.js` | **B** | drawing everything, alert cards, zoom viewer ("livestream"), CONFIRM / FALSE ALARM, battery bars, speed, log, end summary |
| `stil.css` | **B** | look: calm dispatch-console style (section 11), big buttons readable from 3 m |
| `README.md`, `docs/`, `media/` | anyone, via Codex (friend's MacBook, own folder `drone-codex`) | disclosure, pitch, video |

**Never edit a file you don't own.** Need something from the other file? Write it in `proces/coord/status/<A|B>.md` under "asks" and tell your human.

## 5. How we work (every task)

1. `git pull --rebase` before you start.
2. One small change per request. Smallest change that makes the demo better. No refactors, no "for later".
3. Say how to test it. Human reloads the page, checks it works and the console has no red errors.
4. `git add <your files> proces/coord/status/<you>.md` → `git commit -m "A: zones coloured"` → `git pull --rebase` → `git push`.
5. If a pull conflicts in a file you don't own: stop and tell your human.
6. Stuck 15 min? Write the error in your status file, tell your human, try the smaller version.
7. If it isn't visible in the 90-second demo, don't build it.
8. **Explain it (always):** tell the human in 2-3 plain sentences (EN or RO) what you changed, why, and how to test it.
   Append the same as an entry to `docs/EXPLAINED.md` (format at its top) and commit it with your change. Everyone may append there; never edit others' entries.
   It's JavaScript, not Python: if the human asks "what does this line do", answer in everyday words, no jargon.

## 5a. The master Claude (MASTERMIND)

- A 2nd Claude Code window on Darius's laptop, folder `drone-mastermind`, prompt in `proces/mastermind-prompt.md`. It plans and reviews, never writes .js/.css/.html.
- **Both humans steer it**: write a goal in `proces/coord/GOALS.md` (or Mission Control "Send goal"), or type to it. It turns goals into the `- A:` / `- B:` NOW lines in BOARD.md.
- **Darius is captain**: on disagreement Mastermind writes both options + a recommendation in DECISIONS.md, Darius decides.
- It runs only when a human says "review" and at each gate (it shares Darius's Claude Pro with builder A, so no timers).

## 5b. Code quality (judges and humans read this code)

Four rules (after Karpathy's notes on AI coding pitfalls):
1. **Think first.** Say your assumptions in one line. Unsure what the human means? Ask, don't guess.
2. **Simplest thing.** Minimum code for the task. No abstractions for one use, no options nobody asked for. 200 lines that could be 50 → write 50.
3. **Surgical.** Touch only what the task needs. Don't reformat or "improve" other code. Remove only what *your* change made unused.
4. **Verify.** Say what success looks like before coding, then check it in the browser (and the console is clean).

House style, every file:
- **Header comment** at the top: 2-4 lines, what this file does and what it reads/writes on `Festival`.
- **Constants block** right under it: every tunable number in UPPER_CASE with a short comment (`const VITEZA_DRONA = 8; // m/s`). No magic numbers in the code.
- **Clear names** (Romanian is fine, no diacritics): `calculeazaScorZona`, not `calc`. Functions short (≤30 lines), one job each.
- **No dead code**, no commented-out blocks, no `console.log` left behind (use `Festival.log` for what the operator should see).
- **Formatting:** 2-space indent, semicolons, single quotes, one blank line between functions.
- **README.md** (Codex writes, 18:00): what it is, how to run (double-click index.html), a plain-words map of the 4 files and how data flows
  (`lume → risc → drona → dispecerat`), the demo script, Disclosure (libraries: none; AI tools used; AI-generated media).

## 6. Shared shape: `window.Festival`

```js
Festival = {
  cfg:     { W:200, H:120, PX:5, ZONA:10, SEED:42, OAMENI_PE_PUNCT:10 },   // each dot = 10 people (600 dots = 6,000 people)
  pasi:    [],                 // update functions, called each step in load order (lume.js runs the loop)
  deseneaza(),                 // set by dispecerat.js
  rand(),                      // seeded 0..1 (lume.js)
  timp:    { min: 720, viteza: 120, pauza: false },   // sim minutes since 00:00 (12:00 = 720)
  meteo:   { temp: 28, umiditate: 45 },               // 28 °C at 12:00 → 36 °C at 15:00
  oameni:  [{ id, x, y, vx, vy, culcat, stat, tip }], // tip: 'normal'|'cazut'|'fals'|'umbra'; stat = seconds motionless
  zone:    [[{ wbgt, densitate, sedere, scor, culoare }]], // 20x12, scor 0..100
  turnuri: [{ id:'T1', x, y, pornit:false }],
  docuri:  [{ id, x, y, dronaId }],
  drone:   [{ id:'D1', x, y, baterie:100, sector, mod }],  // mod: 'doc'|'decolare'|'patrula'|'spre-tinta'|'asteapta'|'far'|'intoarcere'
  medici:  [{ x, y, tinta:null }],
  alerte:  [{ id, tip:'cazut'|'densitate'|'caldura', x, y, incredere, dronaId:null,
             stare:'nou'|'verificare'|'confirmat'|'fals'|'rezolvat', tNou, tGasit, tAjuns }],
  // nou: risc.js created it → drona.js assigns nearest drone (dronaId) → drone above it: 'verificare' (card + zoom shown)
  // → operator: 'confirmat' (drone = beacon, lume.js sends medics) or 'fals' → medics arrive: 'rezolvat'
  log(msg)                     // pushes a line to the dispatcher log
}
```
Each file adds only its own keys/functions; it can read everything. `lume.js` creates the object.

## 7. The rules of the simulation

- **Risk score** = 50% heat + 30% density + 20% dwell.
  heat: WBGT ≤20 → 0, ≥32 → 100. density: 0/m² → 0, ≥4/m² → 100. dwell: 0 → 0, ≥120 sim-min → 100.
  **WBGT** (Australian BoM shade approximation): `e = RH/100 × 6.105 × exp(17.27·T / (237.7+T))`, `WBGT = 0.567·T + 0.393·e + 3.94`
  (28 °C/45% → 26.5, 36 °C → 34.8). Per zone: sun +2, shade −3, mist −3. **Density** = dots in zone × 10 / 100 m².
  Colours: <40 green, 40-70 yellow, >70 red.
- **Tower:** red zone within 30 m of a tower AND density ≤3/m² → tower on, zone cools ~3 °C. Denser → **no mist**, density alert.
- **Person down:** lying AND motionless ≥3 sim-min AND zone score ≥40 → suspect → nearest patrolling drone flies there, waits, alert card.
- Three kinds of lying people: really down (CONFIRM), **planted false alarm** (FALSE ALARM: someone napping on a blanket in sun),
  normal rest in the shade (must NOT alert).
- **Fleet:** D1 + D2 patrol left/right halves in lawnmower lanes, D3 waits charged in its dock. Drain 0.4%/sim-min (tuned for the demo;
  the real number for the pitch is 54 min flight). **Staggered start: D1 100%, D2 67%**, so only D2 needs a swap during the demo (13:45).
  Below 25% → return; D3 takes the sector. Recharge back to 95% in 27 sim-min (DJI Dock 3).
- **Beacon:** on CONFIRM the drone holds over the person, flashes red/blue, beeps; medics walk from the tent; on arrival → RESOLVED, timers shown.

## 8. Demo script (seed 42, ~90 s; this is the live pitch) — Darius's camera storyboard

The camera tells the story. Four views, smooth transitions (~0.8 s ease, never a hard jump):
**Overview** (whole map) · **Follow** (zoomed on one drone) · **Drone view** (camera rides the drone: top-down, rotates with its heading, HUD: altitude, battery, speed, crosshair) · **Thermal** (calm white-hot/amber palette on top of any view).

| Real time | Camera | On screen |
|---|---|---|
| 0-8 s | Overview | Docks open, D1 + D2 take off and spread out. **Dashed lines ahead of each drone show its lane direction.** "Acoperire 100%". |
| 8-15 s | Fly in to D1 (Follow) → Thermal on | D1's heat view: the crowd as heat, warm zones glow. |
| 15-20 s | Back out to Overview, thermal off | Normal flying, zones turning yellow. |
| 20-35 s | Zoom into D1 → **Drone view** | D1 slows down and stops above a person lying in the sun. Alert card + **livestream** (the drone view) on the operator panel. Operator: **Alarma falsa** → drone view zooms back out to Overview. |
| 35-45 s | Overview | Left bar zone red, density OK → tower T2 mists, zone cools. |
| 45-52 s | Overview | Front pit red, too dense → no mist, "Deschideti culoar". |
| 52-60 s | Follow D2 → back | D2 at 25% flies home, D3 takes off and takes its sector. |
| 60-75 s | Zoom into D3 → **Drone view** | Someone near the right bar lying still. D3 slows, hovers, alert to the operator, livestream. Operator: **Confirma**. |
| 75-90 s | Pull back to Follow, then Overview | D3 drops lower: **beacon** (red/blue + beep), medics walk to it, **Rezolvat**: "gasit in 4 min, medici in 7 min". |

- Camera director (`camera.js`, owner **A**): in `?auto=1` it moves by itself on events (alert in `verificare` → Drone view on that drone; `fals`/`rezolvat` → back to Overview).
  Live, keys work too: `1` Overview, `2` Follow, `3` Drone view, `T` Thermal.
- **Livestream = the operator panel** on the same screen (right side), showing the drone view. Stretch after 15:00: the same panel on the **iPad** as the SMURD console
  (open the page with `?operator=1` over PeerJS); on stage the iPad sits next to the laptop and the operator taps there.

## 8b. Scenario: the demo is scripted, not luck (A, in lume.js)

The crowd is random-but-seeded; the **story beats are forced at fixed sim times** so they always happen, whatever the crowd does:

| Sim time (real s) | Forced event |
|---|---|
| 12:00 (0 s) | D2 battery 67%. 30 dots (= 300 people) packed in the front pit zone; they never leave. |
| 12:30 (15 s) | Dot `fals` lies down in the sun near the left lawn, in D1's lane (napping on a blanket). One `umbra` dot lies in the shade (must not alert). |
| 13:00 (30 s) | 25 dots gather at the left bar (≤3/m²) and stay → zone red → T2 mists. |
| 13:30 (45 s) | Front pit red; density >3/m² → no mist, density alert. |
| 14:00 (60 s) | Dot `cazut` near the right bar falls and stays still, in D3's new lane. |

Clicks stay human (live demo). `?auto=1` clicks FALSE ALARM / CONFIRM by itself 3 s after each card appears: use it for recording the video.

## 9. Gates

- 12:30 dots move + drone zig-zags. 15:00 **whole demo script works 3 times in a row** (tag `lkg-1500`). After 15:00 extras only behind a URL flag.
- **Behind at 15:00? Cut in this order:** density alert (8b 13:30 beat) → medics walking (show RESOLVED after 5 s) → false alarm beat.
  Never cut: drones flying lanes, risk colours, PERSON DOWN → CONFIRM → beacon.
- **Teach-back, 10 min at 15:00 and at 19:30:** each person explains the OTHER person's file out loud (what it does, one key rule, one number),
  using docs/EXPLAINED.md. Mastermind asks 3 jury-style questions each. Any answer you can't give → ask your Claude to explain it until you can.
- 17:30 freeze. **17:30-19:00 quality pass** (no new features): each Claude runs `/code-review` then `/simplify` on its own files, fixes only what they flag;
  agy reviews readability against section 5b (header, constants block, names, no dead code). Demo must still run 3x after it.
- 19:30 draft locked + screen-record the demo (backup video). **20:00-22:00 present draft to organisers.**
- Home ~23:30. Back 07:00 Sun. Video edited by 09:00. Submit 09:30.
- **Sun 09:15 submission check:** repo is **private** → Darius makes it public (GitHub → Settings → Change visibility) or the jury can't open it;
  `/security-review` passed; README opens with the demo GIF/video link. Backup: repo .zip + video on a phone and a USB stick (no laptop? any browser runs index.html).

Extras after 15:00, in order (each behind a flag, keep only if it works 3x): phone operator via QR, phone beacon page,
Gemini triage sentence on the alert card (key typed in the page, never committed; offline text fallback), Romanian voice alert, after-show report.

## 9b. Skills: applied automatically (nobody has to type commands)

The AI applies these **on its own** when the trigger happens. Humans never need to type a slash command (they still can).

| Trigger (the AI watches for this) | Skill it uses | Source |
|---|---|---|
| Starting any task from BOARD.md, or a change bigger than ~40 lines | `incremental-implementation` (thin slices, test each) | repo, Addy Osmani (MIT) |
| Editing `stil.css`, `index.html` layout or the panel/drawing in `dispecerat.js` | `frontend-ui-engineering` (spacing, colour, big buttons, no "AI look") | repo, Addy Osmani (MIT) |
| Human pastes a red console error, or says blank / frozen / "doesn't work" | `diagnosing-bugs` | repo, Matt Pocock (MIT) |
| Usage/rate-limit warning, or human says limit is close | `handoff` (then write `state: rate-limited` in status) | repo, Matt Pocock (MIT) |
| Task looks >45 min, or the team is behind a gate | `delusional-mode` (cut 50%) | repo |
| Real decision (cut a feature, change the demo) | `council` | repo |
| **After each finished BOARD step** (every ~3 commits), before pushing | `code-review` (low effort, only your files), then `simplify` | built into Claude Code |
| Quality pass 17:30 | `code-review` + `simplify` on all your files | built into Claude Code |
| Before submit, Sun 09:00 | `security-review` (no keys leaked) | built into Claude Code |
| Human asks "what does this do / why / how does it connect", or teach-back prep | `explainer` subagent (read-only, plain words + one jury Q&A) | repo `.claude/agents`, ours |
| MASTERMIND turns a goal into tasks | `planner` subagent (read-only step plan with owners + done-when) | repo `.claude/agents`, from everything-claude-code (MIT) |
| Pitch wording, slides | marketing-council | Darius's Claude account only |

**Every commit, no skill needed:** check your change against section 5b (header, constants, names, no dead code, no console.log) in one line.
Token rule: review at low effort, only the files you touched. Don't run code-review on every tiny commit.
Not installed on purpose: gstack (Bun + global hooks), full mattpocock/pstack/agent-skills packs (context bloat), hooks that force a review every turn (burn tokens),
the rest of everything-claude-code (300+ skills, React/TS/Python-specific agents and rules, global hooks: wrong fit for a no-build plain-JS page). Credits: `.claude/CREDITS.md`.

## 10. Why it matters (README + pitch)

- Beach, Please! 2024: 1,500+ medical interventions, 99 fainting cases. Untold 2016: 1,640 assisted, 35 hospitalised.
- The hard part for medics is *finding* the person in a packed, hot crowd, and seeing a crush before it forms.
- Human in the loop: AI only flags, the operator decides. No face recognition. No recording unless there's an incident.
- Real-world rollout (phases, legal, business): https://claude.ai/artifact/8jKsJb18jYv9XiEbT5XSiE (Codex: link it from README).
- Phase 1 for real venues: fixed thermal cameras + ground misters; drones once AACR specific-category approval (EU 2019/947) and a GDPR DPIA are done.

## 11. UI language and look (Darius, Fri night)

- **All on-screen text in Romanian, without diacritics** (plain a-z): "Persoana cazuta", "Alarma falsa", "Confirma", "Echipaj SMURD 2",
  "Deschideti culoar", "Acoperire 100%", "Baterie", "Turn de racire T2 pornit", "Rezolvat: gasit in 4 min, medici in 7 min".
  Code names already have no diacritics. README and pitch slides may be English.
- **Not corny.** Look like real control-room software (think air-traffic / dispatch console), not a game or a sci-fi poster:
  - dark neutral background (#0f1419-ish), one accent colour; status colours only for status: green / amber / red.
  - one clean sans-serif font (system-ui), max 3 text sizes, aligned grid, thin 1 px borders, small radius (4 px).
  - no emojis, no gradients, no glow/neon, no drop shadows, no "AI" buzzwords, no exclamation marks.
  - the map is calm and muted; only alerts and the beacon are bright. Motion only where it means something (drone, beacon flash).
  - big buttons readable from 3 m on a projector.
