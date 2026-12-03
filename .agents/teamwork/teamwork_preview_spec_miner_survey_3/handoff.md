# Handoff Report — Step 0 Survey Spec Miner 3 (`src/ui/`, Visual Contract, E2E Testability, & Phases 1–5)

- **Agent**: `teamwork_preview_spec_miner_survey_3`
- **Handoff Type**: Hard (Task Complete)
- **Scope**: Cockpit UI (`src/ui/`), Visual & Interaction Contract, Display Unit (DU) Power Rules, Opaque-Box E2E Selector/Accessibility Contracts, and Phase 1–5 Delivery & Closing Rules.

---

## 1. Observation

Direct inspection of the repository at `/home/antigravity/phillipfu96/A320Web` and `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md` established the following ground-truth facts:

1. **Authoritative Specification Sources**:
   - `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md` (lines 1–14): Confirms full 5-phase build of MiniA320 Web from current Phase 0 baseline, strict `src/sim/` vs `src/ui/` separation, `100vw x 100vh` direct-to-cockpit layout with single 36px top bar, and phase-by-phase closing gates (`npm run test`, `npm run build`, `PROGRESS.md` update, `git commit` + `git push origin main`).
   - `/home/antigravity/phillipfu96/A320Web/SPEC.md` (lines 1–142; git commit `8248123`, translated verbatim from `2b080f1`): Defines Product Vision (§1, lines 3–7), Visual & Interaction Contract (§2, lines 10–29), Folder Architecture (§3, lines 32–60), Detailed Systems Specification (§4, lines 64–104), UI Specification (§5, lines 107–126), and Phase Plan & Verification Oracle (§6, lines 129–142).
   - `/home/antigravity/phillipfu96/A320Web/PROGRESS.md` (lines 1–9): Phase 0 (`[x] Phase 0: Base setup`) is complete; Phases 1–5 are unchecked (`[ ]`).
   - `/home/antigravity/phillipfu96/A320Web/README.md` (lines 1–20): Documents scripts `npm install`, `npm run dev`, `npm run test`, `npm run build`.

2. **Existing Codebase & Tooling State (Phase 0 Scaffold)**:
   - `src/App.tsx` (lines 1–23): Placeholder `<main>` rendering `"MINIA320 — READY FOR OVERNIGHT BUILD"` with inline styles (`backgroundColor: '#1e242b'`, `userSelect: 'none'`).
   - `src/index.css` (lines 1–16): Global `box-sizing: border-box; margin: 0; padding: 0;` and `html, body, #root { width: 100%; height: 100%; background-color: #1e242b; }`.
   - `src/ui/`: Contains 3 empty subdirectories (`mainpanel/`, `overhead/`, `pedestal/`); `src/ui/components/` does not exist yet.
   - `package.json` (lines 1–31):
     - Dependencies: `react@^19.3.1`, `react-dom@^19.3.1`, `zustand@^5.1.0`.
     - DevDependencies: `@testing-library/react@^16.3.3`, `jsdom@^31.0.1`, `oxlint@^1.94.0`, `typescript@~7.0.2`, `vite@^8.4.0`, `vitest@^5.1.2`. (`node_modules/` is not yet installed on disk; `playwright` CLI and `/usr/bin/google-chrome` are preinstalled on the VM).
     - Scripts: `"dev": "vite"`, `"build": "tsc -b && vite build"`, `"test": "vitest run"`, `"lint": "oxlint"`, `"preview": "vite preview"`.
   - `tsconfig.app.json` (lines 14–23): Enforces strict TypeScript flags including `"verbatimModuleSyntax": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, `"erasableSyntaxOnly": true` (no TS `enum` or parameter properties allowed — must use union types / `as const` objects!), and `"noFallthroughCasesInSwitch": true`.
   - `.oxlintrc.json` (lines 1–9): Enforces `"react/rules-of-hooks": "error"` and `"react/only-export-components": ["warn", { "allowConstantExport": true }]`.
   - `vite.config.ts` (lines 5–8): Configures `base: '/minia320-web/'`.
   - `.github/workflows/deploy.yml` (lines 1–45): Runs `npm ci && npm run build` on every push to `main` (Node 22) and deploys `./dist` to GitHub Pages.
   - `.gitignore` (lines 1–25) & `.git/info/exclude` (lines 1–7) & `git status --short`: **`.agents/` is NOT ignored** (`?? .agents/`). Running literal `git add .` from `SPEC.md:141` without excluding `.agents/` would stage and push `.agents/teamwork/` to `origin/main`.

---

## 2. Logic Chain

1. **Strict Visual & Anti-SaaS Contract (`SPEC.md:6, 10–29`)**:
   - Because `SPEC.md:6` explicitly forbids 3D worlds, sidebars, `box-shadow` cards, modern rounded corners, decorative gradients, welcome modals, and long prose, the application shell must mount directly into a `100vw x 100vh` (`overflow: hidden`) container consisting solely of `TopBar` (`36px` fixed height) + active panel viewport (`calc(100vh - 36px)`), styled exclusively with the Airbus hex palette and uppercase monospace typography.
2. **Cross-Layer Coupling Between `src/sim/` (§4) and `src/ui/` (§5)**:
   - Tracing `SPEC.md:66–104` against `SPEC.md:107–126` reveals mandatory interactive controls on `OverheadPanel`, `MainPanel`, and `PedestalPanel` required to complete Cold & Dark start and clear all 4 ECAM failures:
     - `ENG 1 FIRE` (`SPEC.md:97`) requires `- ENG 1 MASTER ... OFF` (`ThrustQuadrant.tsx`), `- ENG 1 FIRE PB ... PUSH` (`FireHandle.tsx` on Overhead `ENG FIRE`), and `- AGENT 1 ... DISCH` (`FireHandle.tsx` `AGENT 1` button).
     - `ELEC GEN 1 FAULT` (`SPEC.md:98`) requires `- GEN 1 ... OFF` (`ELEC` subpanel `GEN 1` KorryButton).
     - `HYD G RSVR LO PR` (`SPEC.md:99`) requires `- ENG 1 PUMP ... OFF` (`HYD` subpanel `ENG 1 PUMP` KorryButton).
     - `AIR ENG 1 BLEED FAULT` (`SPEC.md:100`) requires `- ENG 1 BLEED ... OFF` (`AIR COND / BLEED` subpanel `ENG 1 BLEED` KorryButton).
     - Cold & Dark start (`SPEC.md:66–91`) requires `BAT 1`, `BAT 2`, `EXT PWR`, `APU MASTER SW`, `APU START`, `APU GEN`, `APU BLEED`, `X BLEED`, `PACK 1/2`, all 6 fuel tank pumps + `X FEED`, `IR 1/2/3` (`OFF/NAV/ATT`), `ENG MODE` (`CRANK/NORM/IGN/START`), and `ENG MASTER 1/2`.
3. **Power Bus Distinction (AC Display Units vs DC Annunciators)**:
   - `SPEC.md:69` mandates that without `acEss` or `ac1` or `ac2`, all 5 Display Units (`PFD`, `ND`, `E/WD`, `SD`, `MCDU`) render completely dark (`#05070a`).
   - Simultaneously, `SPEC.md:69, 73` requires starting the APU on ground using `BAT 1 + BAT 2` (`dcBat = true`) and observing green `AVAIL` on the `APU START` pushbutton before `APU GEN` powers AC buses. Therefore, Overhead Korry annunciators (and ground-sense `EXT PWR AVAIL`) must illuminate from DC power (`dcBat || dcEss`) / ground availability even while the 5 AC Display Units are black.
