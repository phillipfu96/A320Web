# MiniA320 Web — Technical Specification (`SPEC.md`)

## 1. Product Vision
**MiniA320 Web** is a **pure 2D** Airbus A320 cockpit simulator for static web hosting (GitHub Pages), inspired by *A320 Sim* (Choose My Electric).
- **What it IS:** An interactive trainer for cockpit systems and flows (*Cold & Dark*, APU/engine start, ECAM failure management, FCU/MCDU operation) with smart simplifications in the flight model so it feels responsive and fun in 2D.
- **What it is NOT:** No 3D world, not a modern dashboard or SaaS app. No sidebars, no cards with `box-shadow`, no modern rounded corners, no decorative gradients, no welcome modals, and no long explanatory prose.

---

## 2. Visual & Interaction Contract (Non-Negotiable)
- **Direct-to-cockpit boot:** On page load, the user immediately sees the A320 panels filling 100% of the viewport (`100vw x 100vh`, no unnecessary scrolling).
- **Authentic Airbus palette:**
  - Panel background: `#4d5b68` (primary) and `#3c4854` (subpanels / inner frames).
  - Chassis / bezels: `#1e242b` and `#11151a`.
  - CRT/LCD displays (PFD, ND, E/WD, SD, MCDU): `#05070a`.
  - ARINC 429 display colors:
    - Green `#00ff41` (normal / active)
    - Cyan `#00e5ff` (selected / armed)
    - Amber `#ffaa00` (caution / fault)
    - Red `#ff2a2a` (critical warning)
    - Magenta `#ff44ff` (constraints / managed)
    - White `#f0f4f8` (labels / scales)
  - Typography: Technical monospace (`JetBrains Mono`, `Consolas`, `monospace`), panel labels in condensed UPPERCASE (`letter-spacing: 0.05em`).
- **Single fixed top bar (36px height, `#11151a` background, `#2b3440` bottom border):**
  - **Views:** `[ OVERHEAD ]` `[ MAIN PANEL ]` `[ PEDESTAL & MCDU ]` `[ SPLIT VIEW ]`
  - **State presets:** `[ COLD & DARK ]` `[ APU RUNNING ]` `[ READY FOR TAXI ]`
  - **Failure injector (toggles with red indicator when active):** `[ ENG 1 FIRE ]` `[ GEN 1 FAULT ]` `[ HYD G LO PR ]` `[ BLEED 1 FAULT ]`
  - **Sim controls:** `SIM 10Hz` indicator, `[ PAUSE/RUN ]`, and `[ RESET ]`.

---

## 3. Folder Architecture & Strict Separation
Importing React, DOM, or Canvas inside `src/sim/` is strictly forbidden. The entire aircraft must run and be testable in Node/Vitest without any UI.

```text
src/
├── sim/
│   ├── types.ts              # Strictly typed A320 state (AircraftState)
│   ├── store.ts              # Zustand store + user actions (toggleSwitch, setDetent, mcduKey...)
│   ├── presets.ts            # Cold & Dark, APU Running, Ready for Taxi
│   ├── tick.ts               # Deterministic loop (dt = 0.1s at 10Hz) calling each system
│   ├── systems/
│   │   ├── elec.ts           # AC/DC buses, batteries, generators, EXT PWR
│   │   ├── apu.ts            # APU start/shutdown sequence
│   │   ├── fuel.ts           # Tanks, pumps, burn, X-FEED
│   │   ├── bleed.ts          # Pneumatics, duct pressure, packs
│   │   ├── engines.ts        # CFM56-5B (N1, N2, EGT, FF, ignition, thrust)
│   │   ├── hyd.ts            # Green, Blue, Yellow (PSI)
│   │   ├── adirs.ts          # IR 1/2/3 alignment
│   │   ├── ecam.ts           # Green memos and amber/red alerts + dynamic checklist evaluator
│   │   └── flight.ts         # Simplified 2D kinematics (IAS, ALT, HDG, VS, lat/lon)
│   └── __tests__/
│       ├── coldStart.test.ts # Full Cold & Dark -> stabilized engines flow
│       └── failures.test.ts  # ECAM failure injection and resolution
└── ui/
    ├── components/           # KorryButton.tsx, RotarySelector.tsx, FireHandle.tsx, TopBar.tsx
    ├── overhead/             # OverheadPanel.tsx + SVG subpanels
    ├── mainpanel/            # MainPanel.tsx, FCU.tsx, PFDCanvas.tsx, NDCanvas.tsx, ECAM.tsx
    └── pedestal/             # PedestalPanel.tsx, ThrustQuadrant.tsx, MCDU.tsx
```

