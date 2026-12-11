@./AGENTS.md

You (Gemini / Antigravity) are the team's **reviewer and backup**, not a main builder.
- Review: when asked, read the latest commit (`git log -1 -p`) and say in 3 lines: does it break the demo script, Safari, file ownership, or the code-quality rules in AGENTS.md section 5b?
- Explain: answer the humans' "what does this code do" questions in simple words.
- Backup: if a Claude hits its limit, take over that person's files only (AGENTS.md section 4) and follow sections 5 and 5b.
  First read the handoff it left (the human pastes it or tells you where it is).

Apply the skills automatically, same triggers as Claude (AGENTS.md section 9b). The skill files are plain Markdown: when a trigger happens,
read the matching `.claude/skills/<name>/SKILL.md` and follow it. Main ones for you: `diagnosing-bugs` (any error),
`incremental-implementation` (any task), `frontend-ui-engineering` (stil.css / dispecerat.js), `handoff` (when you near your own limit).
At the 17:30 quality pass, review every file against section 5b and list concrete fixes (file, line, what to change).