4. **TypeScript 7 Constraint (`tsconfig.app.json:22`)**:
   - Because `"erasableSyntaxOnly": true` and `"verbatimModuleSyntax": true` are active in `tsconfig.app.json`, `tsc -b` during `npm run build` will fail if any UI or sim file uses TypeScript `enum`, `namespace`, or non-`type` imports for types. All shared types must use string literal unions / `as const` objects and `import type { ... }`.
5. **Opaque-Box E2E Testability Requirement**:
   - Because `PFDCanvas` and `NDCanvas` use HTML5 Canvas 2D (`SPEC.md:119–120`), pure pixel rendering is invisible to DOM-based E2E assertions unless paired with deterministic `data-*` state attributes / `aria-label` readouts on the DU container, semantic `<button>` wrappers on SVG cockpit switches, and standard `window.setInterval(tick, 100)` so Playwright `page.clock` and Vitest fake timers can advance `10Hz` simulation time deterministically.

---

## Features Discovered

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Visual Contract | Direct-to-Cockpit `100vw x 100vh` Shell | Full-viewport cockpit frame (`overflow: hidden`) booting immediately into cockpit panels with zero welcome modals, sidebars, cards, `box-shadow`, modern rounded corners, decorative gradients, or long prose | Page load (`/` or `/minia320-web/`), viewport resize | `36px` fixed `TopBar` + `calc(100vh - 36px)` active cockpit panel container | Never renders scrollbars on standard desktop viewports (`>=1024x720`) or fallback SaaS UI | `SPEC.md:6,11`, `ORIGINAL_REQUEST.md:10` |
| 2 | Visual Contract | Authentic Airbus Hex Palette & Typography | Enforces exact hex colors (`#4d5b68` panel, `#3c4854` subpanel, `#1e242b`/`#11151a` bezel/chassis, `#2b3440` topbar border, `#05070a` DU screen, ARINC `#00ff41` green, `#00e5ff` cyan, `#ffaa00` amber, `#ff2a2a` red, `#ff44ff` magenta, `#f0f4f8` white) and `'JetBrains Mono', 'Consolas', monospace` + condensed UPPERCASE labels (`letter-spacing: 0.05em`, `user-select: none`) | CSS custom properties / theme tokens | Uniform industrial Airbus panel rendering across HTML, SVG, and Canvas 2D | Fallback to `Consolas, monospace` if `JetBrains Mono` unavailable locally | `SPEC.md:12–23`, `index.html`, `src/index.css` |
| 3 | Visual Contract | Display Unit (DU) AC Power Dark Rule | Blanks all 5 DUs (`PFD`, `ND`, `E/WD`, `SD`, `MCDU`) to solid `#05070a` when `!(acEss \|\| ac1 \|\| ac2)` | `elec.acEss`, `elec.ac1`, `elec.ac2` from Zustand store | Solid `#05070a` blank screen with `data-powered="false"` when unpowered; full symbology with `data-powered="true"` when powered | LSK/ECP key presses while unpowered do not display content or throw errors | `SPEC.md:69` |
| 4 | Visual Contract | Simulation Loop Driver (`10Hz` + `60 FPS`) | `App.tsx` drives deterministic `tick()` (`dt = 0.1s`) via `window.setInterval(..., 100)` when running; Canvas DUs render at `60 FPS` via `requestAnimationFrame` | `simRunning` (`!paused`) state | 10 deterministic sim ticks/sec; smooth 60 FPS PFD/ND rendering; clean interval/rAF teardown on unmount | Pausing stops `tick()` immediately without advancing timers or fuel burn | `SPEC.md:28,41,119` |
| 5 | TopBar (`Phase 2`) | View Switcher Buttons (4 Views) | Mutually exclusive view tabs inside `TopBar.tsx` (`36px` height, `#11151a` bg, `#2b3440` bottom border): `[ OVERHEAD ]`, `[ MAIN PANEL ]`, `[ PEDESTAL & MCDU ]`, `[ SPLIT VIEW ]` | Click on view button | Switches active viewport panel; active button highlighted (`aria-pressed="true"`) | Clicking already-active view is idempotent | `SPEC.md:24–25` |
| 6 | TopBar (`Phase 2`) | Aircraft State Presets (3 Presets) | One-click aircraft configuration loaders: `[ COLD & DARK ]`, `[ APU RUNNING ]`, `[ READY FOR TAXI ]` | Click on preset button | Atomically loads preset state in store (`presets.ts`) and clears active failures/checklists | Works whether sim is paused or running | `SPEC.md:26,40` |
| 7 | TopBar (`Phase 2`) | Failure Injector Toggles (4 Failures) | Toggle buttons `[ ENG 1 FIRE ]`, `[ GEN 1 FAULT ]`, `[ HYD G LO PR ]`, `[ BLEED 1 FAULT ]` with red `#ff2a2a` active indicator | Click on failure toggle | Injects/deactivates fault in `src/sim/`; illuminates red `#ff2a2a` indicator (`aria-pressed="true"`) while active; triggers ECAM warning/caution | Toggling off clears injected fault source cleanly | `SPEC.md:27,97–100` |
| 8 | TopBar (`Phase 2`) | Sim Controls (`SIM 10Hz`, `PAUSE/RUN`, `RESET`) | Displays `SIM 10Hz` status indicator plus `[ PAUSE/RUN ]` toggle and `[ RESET ]` button | Click `PAUSE/RUN` or `RESET` | `PAUSE/RUN` pauses/resumes 10Hz loop; `RESET` restores initial clean preset state | Never creates duplicate `setInterval` loops on rapid toggling | `SPEC.md:28` |
| 9 | Base Components (`Phase 2`) | `<KorryButton />` (`src/ui/components/KorryButton.tsx`) | Square Airbus SVG pushbutton with independent top half (amber `#ffaa00` `FAULT`/`SQUIB`) and bottom half (white `#f0f4f8` `OFF`, cyan/blue `#00e5ff` `ON`, or green `#00ff41` `AVAIL`/`OPEN`/`DISCH`) + optional 2-click flip guard | Left click (if `guarded` & closed: opens guard; otherwise actuates switch); right-click (`contextmenu`) closes open guard | Updates switch in store; renders lit/unlit legends per DC/AC power state | Guard closed blocks switch actuation on 1st click (`guardOpen: false -> true` only) | `SPEC.md:110` |
| 10 | Base Components (`Phase 2`) | `<RotarySelector />` (`src/ui/components/RotarySelector.tsx`) | 2- or 3-position Airbus rotary selector knob with angled pointer and uppercase position labels | Left click (clockwise `+1`), right click (`contextmenu`, counter-clockwise `-1`), or direct click on position label | Rotates SVG knob pointer to discrete angle (`-45°`, `0°`, `+45°`) and dispatches selected option | Clamps at first/last position on left/right click (or direct-selects clicked label); suppresses browser context menu | `SPEC.md:111` |
| 11 | Base Components (`Phase 2`) | `<FireHandle />` (`src/ui/components/FireHandle.tsx`) | Illuminated red `#ff2a2a` fire handle with clear clickable flip guard + `AGENT 1` and `AGENT 2` Korry pushbuttons (`SQUIB` / `DISCH`) | Click 1 opens clear guard; Click 2 pulls/pushes red handle (arms squibs -> `SQUIB` lit); Click `AGENT 1`/`2` discharges bottle (`DISCH` lit) | Satisfies `- ENG 1 FIRE PB ... PUSH` and `- AGENT 1 ... DISCH` ECAM checklist steps | Pressing `AGENT 1`/`2` before fire handle is pulled cannot discharge squib; guarded handle cannot be pulled while guard closed | `SPEC.md:97,112` |
| 12 | Overhead (`Phase 2`) | `OverheadPanel.tsx` 3-Column Layout + White Flow Lines | Classic A320 3-column overhead (`#4d5b68` panel, `#3c4854` subpanel frames, `#f0f4f8` white schematic flow lines): Left (`ADIRS`, `FLT CTL`, `EXT LT`), Center (`ENG FIRE`, `HYD`, `FUEL`, `ELEC`, `AIR COND / BLEED`, `APU`), Right (`SIGNS`, `ANTI ICE`) | Subpanel switch/knob interactions | Live visual schematic connecting buses, tanks/pumps, hydraulic lines, and bleed/pack ducts | Scales cleanly inside viewport without overlapping text/lines | `SPEC.md:114–115` |
| 13 | Overhead (`Phase 2`) | `ADIRS` Subpanel (Left Col) | `IR 1`, `IR 2`, `IR 3` 3-position rotary selectors (`OFF` / `NAV` / `ATT`) + alignment status lights (`ALIGN` / `FAULT`) | Rotate `IR 1/2/3` to `NAV` (or `ATT`) | Aligns in `5s` (`50` ticks); clears PFD/ND red `ATT`/`HDG` flags once aligned | Without power or in `OFF`, IR remains unaligned and PFD/ND show red `ATT`/`HDG` flags | `SPEC.md:90–91,115` |
| 14 | Overhead (`Phase 2`) | `FLT CTL` & `EXT LT` Subpanels (Left Col) | `FLT CTL` (`ELAC 1`, `SEC 1`, `FAC 1` Korry buttons) and `EXT LT` (`STROBE`, `BEACON`, `WING`, `NAV & LOGO`, `RWY TURN OFF`, `LAND`, `NOSE` switches) | Click Korry buttons / light toggles | Updates flight control computer & exterior light states; reflects `ON`/`OFF`/`FAULT` legends | Unpowered lights remain dark | `SPEC.md:115` |
| 15 | Overhead (`Phase 2`) | `ENG FIRE` Subpanel (Center Col) | `ENG 1` `<FireHandle />` (and `ENG 2` `<FireHandle />` + `TEST` button) | Guard open + pull handle + `AGENT 1`/`2` press; `TEST` button | Red `#ff2a2a` illumination on `ENG 1 FIRE` or `TEST`; `SQUIB` & `DISCH` annunciators | Guard prevents accidental pull | `SPEC.md:97,112,115` |
| 16 | Overhead (`Phase 2`) | `HYD` Subpanel (Center Col) | Hydraulic pump Korry buttons (`ENG 1 PUMP`, `ELEC PUMP` Blue, `PTU`, `ENG 2 PUMP`, `Y ELEC PUMP`) with white G/B/Y schematic flow lines | Click `ENG 1 PUMP` (clears `- ENG 1 PUMP ... OFF` on `HYD G RSVR LO PR`) or electric pumps | Shows amber `FAULT` on low pressure (`< 500 PSI`) and white `OFF` when switched off | Turning off `ENG 1 PUMP` depressurizes Green EDP unless overridden, clearing ECAM caution action | `SPEC.md:87–88,99,115` |
| 17 | Overhead (`Phase 2`) | `FUEL` Subpanel (Center Col) | 6 fuel pump Korry buttons (`lTk1`, `lTk2`, `ctrTk1`, `ctrTk2`, `rTk1`, `rTk2`) + `X FEED` (`xFeed`) Korry button (`ON` / green `OPEN`) + white feed lines | Click tank pumps / `X FEED` | Supplies fuel to ENG 1/2; shows white `OFF` when pump off, green `OPEN` on `X FEED` | Turning off all pumps feeding an engine side causes engine flameout | `SPEC.md:75–77,115` |
| 18 | Overhead (`Phase 2`) | `ELEC` Subpanel (Center Col) | `BAT 1` + V readout, `BAT 2` + V readout, `GEN 1`, `APU GEN`, `BUS TIE`, `AC ESS FEED` (guarded), `EXT PWR` (`AVAIL`/`ON`), `GEN 2` with white AC/DC bus flow lines | Click Korry buttons (`GEN 1` OFF clears `- GEN 1 ... OFF` on `ELEC GEN 1 FAULT`) | Energizes `dcBat`, `dcEss`, `ac1`, `ac2`, `acEss`; illuminates green `AVAIL` on `EXT PWR` when on ground | Batteries slowly discharge on ground if `BAT 1+2` ON without `EXT PWR`/`APU GEN`/`GEN 1/2` | `SPEC.md:66–69,98,115` |
| 19 | Overhead (`Phase 2`) | `AIR COND / BLEED` Subpanel (Center Col) | `PACK 1`, `PACK 2`, `ENG 1 BLEED`, `APU BLEED`, `ENG 2 BLEED` Korry buttons + `X BLEED` 3-pos `<RotarySelector />` (`SHUT`/`AUTO`/`OPEN`) + white pneumatic flow lines | Click bleed/pack buttons (`ENG 1 BLEED` OFF clears `- ENG 1 BLEED ... OFF`), rotate `X BLEED` | Supplies `~38 PSI` duct pressure when `APU BLEED` ON (`xBleed` `AUTO`/`OPEN` feeds both sides) | Engine start fails if duct pressure `< 25 PSI` on that engine's side | `SPEC.md:79–81,100,115` |
| 20 | Overhead (`Phase 2`) | `APU` Subpanel (Center Col) | `MASTER SW` (`masterSw`, blue `ON` / amber `FAULT`) and `START` (`startPb`, blue `ON` cranking / green `AVAIL` at `N > 95%`) | Click `MASTER SW` -> wait `2s` (`flapOpen`) -> click `START` | Spools APU `0 -> 100%` in `~8s`, `EGT` peaks `~620°C` -> `~410°C`, lights green `AVAIL` >95% | `START` ignored if `!(bat1 && bat2)` (or no DC power) or `!flapOpen` | `SPEC.md:71–73,115` |
| 21 | Overhead (`Phase 2`) | `SIGNS` & `ANTI ICE` Subpanels (Right Col) | `SIGNS` (`SEAT BELTS`, `NO SMOKING`, `EMER EXIT LT`) and `ANTI ICE` (`WING`, `ENG 1`, `ENG 2`, `PROBE/WINDOW HEAT`) | Toggle switches / Korry buttons | Updates cabin sign ECAM green memos & anti-ice states (`ON`/`OFF`) | Unpowered legends remain dark | `SPEC.md:95,115` |
| 22 | Main Panel (`Phase 3`) | `FCU.tsx` + EFIS Control Panel | EFIS (`WPT`, `ARPT`, `CSTR` filter buttons; `ARC`/`NAV`/`PLAN` mode rotary; `10/20/40/80/160/320 NM` range rotary) + FCU (`SPD`, `HDG`, `ALT`, `V/S` amber `#ffaa00` 7-seg windows; wheel/click +/- knobs; `PUSH` Managed `---`+dot vs `PULL` Selected; `AP1`, `AP2`, `A/THR`, `LOC`, `APPR`, `EXPED` illuminated buttons) | Wheel/click +/-, Push/Pull knob actions, mode button clicks | Updates FCU/EFIS state in store; drives `flight.ts` guidance, PFD target bugs/FMA, and ND mode/range/overlays | Clamps `SPD` (`100..350`), wraps `HDG` (`000..359`), clamps `ALT` (`100..49000`), clamps `V/S` (`-6000..+6000`); blank when unpowered | `SPEC.md:103,118` |
| 23 | Main Panel (`Phase 3`) | `PFDCanvas.tsx` (60 FPS Canvas 2D) | 60 FPS Canvas 2D Primary Flight Display: sky/earth horizon, pitch ladder + roll scale, IAS tape with `V1`/`VR`/`V2` bugs + target speed bug, ALT tape + selected ALT + VSI, bottom HDG tape + cyan selected HDG bug, 5-column FMA at top | Reads `flight`, `adirs`, `fcu`, `mcdu.perf`, `elec` state via `rAF` | Smooth 60 FPS rendering on `#05070a` screen + accessible `data-*` telemetry mirror | Solid `#05070a` when unpowered; red `#ff2a2a` `ATT` and `HDG` flags when ADIRS unaligned | `SPEC.md:69,91,119` |
| 24 | Main Panel (`Phase 3`) | `NDCanvas.tsx` (60 FPS Canvas 2D) | Navigation Display with `ARC`, `NAV`, and `PLAN` modes, range rings (`10–320 NM`), green `#00ff41` route (`LEVC -> CLS -> VILNA -> LEBL`), cyan `#00e5ff` selected HDG vector, `WPT`/`ARPT`/`CSTR` overlays, wind arrow/readout, and `GS`/`TAS` | Reads `flight`, `adirs`, `efis`, `fcu`, `mcdu.fpln`, `elec` state | Dynamic map projection + live route updates from MCDU `F-PLN` | Solid `#05070a` when unpowered; red `#ff2a2a` `HDG` flag in `ARC`/`NAV` when ADIRS unaligned (`PLAN` north-up still viewable when powered) | `SPEC.md:69,91,120` |
| 25 | Main Panel (`Phase 3`) | `ECAM.tsx` Upper DU (`E/WD`) | Engine/Warning Display with `N1` & `EGT` SVG/Canvas arcs + digital readouts, `N2` %, `FF` (kg/h), Flaps/Slats schematic indicator, `FOB` (kg), and bottom 2-column ECAM memo/alert/checklist display | Reads `engines`, `fuel`, `flaps`, `ecam`, `elec` state | Green normal memos (`APU AVAIL`, `APU BLEED`, `PARK BRK`, `T.O CONFIG NORMAL`) or red/amber alerts with auto-clearing cyan checklist lines | Solid `#05070a` when unpowered; checklist lines auto-remove in real time as each cockpit switch action is completed | `SPEC.md:94–100,121` |
| 26 | Main Panel (`Phase 3`) | `ECAM.tsx` Lower DU (`SD`) + `ECP` Buttons | System Display rendering 6 live synoptics (`ENG`, `BLEED`, `ELEC`, `HYD`, `FUEL`, `APU`) + `STS` status page, controlled by ECP buttons (`ENG`, `BLEED`, `ELEC`, `HYD`, `FUEL`, `APU`, `CLR`, `STS`) | Click ECP page buttons, `CLR`, or `STS` (plus auto-selection on fault/start) | Renders live pressures, voltages, tank quantities, valve positions, and green/amber flow lines; `CLR` acknowledges active alert | Solid `#05070a` when unpowered; `CLR` is a no-op when no clearable alert is displayed | `SPEC.md:69,121` |
| 27 | Pedestal (`Phase 4`) | `ThrustQuadrant.tsx` | Interactive dual/linked thrust levers (`REV`, `IDLE`, `CL`, `FLX`, `TOGA`), `ENG MASTER 1` & `ENG MASTER 2` switches, `ENG MODE` 3-pos rotary (`CRANK`/`NORM`/`IGN/START`), `FLAPS` (`0, 1, 2, 3, FULL`), `SPEEDBRAKE`, and `PARKING BRAKE` | Click/drag detent gates, toggle switches, rotate `ENG MODE` | Drives engine start/shutdown, thrust & acceleration, flap configuration, and `PARK BRK` memo | Engine does not ignite on `MASTER ON` unless `engMode === 'IGN/START'`, bleed `>= 25 PSI`, and fuel pump active | `SPEC.md:84–85,97,103,124` |
| 28 | Pedestal (`Phase 4`) | `MCDU.tsx` (14x24 CRT + LSKs + Keypad + 4 Pages) | 14-line x 24-column `#05070a` CRT with `LSK 1L–6L` & `1R–6R`, full `A–Z` / `0–9` / `/` / `SP` / `CLR` / `+/-` / `.` keypad, Line 14 scratchpad, and 4 operational pages: `INIT` (`FROM/TO`, `FLT NBR`, `CI`, `CRZ FL`), `F-PLN` (editable waypoints), `PERF` (`V1`, `VR`, `V2`, `FLAPS/THS`), `PROG` | Click keypad buttons, page buttons (`INIT`, `F-PLN`, `PERF`, `PROG`), arrow keys, and LSKs | Updates scratchpad, flight plan (`NDCanvas` route), takeoff speeds (`PFDCanvas` `V1/VR/V2` bugs), and cruise parameters | Solid `#05070a` when unpowered; invalid scratchpad entries show `FORMAT ERROR` or `ENTRY OUT OF RANGE` on Line 14 cleared by `CLR` | `SPEC.md:69,125` |
| 29 | Split View & Polish (`Phase 5`) | `SPLIT VIEW` Composite Cockpit & Viewport Responsiveness | Multi-panel composite view displaying Overhead + Main Panel (FCU/PFD/ND/ECAM) + Pedestal/MCDU simultaneously inside `100vw x 100vh` (`calc(100vh - 36px)`) with responsive CSS Grid / SVG `viewBox` scaling | Select `[ SPLIT VIEW ]` in `TopBar` or resize viewport | All primary procedures (Cold & Dark -> Engine Start -> Failure Clearance -> Takeoff/AP) executable from one screen without scrolling | Maintains legible text and clickable hit targets down to `1280x720` | `SPEC.md:11,25,136` |
| 30 | Delivery & CI (`Phases 1–5`) | Strict Phase Closing Gate & `.agents/` Git Hygiene | Sequential execution of Phases 1–5; each phase verified with `npm run test` + `npm run build` (0 errors), `PROGRESS.md` checkbox + key files summary, and `feat(phase-X): <summary>` commit & push to `origin/main` without tracking `.agents/` | Phase completion trigger | Passing Vitest + `tsc -b && vite build` + GitHub Pages CI (`npm ci && npm run build`) + clean git commit history | Build fails on unused vars/TS enums (`erasableSyntaxOnly`); CI fails if `package-lock.json` drifts from `package.json`; repo polluted if `.agents/` staged | `SPEC.md:131–141`, `.gitignore`, `.github/workflows/deploy.yml`, `tsconfig.app.json` |