---

## 4. Detailed Systems Specification (`src/sim/`)

- **ELEC (`elec.ts`):**
  - Switches: `bat1`, `bat2`, `extPwr` (available on ground), `gen1`, `gen2`, `apuGen`, `busTie`, `acEssFeed`.
  - Computed buses: `dcBat`, `dcEss`, `ac1`, `ac2`, `acEss`.
  - Display power rule: Without `acEss` or `ac1`/`ac2`, DUs (PFD, ND, E/WD, SD, MCDU) are dark (black). On ground with `BAT 1+2` only, `dcBat` (28V) is powered and allows APU start; batteries slowly discharge unless `EXT PWR`, `APU GEN`, or `GEN 1/2` comes online.

- **APU (`apu.ts`):**
  - Switches: `masterSw`, `startPb`.
  - Sequence: Pressing `masterSw` opens the intake flap in 2s (`flapOpen = true`). Pressing `startPb` (with `bat1+bat2` and `flapOpen`), `N%` spools from 0 to 100% in ~8s, `EGT` peaks around ~620°C and settles at ~410°C. Above 95%, `avail = true` (green `AVAIL` light on `START` pushbutton) and enables `APU GEN` and `APU BLEED`.

- **FUEL (`fuel.ts`):**
  - Tanks: `left` (3200 kg), `center` (1500 kg), `right` (3200 kg). Pumps: `lTk1`, `lTk2`, `ctrTk1`, `ctrTk2`, `rTk1`, `rTk2`, `xFeed`.
  - Fuel burn proportional to each engine's thrust. If no pump feeds an engine's side, that engine flames out.

- **BLEED (`bleed.ts`):**
  - Switches: `eng1Bleed`, `eng2Bleed`, `apuBleed`, `xBleed` (`SHUT`/`AUTO`/`OPEN`), `pack1`, `pack2`.
  - Duct pressure (PSI): `APU BLEED` supplies ~38 PSI. Starting an engine requires at least 25 PSI on its duct side (with `APU BLEED` ON and `xBleed` in `AUTO`, both sides are supplied).

- **ENGINES (`engines.ts`):**
  - Controls: `engMode` (`CRANK` / `NORM` / `IGN/START`), `master1`, `master2`, `thrustLever1/2` (`REV`, `IDLE`, `CL`, `FLX`, `TOGA`).
  - Start sequence: With `engMode === 'IGN/START'`, bleed pressure `>= 25 PSI`, and an active fuel pump, setting `master1 = true` spools `N2` from 0 to 22% -> ignition and fuel flow (`FF`) engage -> `EGT` rises to ~550°C and stabilizes at ~410°C, `N1` stabilizes at ~19.5%, `N2` at ~58%. Once stabilized, `GEN 1` comes online automatically if its switch is ON.

- **HYD (`hyd.ts`):**
  - Circuits: `GREEN` (ENG 1 EDP), `BLUE` (electric pump if AC available), `YELLOW` (ENG 2 EDP or electric pump). Nominal pressure: 3000 PSI. `HYD G LO PR` failure drops Green pressure below 500 PSI.

- **ADIRS (`adirs.ts`):**
  - Selectors: `ir1`, `ir2`, `ir3` (`OFF` / `NAV` / `ATT`). Switching to `NAV` aligns in 5 seconds (fast-simulated). While unaligned, PFD and ND display red `ATT` and `HDG` flags.

- **ECAM (`ecam.ts`):**
  - Evaluates state every tick and produces:
    - Green memos (e.g., `APU AVAIL`, `APU BLEED`, `PARK BRK`, `T.O CONFIG NORMAL`).
    - Amber/red alerts with dynamic action checklists:
      - `ENG 1 FIRE` (red): shows `- ENG 1 MASTER ... OFF`, `- ENG 1 FIRE PB ... PUSH`, `- AGENT 1 ... DISCH`. Each line clears automatically when the user performs that cockpit action.
      - `ELEC GEN 1 FAULT` (amber): shows `- GEN 1 ... OFF`. Clears when `GEN 1` is switched OFF.
      - `HYD G RSVR LO PR` (amber): shows `- ENG 1 PUMP ... OFF`.
      - `AIR ENG 1 BLEED FAULT` (amber): shows `- ENG 1 BLEED ... OFF`.

