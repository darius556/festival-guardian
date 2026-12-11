# AGENTS.md: shared brain for every AI on this team

Every AI working in this repo (Claude Code x2, Codex, Gemini CLI) reads this file first.
Claude Code reads it through CLAUDE.md, Gemini CLI through .gemini/settings.json, Codex natively.
Chat-only AIs (Gemini app, ChatGPT app) get it pasted in.

## 1. The project (one paragraph)

**Festival Guardian**: a browser simulation of a **fleet of autonomous drones** over a night festival crowd.
The drones split the venue into sectors and fly an optimized coverage pattern (lawnmower lanes, with extra passes over dense zones).
Their thermal cameras build a live heat map. When a zone gets dangerously hot, the system switches on a **ground misting/sprinkler tower** next to it
(drones never carry water: legally too hard). The drones also scan for people who have **fallen or look sick/hurt**.
The AI only flags: a **SMURD/ambulance operator sees the drone's livestream and CONFIRMS or REJECTS** (AI can be wrong).
On confirm, that drone descends and **hovers as a beacon** (flashing red/blue light + beep) so the medic team finds the person fast.
**Batteries are part of the system:** drones live in charging docks at the venue edge, and when one runs low another takes over its sector automatically,
so coverage never drops. Built at HACKSTAGE (Bucharest, 12-13 Dec 2026), track: Live & Festivals.