---

## Edge Cases

| # | Feature | Input | Observed Behavior |
|---|---------|-------|-------------------|
| 1 | DU Power Rule vs Cold & Dark Startup | Preset `COLD & DARK` -> switch `BAT 1` and `BAT 2` ON (`dcBat = true`, `acEss/ac1/ac2 = false`) | All 5 DUs (`PFD`, `ND`, `E/WD`, `SD`, `MCDU`) remain strictly black (`#05070a`), while DC-powered Overhead annunciators (`BAT 1/2` V readouts, `APU MASTER ON`, `APU START ON` -> green `AVAIL`, and ground-sensed `EXT PWR AVAIL`) DO illuminate so the pilot can start the APU and bring `APU GEN` online. |
| 2 | Guarded `<KorryButton />` & `<FireHandle />` | Single left-click on a guarded switch (`AC ESS FEED` or `ENG 1 FIRE` handle) when guard is closed | 1st click ONLY opens the safety guard (`data-guard-open="true"`) and does NOT toggle the switch or pull the fire handle; 2nd left-click actuates the switch; right-click (`contextmenu`) closes the guard without actuating. |
| 3 | `<FireHandle />` Squib Arming Order | Inject `ENG 1 FIRE` -> click `AGENT 1` BEFORE opening guard and pulling `ENG 1 FIRE` handle | `AGENT 1` does NOT discharge (`SQUIB` is unlit/unarmed until `ENG 1 FIRE` handle is pulled); ECAM `- ENG 1 FIRE PB ... PUSH` and `- AGENT 1 ... DISCH` both remain visible until performed in valid order. |
| 4 | `<RotarySelector />` 2- & 3-Position Navigation | Left-click at rightmost position (e.g. `ATT` or `IGN/START`) or right-click at leftmost position (`OFF` or `CRANK`), or click directly on a label (`NAV`) | Left-click at max position clamps at max (no unexpected wrap from `ATT` back to `OFF`); right-click (`e.preventDefault()`) steps `-1` counter-clockwise; clicking a specific label (`OFF`/`NAV`/`ATT`) jumps directly to that position for both mouse usability and E2E reliability. |
| 5 | ADIRS Alignment Delay (`5s`) & ND `PLAN` Mode | Switch `IR 1/2/3` from `OFF` to `NAV` while AC power is ON | During the 5-second (`50`-tick) alignment window, `PFDCanvas` displays red `ATT` and `HDG` flags and `NDCanvas` in `ARC`/`NAV` displays red `HDG` flag; switching EFIS mode to `PLAN` renders north-up green route (`LEVC -> CLS -> VILNA -> LEBL`); at `t >= 5.0s`, red flags clear automatically. |
| 6 | APU Intake Flap Timing (`2s`) | Press `APU MASTER SW` and immediately (`< 2.0s`) press `APU START` | Either `START` latches `startPending` until `flapOpen === true` at `2.0s` (authentic A320 ECB behavior) OR requires `flapOpen` — recommend latching `startPending` (showing blue `ON` on `START` pb, beginning N% spool as soon as `flapOpen` becomes `true` at `2.0s`) AND allowing press after `2.0s`, so neither rapid clicks nor checklist-paced clicks fail unexpectedly! |
| 7 | Engine Start Preconditions & Fuel Starvation | Set `ENG MASTER 1 = ON` when `engMode !== 'IGN/START'`, OR duct PSI `< 25`, OR all left/x-feed fuel pumps OFF; or turn off all fuel pumps while engine running | Without `IGN/START` + `>= 25 PSI` bleed, N2 does not spool; without active fuel pump feeding left side, ignition/FF fails during start and a running engine immediately flames out (`N1`/`N2`/`EGT`/`FF` decay, `GEN 1` drops offline). |
| 8 | FCU Managed vs Selected Display Formats | `PUSH` vs `PULL` on `SPD`, `HDG`, `ALT`, `V/S` knobs | `SPD` Managed shows `---` + amber dot (`●`); `HDG` Managed shows `---` + amber dot (`●`); `ALT` always displays 5-digit target altitude (never `---`) + amber dot (`●`) when Managed climb/descent active; `V/S` shows `-----` when inactive/level (`PUSH` levels off `V/S = 0`), and signed `+1500`/`-1000` when `PULL`ed. |
| 9 | MCDU Scratchpad Validation & `CLR` Semantics | Type malformed input (e.g. `ABC` into `V1` LSK `1L` or `999` kt into `V1`), or press `CLR` on empty scratchpad then LSK on `F-PLN` waypoint | Malformed/out-of-bounds LSK entry leaves target value unchanged and writes `FORMAT ERROR` or `ENTRY OUT OF RANGE` in Line 14 scratchpad; single `CLR` clears error message or deletes last typed character; `CLR` on empty scratchpad puts `CLR` in scratchpad so clicking a non-origin/destination `F-PLN` waypoint LSK deletes that waypoint and updates `NDCanvas` immediately. |
| 10 | Strict 24-Column MCDU Grid Overflow | Long waypoint/route text or scratchpad typing > 24 characters | Scratchpad caps input at 22–24 characters; every rendered MCDU line (`1..14`) pads/truncates strictly to `24` monospace columns so layout never shifts width. |
| 11 | Deterministic Timer Control in Tests (`10Hz` vs `rAF`) | Pausing sim (`PAUSE/RUN`) or fast-forwarding clock in Vitest/Playwright (`page.clock.fastForward(10000)`) | Because `tick()` is driven solely by `window.setInterval(..., 100)` with fixed `dt = 0.1s` (never `performance.now()` delta inside `rAF`), advancing fake/Playwright clock by `10,000ms` executes exactly `100` deterministic simulation ticks (`10.0s` sim time). |
| 12 | Git Staging Hazard with `.agents/` | Closing a phase using `git add .` per `SPEC.md:141` while `.agents/teamwork/` exists in workspace | Without `.agents/` in `.git/info/exclude`, `git add .` stages `.agents/teamwork/` metadata files into `origin/main` (violating Teamwork workspace rules and Dispatch criteria). Must add `.agents/` to `.git/info/exclude` AND verify `git diff --cached --name-only` has zero `.agents/` entries before every commit. |