- **FLIGHT 2D (`flight.ts`):**
  - Simplified kinematic model so FCU, PFD, and ND feel alive: Thrust Levers accelerate the aircraft; from `READY FOR TAXI` or advancing thrust to `TOGA`/`FLX`, the user can take off, engage `AP1` + `A/THR`, and the aircraft tracks speed, heading, and altitude selected on the FCU.

---

## 5. UI Specification (`src/ui/`)

- **Base components (`src/ui/components/`):**
  - `<KorryButton />`: Square Airbus-style SVG pushbutton with two independent illuminated halves (top: amber `FAULT`; bottom: white `OFF`, blue `ON`, or green `AVAIL`) and optional clickable flip guard (first click opens guard, second click presses button).
  - `<RotarySelector />`: 2- or 3-position rotary selector (left/right click rotates).
  - `<FireHandle />`: Illuminated red handle with clear flip guard + `AGENT 1` / `AGENT 2` pushbuttons with `SQUIB` / `DISCH` annunciators.

- **Overhead (`src/ui/overhead/`):**
  - Classic A320 3-column layout with white flow lines: Left (`ADIRS`, `FLT CTL`, `EXT LT`), Center (`ENG FIRE`, `HYD`, `FUEL`, `ELEC`, `AIR COND / BLEED`, `APU`), Right (`SIGNS`, `ANTI ICE`).

- **Main Panel (`src/ui/mainpanel/`):**
  - **FCU + EFIS:** Amber 7-segment windows (`SPD`, `HDG`, `ALT`, `V/S`), knobs with mouse wheel/click and push/pull button to toggle Managed (`---` + amber dot) vs Selected. Buttons: `AP1`, `AP2`, `A/THR`, `LOC`, `APPR`, `EXPED`. EFIS with range (`10-320 NM`), mode (`ARC`/`NAV`/`PLAN`), and filters (`WPT`, `ARPT`, `CSTR`).
  - **PFD (Canvas 2D at 60 FPS):** Blue/brown artificial horizon with pitch ladder, airspeed tape (IAS) with `V1`/`VR`/`V2` bugs, altitude tape + VSI, bottom heading tape, and 5-column FMA at top.
  - **ND (Canvas 2D):** `ARC` and `PLAN` modes, preloaded route `LEVC -> CLS -> VILNA -> LEBL` in green, selected heading vector in cyan, wind indicator, and `GS`/`TAS` readout.
  - **ECAM (E/WD + SD + ECP):** Top E/WD with SVG/Canvas arcs for `N1`, `EGT`, `N2`, `FF`, Flaps/Slats indicator, FOB, and bottom ECAM message block. Bottom System Display (SD) with live synoptics (`ENG`, `BLEED`, `ELEC`, `HYD`, `FUEL`, `APU`) controlled by the ECP button panel (`ENG`, `BLEED`, `ELEC`, `HYD`, `FUEL`, `APU`, `CLR`, `STS`).

- **Pedestal & MCDU (`src/ui/pedestal/`):**
  - **Thrust Quadrant:** Interactive levers with detents (`REV`, `IDLE`, `CL`, `FLX`, `TOGA`), `ENG MASTER 1/2` switches, `ENG MODE` selector, `FLAPS` (`0`, `1`, `2`, `3`, `FULL`), `SPEEDBRAKE`, and `PARKING BRAKE`.
  - **MCDU:** 14-line x 24-column CRT display with LSK keys (`1L-6L`, `1R-6R`), full alphanumeric keypad, working scratchpad, and operational pages: `INIT` (`FROM/TO`, `FLT NBR`, `CI`, `CRZ FL`), `F-PLN` (editable waypoint list), `PERF` (`V1`, `VR`, `V2`, `FLAPS/THS`), and `PROG`.

---

## 6. Phase Plan & Verification Oracle

Execute in strict order:
1. **Phase 1:** Complete `src/sim/` + Vitest tests (`coldStart.test.ts` and `failures.test.ts`).
2. **Phase 2:** `TopBar`, base SVG components, and `OverheadPanel`.
3. **Phase 3:** `MainPanel` (FCU, EFIS, PFD, ND, ECAM E/WD + SD + ECP).
4. **Phase 4:** `PedestalPanel` (Thrust Quadrant + functional MCDU).
5. **Phase 5:** `SPLIT VIEW`, responsiveness polish, full end-to-end verification, and final push.

**Phase closing rule:**
1. Run `npm run test` and `npm run build` until both pass with 0 errors.
2. Update `PROGRESS.md` marking the phase complete and summarizing key files.
3. Run `git add . && git commit -m "feat(phase-X): <summary>" && git push origin main`.