Real-world anchor numbers (cite these, don't invent others): DJI Dock 3 + Matrice 4TD: 54 min max flight (lab), 27 min dock charge 15-95%,
640x512 thermal, IP55. Mist cannon (Electric Zoo festival): ~30 m throw, ~2,900 m2 per oscillating unit.

## 2. Hard rules (from the HACKSTAGE regulation)

- All product code is written during the event (Sat 12 Dec 10:00 onwards). No pre-made code.
- Open-source libraries are fine. Keep a list of every library and AI tool in README "Disclosure".
- No real personal data, no real people's faces/voices. Simulated, fictional data only.
- AI-generated images/video are labelled "AI-generated" wherever they appear.
- No third-party music/artist material without permission.
- Submission link (repo + demo video) by **Sun 13 Dec 10:00**. We aim for 09:30.

## 3. Team roster (who is who)

One lead, four builders, two chat helpers. Every builder has ONE job and owns its folders. Nobody else writes there.

| Agent | Tool / account | Machine | Owns (only writes here) | Job |
|---|---|---|---|---|
| MASTERMIND | Claude Code, Darius's Claude Pro | Laptop A (Darius) | `coord/BOARD.md`, `coord/DECISIONS.md`, `docs/` | Lead. Splits goals into tasks, assigns them, reviews every push, runs the council on decisions, re-plans. Writes no product code. |
| SIM | Claude Code, friend's Claude Pro | Laptop B (friend) | `src/sim/` | Hardest build job: 3D festival, 2,000-person crowd, drone, drone camera, thermal view, beacon light, medics walking |
| BRAIN | Antigravity CLI (agy), Darius's Gemini Pro | Laptop A (2nd terminal, own clone) | `src/detect/`, `src/ai/` | Heat/density grid, crush forecast, fall detection, Gemini vision triage + offline fallback |
| OPS | Antigravity CLI (agy), friend's Gemini Pro | Laptop B (2nd terminal, own clone) | `src/ops/`, `src/net/`, `ops.html`, `beacon.html`, `stage.html` | Everything a human looks at: SMURD dashboard, phone operator (QR + PeerJS), beacon phone page, artist stage screen, Romanian voice |
| FORGE | Codex CLI, friend's ChatGPT Plus (logged in on the PC) | Powerful PC (AnyDesk) | `src/shared/`, `src/main.js`, `index.html`, config, `scenario/`, `README.md` | Hands of the lead: scaffold, shared contract, wiring modules together, keeps main green, demo mode, deploy, recording |
| MEDIA | Gemini app, friend's Gemini | Browser/phone | `media/` (humans commit) | Veo b-roll clips, images, slide visuals |
| PITCH | ChatGPT app, friend's account | Browser/phone | `docs/pitch.md` (humans commit) | Pitch script, Q&A drilling, logo |

Humans: **Person A = Director** (talks to MASTERMIND, decides, watches the board, runs MEDIA/PITCH).
**Person B = Build lead** (keeps SIM, OPS, BRAIN and FORGE moving: approves prompts, tests in the browser, unblocks).

**Chain of command:** humans set goals → MASTERMIND turns them into tasks on `coord/BOARD.md` → builders execute and report in `coord/status/` → MASTERMIND reviews, accepts or sends back, re-plans.
Builders take orders only from BOARD.md (written by MASTERMIND or a human). MASTERMIND's decisions are logged in `coord/DECISIONS.md`. A human can overrule anything.

## 4. How we coordinate (read carefully, follow every time)

The repo is the shared memory. Nothing exists unless it is committed and pushed.

**Before starting any task**
1. `git pull --rebase`
2. Read `coord/BOARD.md` (your orders from MASTERMIND) and every `coord/status/*.md` (what the others are doing).
3. Read your inbox: `coord/inbox/<YOUR_NAME>/`. Act on messages, then delete the files you handled.
4. Update `coord/status/<YOUR_NAME>.md` (state: working, task, files you will touch).

**While working**
- Write only inside the folders you own (table above). Need a change elsewhere? Send a message to the owner.
- Need something from another agent? Create a new file `coord/inbox/<TARGET>/<HHMM>-from-<YOU>.md`
  with: what you need, why, and the exact interface you expect. One file per message (never edit someone else's file).
- Shared types/events live in `src/shared/contract.js`. Only FORGE edits it. Ask FORGE via inbox to change it.
- When you finish a task, set `state: review` in your status file. MASTERMIND reviews and moves it to DONE or sends it back via your inbox.

**After every finished task (small, every 20-40 min)**
1. Make sure `npm run dev` still starts and the page loads with no console errors.
2. Commit only your folders: `git add src/<yours> coord/status/<YOU>.md coord/inbox` and a clear message `SIM: crowd instancing 2k agents`.
3. `git pull --rebase` then `git push`. If a conflict touches a file you don't own, stop and tell your human.
4. Update your status file: done items, next item, blockers, rough % of your usage limit left if you know it.

**MASTERMIND's review loop** (every 30-45 min, short bursts to save Claude usage): `git pull`, `git log --oneline -20`, read all status files and `coord/inbox/MASTERMIND/`, skim diffs only of tasks in `review`, run the council only on real decisions, update BOARD.md, log decisions, push.

**If you hit a usage limit**: write `state: rate-limited until HH:MM` in your status file and push. Humans move the task to another agent.

## 4b. How to code on build day (ponytail rules)

- Smallest complete change that makes the demo better. No refactors, no abstractions "for later", no config systems.
- If it isn't visible in the 90-second demo, don't build it.
- Every feature after 15:00 goes behind a URL flag (e.g. `?phone=1`) and merges only after it works 3 times in a row.
- Look up library APIs with the **Context7** MCP tool before writing three.js, Vite, PeerJS or @google/genai code. Don't guess APIs from memory.
- Stuck for more than 15 minutes? Stop, write `state: blocked` + the error in your status file, tell your human.

## 5. Tech stack (decided, don't change without a human)

- Vite + plain JavaScript (ES modules) + three.js. No framework, no TypeScript (speed).
- `index.html` = simulation view (big 3D scene + drone camera picture-in-picture).
- `ops.html` = SMURD operator dashboard (open in a second window, or on a phone).
- Sim → Ops link: `BroadcastChannel('festival-guardian')` for same-browser windows.
  Stretch: PeerJS/WebRTC so the operator view works on a phone.
- AI triage: Gemini API (`@google/genai`), key in `.env.local` as `VITE_GEMINI_API_KEY`, never committed.
  Always have a rule-based fallback so the demo works offline.
- Deterministic **demo mode** (`?demo=1`): a scripted 90-second timeline that always triggers the same incidents.

## 6. Shared contract (spec: FORGE implements it at 10:00 in `src/shared/contract.js`)

Messages on the channel, all `{ type, t, ...payload }`, t = sim time in seconds:
- `drone:telemetry` { id, pos:{x,y,z}, heading, battery 0-100, sector, mode: 'docked'|'charging'|'takeoff'|'patrol'|'investigate'|'await-confirm'|'hover-beacon'|'return' }
- `fleet:update` { coverage 0-100, airborne, charging, docks:[{id, droneId, charge}] }
- `tower:update` { id, pos:{x,z}, on, reason }   // misting tower switched on/off (auto on overheat, operator can override)
- `heatmap:update` { cols, rows, cellSize, cells: number[] }   // 0..1 risk per cell
- `incident:new` { id, kind: 'fall'|'sick'|'overheat'|'crush', droneId, pos:{x,z}, severity: 1-3, confidence, snapshot?: dataURL, triage?: string }
- `incident:update` { id, status: 'detected'|'awaiting-operator'|'confirmed'|'rejected'|'dispatched'|'on-scene'|'resolved' }
- `ops:confirm` { id }  /  `ops:reject` { id }  /  `ops:dispatch` { id, team }  /  `ops:tower` { id, on }
- `video:frame` { jpeg: dataURL }   // drone camera, ~8 fps, only while an incident is open

Detection thresholds (BRAIN owns, tune live):
- Density: > 4 people/m² = warning, > 5 people/m² = danger (commonly used crowd-safety range).
- Overheat: cell heat index above threshold for > 10 s.
- Fall: agent body is horizontal + speed ≈ 0 for > 5 s + warm signature.

## 6b. Scope

**MUST (core, working 3x in a row by 15:00):**
1. Fleet of 4 drones taking off from docks, sector split + lawnmower coverage pattern. (SIM)
2. Thermal view + heat grid; overheat zone switches on the nearest misting tower (visible spray, heat drops). (SIM + BRAIN)
3. Fall/sick detection -> drone holds -> operator livestream -> CONFIRM or REJECT. Show one REJECT (false alarm) and one CONFIRM. (BRAIN + OPS)
4. Beacon hover (strobe + beep) + medics walk to it. (SIM + OPS)
5. Battery HUD per drone + automatic swap: low drone returns to dock, a charged one takes its sector; coverage stays 100%. (SIM + OPS)

**SHOULD (after 15:00, in this order, each behind a flag):**
1. Phone operator via QR (PeerJS), vibrate + sound on alert. (OPS)
2. Physical beacon phone page (strobe + beep). (OPS)
3. Adaptive pattern: extra passes over dense zones. (SIM + BRAIN)
4. Crush forecast + artist stage screen ("ask the pit to step back"). (BRAIN + OPS)
5. Gemini triage text on drone snapshots. (BRAIN)
6. Romanian voice alerts. (OPS)
7. After-show heat + incident report. (FORGE)

**CUT:** drones carrying water, face recognition, real drone hardware, anything not visible in the 90 s demo.

## 7. Style

Small files, one job each. Comments only where the intent isn't obvious.
Visual target: night festival, dark blue ground, neon stage, thermal view in an inferno colormap.

## 8. The demo scenario (what everything we build must make possible)

`?demo=1` plays this timeline every time, identically. The live pitch demo is this script.

| Sim time | What happens on screen | Who builds it |
|---|---|---|
| 0-10 s | Night festival, 2,000 people. 4 drones lift off from docks at the venue edge, split into 4 sectors, fly lawnmower lanes. Battery HUD + "Coverage 100%". | SIM, OPS |
| 10-25 s | Thermal view on. Heat grid on the ops map. A drone sees someone sitting down: AI flags "possible fall", operator watches the feed and clicks **REJECT** (false alarm, logged). | SIM, BRAIN, OPS |
| 25-40 s | Front-left pit overheats (density > 5/m2, heat rising). Amber alert; **misting tower T2 switches on**, spray visible, the zone cools on the map. | SIM, BRAIN, OPS |
| 40-50 s | Drone D3 hits 20% battery, flies back to its dock; charged D5 takes off and takes over sector 3. Coverage never drops below 100%. | SIM, OPS |
| 50-60 s | A person near the right bar collapses and stops moving. D2 flags **PERSON DOWN** (confidence shown) and holds position. | SIM, BRAIN |
| 60-70 s | Ops dashboard red: livestream, map pin, AI note. Operator clicks **CONFIRM**, then **DISPATCH SMURD team 2**. | OPS, BRAIN |
| 70-85 s | D2 descends to ~8 m, red/blue strobe + beep. Medics walk from the medical tent toward the beacon. Timer counts. | SIM, OPS |
| 85-90 s | Medics on scene, **RESOLVED**. "Time to locate 9 s, time to reach 31 s." D2 resumes its sector. | all |

## 9. Why this matters (use it in README and UI copy)

- Big Romanian festivals (Untold, Electric Castle, Neversea, Beach, Please!) have tens of thousands of people per night.
  Beach, Please! 2024 logged 1,500+ medical interventions incl. 99 fainting cases; Untold 2016 had 1,640 people assisted, 35 hospitalised.
- The hard part for medics is not treating, it's *finding* a person on the ground in a dark, packed crowd, and seeing crushes form before they happen.
- Our drone: sees from above, at night, by heat; tells the SMURD operator exactly where; and turns itself into a beacon the team can walk to.
- Human in the loop: the AI only flags, the operator confirms. No face recognition, no recording unless there's an incident.
- Name of the product: **Festival Guardian** (working name, humans may change it).

## 10. UI copy and language

Operator dashboard in English with Romanian labels where it's natural (e.g. "Echipaj SMURD 2", "Persoană căzută").
Severity colours: green = clear, amber = warning, red = person down / crush. Big buttons, readable from 3 m (it will be on a projector).

## 11. Token safety: never cut mid-job

- **Small tasks only** (20-45 min). A cutoff then loses at most one task.
- **The runner commits for you, only after a clean finish.** If you crash, time out, hit your limit or break `npm run build`,
  your partial work is parked on a `wip/<AGENT>-<time>` branch and MASTERMIND gets a handoff. Main never gets half-done code.
- **Feel the limit coming?** Stop, write in your status file: `state: rate-limited until HH:MM`, what's done, what's left, files touched. That is the handoff.
- **Short contexts:** one task per session. Interactive users: `/clear` between tasks. Don't read whole folders, read the files you need.
- **Gemini note:** Gemini CLI no longer serves personal AI Pro accounts (since 18 Jun 2026). Gemini Pro seats run through Antigravity CLI (`agy`). The free AI Studio API key is for the demo's triage call and as a last-resort `gemini` CLI backup.
- **Failover map** (backup takes the task: `node runner.mjs <ROLE> <clone> <backup-cli>`):

| Down | Backup | How |
|---|---|---|
| MASTERMIND (Claude #1) | Antigravity (Darius) runs MASTERMIND role; BRAIN pauses | `node runner.mjs MASTERMIND ../drone-mastermind agy` |
| SIM (Claude #2) | Codex on the PC | `node runner.mjs SIM ../drone-forge-sim codex` (2nd clone on PC) |
| BRAIN (Gemini #1) | Codex on the PC | `node runner.mjs BRAIN ../drone-forge-brain codex` |
| OPS (Gemini #2) | Claude #2 after SIM's task | `node runner.mjs OPS ../drone-ops claude` |
| FORGE (Codex) | Claude #1 (MASTERMIND does small wiring) | `node runner.mjs FORGE ../drone-forge claude` |

- **Last known good:** after every passed gate FORGE tags it: `git tag lkg-1500 && git push --tags`, and copies the built demo to `demo-frozen/`.
  Risky change goes bad? `git checkout lkg-1500` and demo from there.