---

## 3. Recommended Component Prop & Opaque-Box E2E Selector Contracts (`PROJECT.md` Input)

To enable the Implementation Track and independent E2E Testing Track to work in parallel without coupling to internal CSS classes or Canvas pixels, standardize the following user-facing contracts in `PROJECT.md`:

### 3.1 Base Component Prop & DOM Contracts (`src/ui/components/`)

1. **`<KorryButton />`**:
   - **Props**:
     ```ts
     export interface KorryButtonProps {
       id: string; // e.g. "elec-bat-1", "elec-gen-1", "hyd-eng1-pump", "apu-master", "apu-start"
       label: string; // Panel Silk-Screen Label above/below button
       topText?: string; // e.g. "FAULT", "SQUIB"
       topLit?: boolean;
       topColor?: 'amber' | 'white'; // default 'amber' (#ffaa00)
       bottomText?: string; // e.g. "OFF", "ON", "AVAIL", "OPEN", "DISCH"
       bottomLit?: boolean;
       bottomColor?: 'white' | 'cyan' | 'green' | 'amber'; // #f0f4f8 | #00e5ff | #00ff41 | #ffaa00
       guarded?: boolean;
       guardOpen?: boolean;
       onGuardToggle?: (open: boolean) => void;
       onClick: () => void;
     }
     ```
   - **DOM/E2E Attributes**: Renders `<button type="button" data-testid={`korry-${id}`} data-top-lit={Boolean(topLit)} data-bottom-lit={bottomLit ? bottomText : 'NONE'} data-guarded={Boolean(guarded)} data-guard-open={guarded ? Boolean(guardOpen) : true} aria-label={label}>`.

