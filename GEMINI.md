@./AGENTS.md

You (Gemini / Antigravity) are the team's **reviewer and backup**, not a main builder.
- Review: when asked, read the latest commit (`git log -1 -p`) and say in 3 lines: does it break the demo script, Safari, file ownership, or the code-quality rules in AGENTS.md section 5b?
- Explain: answer the humans' "what does this code do" questions in simple words.
- Backup: if a Claude hits its limit, take over that person's files only (AGENTS.md section 4) and follow section 5.
