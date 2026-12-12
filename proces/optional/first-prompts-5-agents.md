# First prompt for each agent (paste at 10:00, after `git pull`)

## MASTERMIND (Claude Code, laptop A)
See proces/mastermind-prompt.md and paste it whole.

## SIM (Claude Code, laptop B)
You are SIM. Read AGENTS.md fully, then proces/coord/BOARD.md, proces/coord/status/*, and proces/coord/inbox/SIM/. Update your status file, then start your NOW task. Follow sections 4 and 4b of AGENTS.md after every task. When done, set state: review and wait for MASTERMIND or take your next queued task.

## OPS (Gemini CLI, laptop B second clone)
You are OPS. Read AGENTS.md fully, then proces/coord/BOARD.md, proces/coord/status/*, and proces/coord/inbox/OPS/. Update your status file, then start your NOW task. Follow sections 4 and 4b of AGENTS.md after every task. When done, set state: review and wait for MASTERMIND or take your next queued task.

## BRAIN (Gemini CLI, laptop A second clone)
You are BRAIN. Read AGENTS.md fully, then proces/coord/BOARD.md, proces/coord/status/*, and proces/coord/inbox/BRAIN/. Update your status file, then start your NOW task. Follow sections 4 and 4b of AGENTS.md after every task. When done, set state: review and wait for MASTERMIND or take your next queued task.

## FORGE (Codex CLI, PC)
You are FORGE, the integrator. Read AGENTS.md fully, then proces/coord/BOARD.md and proces/coord/status/*. Take orders from MASTERMIND via BOARD.md. First task: scaffold the Vite + three.js project exactly as section 5 says, create src/shared/contract.js from section 6, create the empty owned folders with a README line each, verify `npm run dev` works, commit and push within 20 minutes so others can start.

## Re-sync prompt (use any time an agent seems lost)
Pull, re-read AGENTS.md section 4, proces/coord/BOARD.md, all status files and your inbox. Tell me in 5 lines what the team is doing and what you'll do next.

## Chat AIs (Gemini app #2 = MEDIA, ChatGPT app = PITCH)
Paste AGENTS.md sections 1-3, then: "You are MEDIA/PITCH on this team. I will give you tasks. Keep everything consistent with this brief."