2. **`<RotarySelector />`**:
   - **Props**:
     ```ts
     export interface RotaryOption<T extends string> {
       value: T;
       label: string;
     }
     export interface RotarySelectorProps<T extends string> {
       id: string; // e.g. "adirs-ir1", "bleed-xbleed", "pedestal-eng-mode", "efis-mode", "efis-range"
       label: string;
       options: readonly RotaryOption<T>[];
       value: T;
       onChange: (next: T) => void;
     }
     ```
   - **DOM/E2E Attributes**: Container `data-testid={`rotary-${id}`}` with `data-value={value}`; central knob `<button>` handles `onClick` (`+1` step clamped) and `onContextMenu` (`e.preventDefault()`, `-1` step clamped), plus clickable option labels `data-testid={`rotary-${id}-opt-${opt.value}`}` so E2E tests can either rotate the knob OR click a target label directly.

3. **`<FireHandle />`**:
   - **Props**: `engine: 1 | 2`, `fireActive: boolean`, `guardOpen: boolean`, `pulled: boolean`, `agent1Squib: boolean`, `agent1Disch: boolean`, `agent2Squib: boolean`, `agent2Disch: boolean`, `onToggleGuard`, `onPull`, `onAgent1`, `onAgent2`.
   - **DOM/E2E Attributes**:
     - Handle button: `data-testid={`fire-handle-eng${engine}`}`, `data-lit={fireActive}`, `data-guard-open={guardOpen}`, `data-pulled={pulled}`.
     - Agent buttons: `data-testid={`fire-agent1-eng${engine}`}` and `data-testid={`fire-agent2-eng${engine}`}` with `data-squib={...}` and `data-disch={...}`.

