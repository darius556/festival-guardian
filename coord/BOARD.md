# BOARD: orders (written by MASTERMIND; humans may overrule)

Last updated: HH:MM by MASTERMIND
Current phase: 0 (setup)  |  Next merge checkpoint: 12:30

## NOW (one active task per agent)
- SIM:   -
- OPS:   -
- BRAIN: -
- FORGE: -

## NEXT (queue, top = first)
### SIM
- [ ] Festival ground, stage, lights (night scene)
- [ ] Crowd: 2,000 instanced people, wander + drift toward stage, dense pit at front
- [ ] Fleet: 4 drones + docks at venue edge, sector split, lawnmower lanes, drone camera picture-in-picture
- [ ] Battery drain + auto swap (low drone docks, charged drone takes its sector)
- [ ] Misting towers (3), spray effect when on
- [ ] Thermal camera mode for the drone view
- [ ] Fallen person: agent falls (rotates horizontal) and stops
- [ ] Medic team agents that walk to an incident
- [ ] Drone red/blue strobe light in beacon mode
### OPS
- [ ] Dashboard layout: map, live feed, incident list, big CONFIRM / REJECT / DISPATCH buttons, fleet battery panel, tower switches
- [ ] Receive channel messages, render live drone feed
- [ ] Alert sound + flashing red alert banner
- [ ] Beacon command back to sim (drone strobe is SIM's)
- [ ] (after 15:00) beacon.html phone page + phone operator via QR/PeerJS
- [ ] Incident timeline (detected → confirmed → dispatched → on scene → resolved) with timers
### BRAIN
- [ ] Density/heat grid from crowd positions (pure functions + quick tests)
- [ ] Fall detector
- [ ] Gemini vision triage on drone snapshot → short Romanian + English report, fallback text offline
### FORGE
- [ ] 10:00 scaffold: Vite + three.js, index.html, ops.html, src/shared/contract.js, folder skeleton
- [ ] Merge checkpoints, keep main runnable
- [ ] Demo mode ?demo=1 (scripted 90 s scenario)
- [ ] Deploy (GitHub Pages or Vercel), README with disclosure

## DONE
