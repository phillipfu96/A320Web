# MiniA320 Web — Progress (`PROGRESS.md`)

- [x] Phase 0: Base setup
- [x] Phase 1: Complete `src/sim/` + Vitest tests (`coldStart.test.ts` and `failures.test.ts`)
  - Implemented strictly typed pure-TS simulation engine (`src/sim/types.ts`, `src/sim/tick.ts`, `src/sim/presets.ts`, `src/sim/store.ts` via `zustand/vanilla` with zero React/DOM dependencies).
  - Implemented all 9 aircraft systems (`elec.ts`, `apu.ts`, `fuel.ts`, `bleed.ts`, `engines.ts`, `hyd.ts`, `adirs.ts`, `ecam.ts`, `flight.ts`) plus MCDU/FCU/EFIS/ECP domain actions.
  - Verified full Cold & Dark -> APU -> ADIRS -> Engine start -> Takeoff/AP tracking (`coldStart.test.ts`) and dynamic ECAM failure injection/resolution (`failures.test.ts`).
- [ ] Phase 2: `TopBar`, base SVG components, and `OverheadPanel`
- [ ] Phase 3: `MainPanel` (FCU, EFIS, PFD, ND, ECAM E/WD + SD + ECP)
- [ ] Phase 4: `PedestalPanel` (Thrust Quadrant + functional MCDU)
- [ ] Phase 5: `SPLIT VIEW`, responsiveness polish, full verification, and final push