### 3.2 Canonical `data-testid` Registry Across All Views

| Area | Canonical `data-testid` Selectors | State / Telemetry Attributes |
|------|-----------------------------------|------------------------------|
| **TopBar** | `topbar`, `topbar-view-overhead`, `topbar-view-main`, `topbar-view-pedestal`, `topbar-view-split`, `topbar-preset-cold-dark`, `topbar-preset-apu-running`, `topbar-preset-ready-taxi`, `topbar-fail-eng1-fire`, `topbar-fail-gen1-fault`, `topbar-fail-hyd-g-lo-pr`, `topbar-fail-bleed1-fault`, `topbar-sim-rate`, `topbar-sim-pause-toggle`, `topbar-sim-reset` | `aria-pressed="true\|false"` on view buttons, failure toggles, and `PAUSE/RUN` (`data-sim-running="true\|false"`) |
| **Overhead** | `panel-overhead`, `rotary-adirs-ir1`, `rotary-adirs-ir2`, `rotary-adirs-ir3`, `korry-elec-bat1`, `korry-elec-bat2`, `korry-elec-ext-pwr`, `korry-elec-apu-gen`, `korry-elec-gen1`, `korry-elec-gen2`, `korry-elec-bus-tie`, `korry-elec-ac-ess-feed`, `korry-apu-master`, `korry-apu-start`, `korry-bleed-eng1`, `korry-bleed-apu`, `korry-bleed-eng2`, `rotary-bleed-xbleed`, `korry-bleed-pack1`, `korry-bleed-pack2`, `korry-fuel-ltk1`, `korry-fuel-ltk2`, `korry-fuel-ctrtk1`, `korry-fuel-ctrtk2`, `korry-fuel-rtk1`, `korry-fuel-rtk2`, `korry-fuel-xfeed`, `korry-hyd-eng1-pump`, `korry-hyd-elec-pump`, `korry-hyd-ptu`, `korry-hyd-eng2-pump`, `korry-hyd-yelec-pump`, `fire-handle-eng1`, `fire-agent1-eng1`, `fire-agent2-eng1`, `korry-fltctl-elac1`, `korry-fltctl-sec1`, `korry-fltctl-fac1`, `korry-antiice-wing`, `korry-antiice-eng1`, `korry-antiice-eng2` | Standard `data-top-lit`, `data-bottom-lit`, `data-guard-open`, `data-value` |
| **FCU & EFIS** | `panel-main`, `fcu-panel`, `efis-filter-cstr`, `efis-filter-wpt`, `efis-filter-arpt`, `rotary-efis-mode`, `rotary-efis-range`, `fcu-win-spd`, `fcu-win-hdg`, `fcu-win-alt`, `fcu-win-vs`, `fcu-knob-spd-{dec,inc,push,pull}`, `fcu-knob-hdg-{dec,inc,push,pull}`, `fcu-knob-alt-{dec,inc,push,pull}`, `fcu-knob-vs-{dec,inc,push,pull}`, `fcu-btn-loc`, `fcu-btn-ap1`, `fcu-btn-ap2`, `fcu-btn-athr`, `fcu-btn-exped`, `fcu-btn-appr` | `fcu-win-*` expose exact 7-seg text (`---` or digits) + `data-managed="true\|false"`; `fcu-btn-*` expose `aria-pressed="true\|false"` |
| **PFD (`Canvas`)** | `du-pfd` (wrapper around `<canvas>`) | `data-powered="true\|false"`, `data-att-flag="true\|false"`, `data-hdg-flag="true\|false"`, `data-ias`, `data-alt`, `data-hdg`, `data-vs`, `data-v1`, `data-vr`, `data-v2`, `data-fma-thrust`, `data-fma-vert`, `data-fma-lat`, `data-fma-appr`, `data-fma-ap` |
| **ND (`Canvas`)** | `du-nd` (wrapper around `<canvas>`) | `data-powered="true\|false"`, `data-hdg-flag="true\|false"`, `data-mode="ARC\|NAV\|PLAN"`, `data-range="10\|20\|40\|80\|160\|320"`, `data-route="LEVC,CLS,VILNA,LEBL"`, `data-gs`, `data-tas` |
| **ECAM (`E/WD`, `SD`, `ECP`)** | `du-ewd`, `ewd-n1-eng1`, `ewd-n1-eng2`, `ewd-egt-eng1`, `ewd-egt-eng2`, `ewd-fob`, `ewd-flaps`, `ewd-alerts`, `ewd-memos`, `du-sd`, `ecp-btn-eng`, `ecp-btn-bleed`, `ecp-btn-elec`, `ecp-btn-hyd`, `ecp-btn-fuel`, `ecp-btn-apu`, `ecp-btn-clr`, `ecp-btn-sts` | `du-ewd` & `du-sd` expose `data-powered="true\|false"`; `du-sd` exposes `data-sd-page="ENG\|BLEED\|ELEC\|HYD\|FUEL\|APU\|STS"`; alert/checklist lines rendered as readable text nodes inside `ewd-alerts` |
| **Pedestal** | `panel-pedestal`, `thrust-quadrant`, `thrust-lever-1`, `thrust-lever-2`, `thrust-detent-{REV,IDLE,CL,FLX,TOGA}` (all-engine helper + per-engine `thrust-lever-1-detent-*`), `pedestal-eng-master-1`, `pedestal-eng-master-2`, `rotary-pedestal-eng-mode`, `pedestal-flaps-{0,1,2,3,FULL}`, `pedestal-speedbrake`, `pedestal-park-brk` | `data-detent="REV\|IDLE\|CL\|FLX\|TOGA"`, `aria-pressed="true\|false"` on `ENG MASTER 1/2` and `PARK BRK` |
| **MCDU** | `du-mcdu`, `mcdu-line-1` .. `mcdu-line-14` (`mcdu-scratchpad` alias on line 14), `mcdu-lsk-{1L..6L}`, `mcdu-lsk-{1R..6R}`, `mcdu-page-{init,fpln,perf,prog}`, `mcdu-key-{A..Z}`, `mcdu-key-{0..9}`, `mcdu-key-slash`, `mcdu-key-sp`, `mcdu-key-clr`, `mcdu-key-dot`, `mcdu-key-plusminus`, `mcdu-key-up`, `mcdu-key-down` | `du-mcdu` exposes `data-powered="true\|false"`, `data-page="INIT\|F-PLN\|PERF\|PROG"` |

