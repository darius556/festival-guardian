# Tool setup (one page, the only one)

Full step-by-step guides live in the hackstage-tools repo: `LAPTOP-SETUP-WINDOWS.md` (Darius, laptop A) and `LAPTOP-SETUP-MAC.md` (friend, MacBook).

## Who runs what
| Machine | Human | Main AI | Helpers |
|---|---|---|---|
| Windows laptop A | Darius = Person A | Claude Code #1 → `lume.js`, `risc.js` | Antigravity `agy` (Darius's Gemini Pro) = reviewer/backup |
| MacBook B | friend = Person B | Claude Code #2 → `drona.js`, `dispecerat.js`, `stil.css` | Antigravity `agy` (friend's Gemini Pro) = reviewer/backup |
| MacBook B, 3rd terminal | friend | Codex (friend's ChatGPT Plus), own folder `drone-codex` | README, slides, video edit |
| PC at home (AnyDesk) | - | spare: video render, backup browser | |
| phones/browser | both | ChatGPT app = pitch; Gemini app = Veo b-roll | |

## Installs
- Git + Node 20+ on both laptops. Claude Code on both. Antigravity CLI (`agy`) on both (Gemini CLI no longer serves personal Pro accounts since 18 Jun 2026).
- Browsers: Chrome (Windows) and Safari (Mac). Safari: Settings → Advanced → "Show features for web developers" (Develop menu, console).
- No npm packages for the product. Open `index.html` directly.

## Context7 (optional, for checking browser APIs)
Claude Code: `claude mcp add --scope user --header "Authorization: Bearer YOUR_KEY" --transport http context7 https://mcp.context7.com/mcp`

## Gemini context
`.gemini/settings.json` uses `{"context":{"fileName":["AGENTS.md","GEMINI.md"]}}` and GEMINI.md imports `@./AGENTS.md`.

## Optional extra: 5-agent orchestration
Runner + Mission Control (hackstage-tools repo) and the old 5-agent prompts in `proces/optional/` are extras. MASTERMIND itself is core now: see AGENTS.md 5a. Use them only if the A/B pair is ahead at the 15:00 gate.
