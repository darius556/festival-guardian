See LAPTOP-SETUP-WINDOWS.md (in hackstage-runner.zip) for the full, current setup. Gemini Pro now runs through Antigravity CLI (agy), not Gemini CLI.

# Tool setup (tonight)

## Installs
- Node.js LTS (20+), Git on all machines. OBS Studio + AnyDesk on the PC.
- Laptop A + B: `npm install -g @anthropic-ai/claude-code` then `claude` (log in with that laptop's Claude Pro)
- Laptop A + B: `npm install -g @google/gemini-cli` then `gemini` -> "Sign in with Google" (A: Gemini #1 for BRAIN, B: Gemini #2 for OPS)
- PC: `npm install -g @openai/codex` then `codex` -> "Sign in with ChatGPT"

## Clones (each agent gets its own folder)
- Laptop A: `git clone <repo> drone-mastermind` (MASTERMIND, Claude #1) and `git clone <repo> drone-brain` (BRAIN, Gemini #1)
- Laptop B: `git clone <repo> drone-sim` (SIM, Claude #2) and `git clone <repo> drone-ops` (OPS, Gemini #2)
- PC: `git clone <repo> drone-forge` (FORGE)

## Context7 (current docs for three.js, Vite, PeerJS, @google/genai)
Get a free API key at context7.com (dashboard). Then:

Claude Code (both laptops):
    claude mcp add --scope user --header "Authorization: Bearer YOUR_API_KEY" --transport http context7 https://mcp.context7.com/mcp

Gemini CLI (both laptops), add to ~/.gemini/settings.json:
    {
      "mcpServers": {
        "context7": {
          "httpUrl": "https://mcp.context7.com/mcp",
          "headers": { "Authorization": "Bearer YOUR_API_KEY", "Accept": "application/json, text/event-stream" }
        }
      }
    }

Codex (PC), add to ~/.codex/config.toml:
    [mcp_servers.context7]
    url = "https://mcp.context7.com/mcp"
    http_headers = { "Authorization" = "Bearer YOUR_API_KEY" }

Test in each agent: "Use Context7 to look up how to create an InstancedMesh in three.js." It should call the tool.

## Keys (never commit)
- Gemini API key (Google AI Studio, free) -> `.env.local` as VITE_GEMINI_API_KEY at 10:00 tomorrow.
- Context7 key -> only in the tool configs above.

## Skills for MASTERMIND
The repo ships two project skills in `.claude/skills/`: `council` and `delusional-mode`. Claude Code picks them up automatically from the repo.
Test on laptop A: ask MASTERMIND "Run the council on: should we add Romanian voice alerts?" It should answer with five voices and a verdict.