---

## 4. Caveats

1. **Default Boot Preset & Default Initial View Not Explicitly Fixed in `SPEC.md`**:
   - `SPEC.md:11, 25–26` lists views `[ OVERHEAD ] [ MAIN PANEL ] [ PEDESTAL & MCDU ] [ SPLIT VIEW ]` and presets `[ COLD & DARK ] [ APU RUNNING ] [ READY FOR TAXI ]` without naming which preset/view is active on initial page load.
   - **Recommendation for `PROJECT.md`**: Boot into `COLD & DARK` preset (core systems trainer flow in `SPEC.md:5`) with `OVERHEAD` view in Phase 2, transitioning default view to `SPLIT VIEW` in Phase 5 (while E2E tests should always explicitly click the desired `[ COLD & DARK ]` / `[ OVERHEAD ]` / `[ MAIN PANEL ]` button in `TopBar` rather than assuming initial tab!).
2. **`vite.config.ts` `base: '/minia320-web/'` vs Repository Name `A320Web`**:
   - `vite.config.ts:6` currently sets `base: '/minia320-web/'`, while the GitHub remote is `phillipfu96/A320Web` (GitHub Pages project URL `https://phillipfu96.github.io/A320Web/`). Locally, `vite` / `vite preview` serves under `/minia320-web/` (Vite dev server redirects `/` to `/minia320-web/`, whereas `vite preview` requires navigating to `http://localhost:4173/minia320-web/` unless `base: './'` or `/A320Web/` is chosen). The Orchestrator should decide whether to keep `base: '/minia320-web/'` or use `base: './'` (relative assets work on BOTH `/minia320-web/`, `/A320Web/`, and `/`!) and document the E2E base URL in `PROJECT.md`.
