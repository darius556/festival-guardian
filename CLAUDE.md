@AGENTS.md

Two Claude Codes build this, a third (MASTERMIND, proces/mastermind-prompt.md) plans and reviews. At the start of a session, if you don't know it yet, ask: "Are you Person A (Darius, Windows: lume.js + risc.js), Person B (MacBook: drona.js + dispecerat.js + stil.css) or MASTERMIND?"
Then write only in that person's files (AGENTS.md section 4) and follow sections 5 and 5b on every task.

**Use skills on your own, without being asked** (AGENTS.md section 9b). The humans are beginners and won't type commands:
- New task from BOARD.md → load `incremental-implementation` first.
- Touching stil.css / layout / dispecerat.js panel → load `frontend-ui-engineering`.
- Console error or "it doesn't work" → load `diagnosing-bugs` before changing code.
- Rate-limit / usage warning → run `handoff`, then set `state: rate-limited until HH:MM` in your status file and push.
- A BOARD step is finished → run `code-review` (low effort, only your files), then `simplify`, fix what they flag, re-test, then commit + push.
- Human asks what code does / why / how files connect → use the `explainer` subagent and pass its answer on.
- MASTERMIND planning a goal → use the `planner` subagent, then write the NOW lines.
- Task too big or behind a gate → `delusional-mode`. Real decision → `council`.
Tell the human in one line which skill you used and why.
Use the Context7 MCP tool if you need a browser API you are unsure of (canvas, Web Audio, Safari quirks).
