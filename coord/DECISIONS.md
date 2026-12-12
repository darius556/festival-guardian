# DECISIONS (MASTERMIND appends, newest at top)

Format:
## HH:MM  <decision in one line>
- Options considered:
- Council verdict: Go / No-Go / Pivot, score impact (Impact/Func/Orig/Appl/Pres)
- Cut: what we drop because of this
- 2026-12-11 Merged plans: 2D canvas, no build step, 2 owners (A/B), fleet of 3 drones, towers with no-mist-on-crush rule. 5-agent setup moved to docs/optional.

## 11:50 UI handover (Darius, captain)
Darius finds the UI cluttered and misaligned and wants one coherent design. From now **A owns stil.css and dispecerat.js** (layout + drawing).
B keeps drona.js (fleet logic, beacon) and helps test. B: please do not edit stil.css / dispecerat.js any more; push what you have now. Need a UI change? Write it under asks in coord/status/B.md.