3. **Host Dependencies**:
   - `node_modules/` is not yet installed in `/home/antigravity/phillipfu96/A320Web`. Phase 1 must run `npm ci` (matching `.github/workflows/deploy.yml:29`) before running `npm run test` / `npm run build`.

---

## 5. Conclusion

The UI & Phase 1–5 specification for **MiniA320 Web** comprises **30 distinct architectural/UI features** and **12 critical edge cases** spanning 4 cockpit views (`OVERHEAD`, `MAIN PANEL`, `PEDESTAL & MCDU`, `SPLIT VIEW`), 3 reusable Airbus switch primitives (`KorryButton`, `RotarySelector`, `FireHandle`), 5 AC-powered Display Units (`PFD`, `ND`, `E/WD`, `SD`, `MCDU`) governed by `acEss || ac1 || ac2`, a 4-page 14x24 CRT MCDU, and 5 sequential delivery phases.

### Mandatory Phase Closing Checklist (Phases 1–5)
Before closing ANY phase (`X = 1..5`):
1. **Exclude `.agents/` from Git**: Ensure `.agents/` is listed in `/home/antigravity/phillipfu96/A320Web/.git/info/exclude` so agent state files are never tracked.
2. **Architecture Gate**: Verify `grep -rn "from 'react'\|document\.\|window\.\|HTMLCanvasElement" 'src/sim'` returns zero matches (`SPEC.md:33`).
3. **Test, Lint, & Build Gate**:
   - `npm run test` (`vitest run`) -> **0 failures**
   - `npm run lint` (`oxlint`) -> **0 errors**
   - `npm run build` (`tsc -b && vite build`) -> **0 errors** (respecting `erasableSyntaxOnly` and `verbatimModuleSyntax`)
4. **Update `PROGRESS.md`**: Check `- [x] Phase X: ...` and append concise summary of key files created/updated in Phase `X`.
5. **Safe Stage, Commit, & Push**:
   - Stage project files only (`git add src/ PROGRESS.md ...`), verify `git status --short` and `git diff --cached --name-only | grep '^\.agents/'` return zero `.agents/` files.
   - Commit with `git commit -m "feat(phase-X): <summary>"` and push via `git push origin main`.

---

## 6. Verification Method

Any receiving agent or orchestrator can independently verify every observation and contract in this report via:

1. **Inspect Authoritative Spec & Configs**:
   - `SPEC.md` (`/home/antigravity/phillipfu96/A320Web/SPEC.md`, lines 1–142)
   - `PROGRESS.md` (`/home/antigravity/phillipfu96/A320Web/PROGRESS.md`, lines 1–9)
   - `tsconfig.app.json` (`/home/antigravity/phillipfu96/A320Web/tsconfig.app.json`, lines 14–24)
   - `vite.config.ts` (`/home/antigravity/phillipfu96/A320Web/vite.config.ts`, lines 5–8)
   - `.github/workflows/deploy.yml` (`/home/antigravity/phillipfu96/A320Web/.github/workflows/deploy.yml`, lines 28–34)
2. **Verify Workspace Cleanliness & Read-Only Compliance**:
   ```bash
   git -C /home/antigravity/phillipfu96/A320Web status --short
   ```
   Expected output: only `?? .agents/` (zero modifications to tracked repository files).
3. **Invalidation Conditions**:
   - This report would be invalidated only if `SPEC.md` or `package.json` is amended by the user to change the phase order, target framework, or required A320 panels.
