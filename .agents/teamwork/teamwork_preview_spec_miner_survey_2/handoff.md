# Specification Survey Handoff — `src/sim/` (`teamwork_preview_spec_miner_survey_2`)

## 1. Observation

### 1.1 Authoritative Sources Inspected
1. **`/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md` (lines 1–14)**:
   - Confirms user goal: build MiniA320 Web across Phases 1–5 in strict sequence starting from Phase 0 complete; `src/sim/` must be pure deterministic TypeScript (`dt = 0.1s` at `10Hz`) + Zustand store with **zero React, DOM, or Canvas imports**, 100% testable in Node/Vitest.
2. **`/home/antigravity/phillipfu96/A320Web/SPEC.md` (lines 1–142)**:
   - **Section 2 (lines 24–28)**: TopBar controls requiring sim state/actions:
     - Views: `[ OVERHEAD ]`, `[ MAIN PANEL ]`, `[ PEDESTAL & MCDU ]`, `[ SPLIT VIEW ]`
     - State presets: `[ COLD & DARK ]`, `[ APU RUNNING ]`, `[ READY FOR TAXI ]`
     - Failure injector toggles: `[ ENG 1 FIRE ]`, `[ GEN 1 FAULT ]`, `[ HYD G LO PR ]`, `[ BLEED 1 FAULT ]`
     - Sim controls: `SIM 10Hz` indicator, `[ PAUSE/RUN ]`, `[ RESET ]`
   - **Section 3 (lines 32–60)**: Exact file tree for `src/sim/`:
     - `src/sim/types.ts`, `src/sim/store.ts`, `src/sim/presets.ts`, `src/sim/tick.ts`
     - `src/sim/systems/{elec.ts, apu.ts, fuel.ts, bleed.ts, engines.ts, hyd.ts, adirs.ts, ecam.ts, flight.ts}`
     - `src/sim/__tests__/{coldStart.test.ts, failures.test.ts}` (plus existing `smoke.test.ts`)
   - **Section 4 (lines 64–104)**: Detailed systems specification for `ELEC`, `APU`, `FUEL`, `BLEED`, `ENGINES`, `HYD`, `ADIRS`, `ECAM`, and `FLIGHT 2D`.
   - **Section 5 (lines 107–126)**: UI panel specifications implying additional state fields and store actions across `OverheadPanel` (`ADIRS`, `FLT CTL`, `EXT LT`, `ENG FIRE` handles + `AGENT 1/2` `SQUIB`/`DISCH` + flip guards, `HYD`, `FUEL`, `ELEC`, `AIR COND / BLEED`, `APU`, `SIGNS`, `ANTI ICE`), `MainPanel` (`FCU` SPD/HDG/ALT/VS + Managed/Selected push/pull + `AP1`/`AP2`/`A/THR`/`LOC`/`APPR`/`EXPED`; `EFIS` range `10-320 NM`, mode `ARC`/`NAV`/`PLAN`, filters `WPT`/`ARPT`/`CSTR`; `PFD` horizon/pitch/roll/IAS/V1-VR-V2/ALT/VSI/HDG/5-col FMA; `ND` route `LEVC -> CLS -> VILNA -> LEBL`, cyan selected HDG vector, wind, `GS`/`TAS`; `ECAM` E/WD + SD synoptics `ENG`/`BLEED`/`ELEC`/`HYD`/`FUEL`/`APU` + ECP `CLR`/`STS`), and `PedestalPanel` (`ThrustQuadrant` `REV`/`IDLE`/`CL`/`FLX`/`TOGA`, `ENG MASTER 1/2`, `ENG MODE`, `FLAPS 0/1/2/3/FULL`, `SPEEDBRAKE`, `PARKING BRAKE`; `MCDU` 14x24 CRT, `LSK 1L-6L`/`1R-6R`, keypad, scratchpad, `INIT`/`F-PLN`/`PERF`/`PROG`).
3. **`/home/antigravity/phillipfu96/A320Web/PROGRESS.md` (lines 1–9)**:
   - `[x] Phase 0: Base setup`; Phases 1–5 unchecked.
4. **Build, Type-Check & Test Configs**:
   - `package.json` (lines 6–29): `"build": "tsc -b && vite build"`, `"test": "vitest run"`, `"lint": "oxlint"`. Dependencies: `react@^19.3.1`, `react-dom@^19.3.1`, `zustand@^5.1.0`, `typescript@~7.0.2`, `vitest@^5.1.2`.
   - `tsconfig.app.json` (lines 14–23): **`"verbatimModuleSyntax": true`**, **`"erasableSyntaxOnly": true`**, **`"noUnusedLocals": true`**, **`"noUnusedParameters": true`**, **`"noFallthroughCasesInSwitch": true`**.
     - *Critical compiler observation*: `"erasableSyntaxOnly": true` **forbids TypeScript `enum` declarations and `namespace`s** — all union/enum types in `src/sim/types.ts` MUST use string/number literal unions or `as const` objects (`type X = ...`). `"verbatimModuleSyntax": true` requires `import type { ... }` for type-only imports.
   - Workspace runtime check (`npm run test`): exited `127` (`sh: 1: vitest: not found`) because `node_modules` is not yet installed in the fresh container (`npm ci` / `npm install` needed before Phase 1 test execution).
   - Existing `src/sim/` files: only `src/sim/__tests__/smoke.test.ts` (8 lines, trivial sanity test). No implementation files exist yet under `src/sim/`.

---

## 2. Features Discovered

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Architecture | Pure `src/sim/` Isolation | Zero React, DOM, `window`, `document`, or Canvas imports in `src/sim/`; runs headless in Node/Vitest | Pure TS state + `dt` | Next `AircraftState` | Static import check / `tsc -b` failure if violated; TS `enum` forbidden by `erasableSyntaxOnly` | `SPEC.md:32-34`, `tsconfig.app.json:22` |
| 2 | Core Loop | Deterministic Tick (`tick.ts`) | Fixed-step `stepAircraft(state, dt = 0.1)` at 10Hz (`simTime += dt`, `tickCount += 1`) when `simRunning === true` | `AircraftState`, `dt: number` (default `0.1`) | New `AircraftState` | `dt <= 0` or `!simRunning` returns unchanged aircraft physics state | `SPEC.md:28,41` |
| 3 | Store & TopBar | View, Sim Controls, Presets & Failure Injector (`store.ts`, `presets.ts`) | Zustand v5 vanilla-compatible React hook store managing `activeView`, `simRunning`, `activePreset`, `loadPreset`, `resetSim`, `togglePause`, `toggleFailure` | Preset ID, Failure ID, View ID, UI control actions | Updated store state | Invalid preset/key gracefully ignored or sets MCDU `FORMAT ERROR` | `SPEC.md:24-28,39-40` |
| 4 | ELEC (`elec.ts`) | Batteries, Generators, EXT PWR & Bus Tie Logic | Switches `bat1`, `bat2`, `extPwr` (avail on ground), `gen1`, `gen2`, `apuGen`, `busTie`, `acEssFeed`; computes `dcBat`, `dcEss`, `ac1`, `ac2`, `acEss`, voltages/loads, display power (`duPowered`) | ELEC switches, `onGround`, `apu.avail`, `eng1/2` stabilized, `gen1Fault`, `dt` | Powered bus flags, battery voltage/charge, generator online flags, `duPowered` | Without `acEss` or `ac1`/`ac2`, all DUs (`PFD`, `ND`, `E/WD`, `SD`, `MCDU`) are dark; `BAT 1+2` only on ground drains battery voltage slowly unless AC source charges | `SPEC.md:66-70` |
| 5 | APU (`apu.ts`) | APU Start, Spool, EGT Curve & Shutdown | `masterSw` opens intake flap in `2.0s` (`flapOpen = true`); `startPb` (requires `dcBat` / `bat1+bat2` and `flapOpen`) spools `N` `0 -> 100%` in `~8.0s`, `EGT` peaks `~620°C` then settles `~410°C`; `N > 95%` sets `avail = true` enabling `APU GEN` and `APU BLEED` | `masterSw`, `startPb`, DC power, fuel availability, `dt` | `flapProgress`, `flapOpen`, `starting`, `n`, `egt`, `avail` | `startPb` ignored if `!masterSw`, `!flapOpen`, or no DC power; turning `masterSw` OFF shuts down APU (`avail = false`, `N -> 0`, flap closes at `N < 7%`) | `SPEC.md:71-74` |
| 6 | FUEL (`fuel.ts`) | Tanks, Wing/Center Pumps, Crossfeed & Burn | Tanks `left` (`3200 kg`), `center` (`1500 kg`), `right` (`3200 kg`), total `FOB = 7900 kg`; pumps `lTk1`, `lTk2`, `ctrTk1`, `ctrTk2`, `rTk1`, `rTk2`, `xFeed` valve; fuel burn proportional to engine FF + minor APU burn | Pump switches, `xFeed`, AC/DC pump power, engine `ff`, `dt` | Updated tank masses, `fob`, `eng1FuelAvail`, `eng2FuelAvail`, `apuFuelAvail` | If no active pressurized pump feeds an engine's side (considering `xFeed`), `engXFuelAvail = false` -> engine flames out; tanks clamp at `>= 0 kg` | `SPEC.md:75-78,121` |
| 7 | BLEED (`bleed.ts`) | Pneumatics, Duct Pressure, X-Bleed & Packs | Switches `eng1Bleed`, `eng2Bleed`, `apuBleed`, `xBleed` (`SHUT`/`AUTO`/`OPEN`), `pack1`, `pack2`; computes left/right duct PSI (`APU BLEED` supplies `~38 PSI`; `AUTO` opens x-bleed when `apuBleed` ON & `avail`, supplying both ducts) | Bleed/pack switches, `apu.avail`, `eng1/2.n2`, `bleed1Fault`, `dt` | `leftDuctPsi`, `rightDuctPsi`, `xBleedValveOpen`, `pack1Flow`, `pack2Flow` | `bleed1Fault` forces ENG 1 bleed offline / fault light; engine start requires `>= 25 PSI` on its duct side (pack auto-cutout during start or sufficient duct PSI model) | `SPEC.md:79-82,100` |
| 8 | ENGINES (`engines.ts`) | CFM56-5B Start, Idle, Thrust Detents, Flameout & Fire Cutout | Controls `engMode` (`CRANK`/`NORM`/`IGN/START`), `master1/2`, `thrustLever1/2` (`REV`/`IDLE`/`CL`/`FLX`/`TOGA`). Start (`engMode === 'IGN/START'`, duct `>= 25 PSI`, fuel avail, `masterX = true`): `N2` `0 -> 22%` -> ignition + `FF` -> `EGT` peaks `~550°C`, settles `~410°C`, `N1 ~19.5%`, `N2 ~58%`, `stabilized = true` -> `GEN X` online if switch ON | `engMode`, `master1/2`, `thrustLever1/2`, `aThr` target, duct PSI, fuel avail, fire handle pulled, `dt` | Per-engine `n1`, `n2`, `egt`, `ff`, `igniting`, `starting`, `stabilized`, `avail`, `thrustPct` | Loss of fuel, `masterX = false`, or fire handle pulled cuts fuel/ignition (`FF = 0`, `N1/N2 -> 0`, `EGT -> ambient`); `CRANK` dry-motors `N2` to `~22%` with `FF = 0` | `SPEC.md:83-86,97,124` |
| 9 | HYD (`hyd.ts`) | Green, Blue, Yellow Hydraulic Circuits | `GREEN` driven by ENG 1 EDP (`eng1Pump` switch + `eng1.n2`), `BLUE` electric pump (`blueElecPump` + AC power), `YELLOW` ENG 2 EDP (`eng2Pump` + `eng2.n2`) or electric pump (`yellowElecPump` + AC power) + PTU (`ptu` AUTO). Nominal `3000 PSI` | Pump switches (`eng1Pump`, `blueElecPump`, `eng2Pump`, `yellowElecPump`, `ptu`), engine `n2`, AC buses, `hydGreenLoPr`, `dt` | `greenPsi`, `bluePsi`, `yellowPsi`, reservoir levels/lo-pr flags | `hydGreenLoPr` failure drops Green pressure `< 500 PSI` and sets `HYD G RSVR LO PR`; turning `eng1Pump` OFF clears checklist action | `SPEC.md:87-89,99` |
| 10 | ADIRS (`adirs.ts`) | IR 1/2/3 Alignment State Machine | Selectors `ir1`, `ir2`, `ir3` (`OFF`/`NAV`/`ATT`); switching to `NAV` aligns in `5.0s` (`alignRemaining: 5 -> 0`, `aligned = true`) when powered | `ir1/2/3` mode selectors, power, `dt` | Per-IR `mode`, `alignRemaining`, `aligned`; aggregate `attValid`, `hdgValid`, `navValid` | Unaligned IRs cause PFD/ND to show red `ATT` and `HDG` flags (`ATT` mode gives attitude only, `NAV` gives full ATT+HDG+pos after 5s) | `SPEC.md:90-92` |
| 11 | Overhead Aux | `ENG FIRE`, `FLT CTL`, `EXT LT`, `SIGNS`, `ANTI ICE` State | Full state backing all Overhead subpanels: Fire handles 1/2/APU (`guardOpen`, `pulled`, `agent1Disch`, `agent2Disch`, `squibArmed`), `FLT CTL` (`elac1/2`, `sec1/2/3`, `fac1/2`), `EXT LT` (`strobe`, `beacon`, `wing`, `navLogo`, `rwyTurnoff`, `landL/R`, `nose`), `SIGNS` (`seatBelts`, `noSmoking`, `emerExitLt`), `ANTI ICE` (`wingAntiIce`, `eng1AntiIce`, `eng2AntiIce`, `probeWindowHeat`) | Korry pushbuttons, guard toggles, rotary switches, fire handles/agents | Panel switch states, guard states, fire squib/disch states, ECAM memos (e.g., `SEAT BELTS`, `NO SMOKING`, `ENG A.ICE`, `WING A.ICE`), fire isolation of fuel/bleed/hyd/gen | Flip-guarded buttons (`FireHandle`, guarded Korrys) require `guardOpen === true` before main action executes | `SPEC.md:97,110-116` |
| 12 | ECAM (`ecam.ts`) | Green Memos, Red/Amber Alerts, Dynamic Checklists & ECP (`CLR`/`STS`) | Evaluates aircraft state every tick: produces green memos (`APU AVAIL`, `APU BLEED`, `PARK BRK`, `T.O CONFIG NORMAL`, etc.) and red/amber alerts with dynamic action lines that auto-remove as pilot completes each item; supports ECP page selection (`ENG`, `BLEED`, `ELEC`, `HYD`, `FUEL`, `APU`, `STS`) and `CLR` acknowledgment | Full `AircraftState`, `failures`, ECP button presses | `alerts[]` (severity, title, remaining checklist items, cleared flag), `memos[]`, `activeSdPage`, `masterWarn`, `masterCaut`, `stsNormal` | Red warnings (`ENG 1 FIRE`) take top priority over amber cautions (`ELEC GEN 1 FAULT`, `HYD G RSVR LO PR`, `AIR ENG 1 BLEED FAULT`); `CLR` clears acknowledged cautions to `STS` | `SPEC.md:93-101,121` |
| 13 | FLIGHT 2D (`flight.ts`) | 2D Kinematic Flight Model, Takeoff Speeds, Autopilot, A/THR & FMA | Integrates IAS, TAS, GS, Mach, pitch, roll, heading, track, altitude, VS, `onGround`, `lat`/`lon`, wind, flaps/speedbrake drag, park brake hold; supports ground roll -> rotation (`VR`) -> liftoff, `AP1`/`AP2`, `A/THR`, Selected vs Managed `SPD`/`HDG`/`ALT`/`VS`, `LOC`/`APPR`/`EXPED`, and 5-column FMA modes | Engine thrust, flaps, speedbrake, parkBrake, FCU state, MCDU PERF/F-PLN, ADIRS validity, `dt` | Kinematic flight state + 5-column `fma` (`thr`, `vert`, `lat`, `appr`, `apAth`) | Park brake ON holds ground speed near 0; `AP1/2` refuses engagement on ground or without `attValid`/`hdgValid` or hydraulic pressure; stall/overspeed clamping keeps 2D sim stable | `SPEC.md:102-104,118-120,124` |
| 14 | Navigation & MCDU (`flight.ts` / `store.ts`) | Preloaded Route `LEVC -> CLS -> VILNA -> LEBL` & MCDU State Machine | Preloaded route waypoints with lat/lon/alt/spd constraints; LNAV leg sequencing in Managed `NAV` mode; MCDU 14x24 buffer/page model (`INIT`, `F-PLN`, `PERF`, `PROG`), scratchpad, keypad (`A-Z`, `0-9`, `/`, `.`, `+/-`, `CLR`, `OVFY`), `LSK 1L-6L`/`1R-6R` | MCDU keys, LSK presses, aircraft position | Updated `mcdu` (`page`, `scratchpad`, `init`, `fpln`, `perf`, `prog`), `V1`/`VR`/`V2` synced to PFD bugs, `CRZ FL` & waypoints synced to ND/Managed guidance | Invalid scratchpad format sets `FORMAT ERROR` or `NOT ALLOWED` in scratchpad (`CLR` clears message before characters) | `SPEC.md:119-120,125` |
| 15 | Verification | Headless Vitest Suites (`coldStart.test.ts`, `failures.test.ts`) | Automated deterministic tests verifying (1) Cold & Dark -> BAT -> APU -> Bleed -> ENG 1 & 2 stabilized -> GEN 1 & 2 online, and (2) all 4 failure injections + step-by-step ECAM checklist line clearing | Store actions + `tick(n)` helper | Deterministic assertions passing in `< 1s` | Fails CI/Phase 1 gate if any bus, spool timing, PSI threshold, or checklist item deviates | `SPEC.md:52-54,132,139` |


---

## 3. Edge Cases

| # | Feature | Input | Observed / Required Behavior |
|---|---------|-------|------------------------------|
| 1 | `ELEC` Display Power | `Cold & Dark` or `BAT 1 + BAT 2` ON only (no `EXT PWR`, `APU GEN`, `GEN 1`, `GEN 2`) | `dcBat = true` (`28V`), `dcEss = true`, `ac1 = false`, `ac2 = false`, `acEss = false`, `duPowered = false`. All 5 DUs (`PFD`, `ND`, `E/WD`, `SD`, `MCDU`) stay black, while overhead Korry lights (`FAULT`/`OFF`/`ON`/`AVAIL`) and APU starter operate on DC. |
| 2 | `ELEC` Battery Drain | `BAT 1/2` ON on ground with no AC charging source | Battery voltage slowly discharges (e.g., `-0.005 V/s` from `28.0V`, ~`0.5V` drop over 100s, floor at `22.0V` where DC bus drops out) and recharges to `28.0V` (`+0.05 V/s`) once `EXT PWR`, `APU GEN`, or `GEN 1/2` powers AC -> TR1/TR2. |
| 3 | `ELEC` `EXT PWR` Airborne | Aircraft lifts off (`onGround === false`) while `extPwr === true` | `extPwrAvail` immediately becomes `false` when `!onGround`, disconnecting `EXT PWR` from AC buses (`busTie` transfers load to `APU GEN` or `GEN 1/2` if available). |
| 4 | `ELEC` `acEssFeed` ALTN | `ac1` lost while `ac2` is powered | If `acEssFeed === 'NORM'` (`AC 1` feeds `AC ESS`), losing `AC 1` unpowers `AC ESS` unless `acEssFeed === 'ALTN'` (`AC 2` feeds `AC ESS`). |
| 5 | `APU` Premature `START` Press | User presses `startPb` within `< 2.0s` of `masterSw = true` (`flapOpen === false`) | Either `startArmed = true` (auto-engages starter as soon as `flapOpen` reaches `true` at `t = 2.0s`, matching real A320 ECB logic) OR `startPb` requires `flapOpen === true` — **Recommendation**: support both (`startPb` latches `startArmed` when `masterSw && dcBat`, starting spool as soon as `flapOpen === true`, AND works when pressed after `2.0s`) so both immediate-click tests and delayed-click procedures pass! |
| 6 | `APU` Shutdown Cooldown | `masterSw` switched `OFF` while `avail === true` | `avail` immediately drops to `false` (disconnecting `APU GEN` and `APU BLEED`), `N` spools down to `0%` (~`10%/s`), `EGT` decays toward OAT (`15°C`), intake flap closes once `N < 7%`. |
| 7 | `BLEED` Crossbleed Isolation | `APU BLEED` ON (`38 PSI` on left duct), `xBleed === 'SHUT'` | Left duct gets `38 PSI` (ENG 1 can start), Right duct gets `0 PSI` (ENG 2 cannot start until `xBleed` is `AUTO` or `OPEN`, or ENG 1 bleed supplies via `OPEN`). In `AUTO`, `xBleedValveOpen = apuBleedValveOpen`. |
| 8 | `BLEED` Pack Load During Start | `pack1` & `pack2` ON when `engMode === 'IGN/START'` | On real A320, packs auto-close during engine start so duct pressure stays `>= 38 PSI` (`>= 25 PSI` threshold); if `apuBleed` is OFF and only ambient pressure (`0 PSI`) is present, engine start does not spool `N2`. |
| 9 | `FUEL` Starvation / Crossfeed | `lTk1` & `lTk2` OFF while ENG 1 running | If `xFeed === false` (or right/center pumps also OFF), `eng1FuelAvail` becomes `false` immediately -> ENG 1 `ff = 0`, `igniting = false`, `stabilized = false`, `N1`/`N2` decay to `0` (flameout). Opening `xFeed = true` with `rTk1`/`rTk2` ON restores `eng1FuelAvail = true`. |
| 10 | `ENGINES` Dry Crank (`CRANK`) | `engMode === 'CRANK'`, `master1 = false` or `true`, bleed `>= 25 PSI` | Starter air motors `N2` up to max `~22%` with **zero ignition and zero fuel flow** (`ff = 0`, `egt` stays near ambient). |
| 11 | `ENGINES` Fire Handle Cutout | `fireEng1.pulled === true` while ENG 1 running | Immediately isolates ENG 1 regardless of `master1`: cuts fuel LP valve, bleed, hydraulic shutoff valve (`eng1` EDP -> `0 PSI`), generator (`GEN 1` offline), arms `SQUIB` 1 & 2, extinguishes fire when `AGENT 1` (or `AGENT 2`) is discharged (`ENG 1 FIRE` alert clears once all 3 checklist actions are completed and fire is extinguished). |
| 12 | `ADIRS` Mode Transitions | `ir1` switched `OFF -> NAV -> OFF -> NAV` mid-alignment | Switching `OFF` resets `aligned = false` and `alignRemaining = 5.0`; `ATT` mode provides `attValid = true` (after 5s) but `hdgValid = false` and `navValid = false`. |
| 13 | `ECAM` Dynamic Checklist Partial Completion | `ENG 1 FIRE` active; pilot turns `ENG 1 MASTER` OFF, hasn't pulled fire handle or discharged agent yet | Line 1 (`- ENG 1 MASTER ... OFF`) disappears immediately on next tick; Lines 2 (`- ENG 1 FIRE PB ... PUSH`) and 3 (`- AGENT 1 ... DISCH`) remain visible until completed. |
| 14 | `ECAM` `CLR` & `STS` Workflow | Multiple cautions active; pilot presses ECP `CLR` before resolving action items | `CLR` acknowledges/hides the current caution from E/WD (moving status reminder to `STS` / showing next alert), while `STS` button toggles `SD` to `STS` page showing inop systems (`GEN 1`, `ENG 1 BLEED`, `GREEN HYD`, etc.). |
| 15 | `FLIGHT` Takeoff with Parking Brake or Low Speed | Thrust levers set to `TOGA` while `parkBrake === true` or IAS `< VR` | While `parkBrake === true`, ground acceleration is clamped (`ias = 0`, `gs = 0`) and `PARK BRK` memo / T.O warning inhibits takeoff roll; releasing `parkBrake` accelerates ground roll -> at `IAS >= VR`, pitch rotates (`~10–15°`) -> `ALT` climbs (`onGround = false`). |
| 16 | `MCDU` Scratchpad & `CLR` Key | User presses `CLR` with empty scratchpad vs error message vs typed text | If error message active (`FORMAT ERROR`), `CLR` clears error and restores prior text (or empties scratchpad); if text present, `CLR` deletes last char; if scratchpad empty, `CLR` puts `'CLR'` in scratchpad to allow clearing optional fields via LSK. |

---

## 4. Proposed Complete Type Contract (`src/sim/types.ts`) & Store Actions (`src/sim/store.ts`)

> **Compiler Rule (`tsconfig.app.json`)**: Because `"erasableSyntaxOnly": true` and `"verbatimModuleSyntax": true` are enabled, **never use `enum`**. Use union types (`type ... = 'A' | 'B'`) and `import type`.

### 4.1 `src/sim/types.ts` — Complete `AircraftState` Schema (Covers Phases 1–5)

```ts
export type CockpitView = 'OVERHEAD' | 'MAIN' | 'PEDESTAL' | 'SPLIT'
export type PresetId = 'COLD_DARK' | 'APU_RUNNING' | 'READY_TAXI'
export type FailureId = 'eng1Fire' | 'gen1Fault' | 'hydGreenLoPr' | 'bleed1Fault'

export type AcEssFeedMode = 'NORM' | 'ALTN'
export type XBleedMode = 'SHUT' | 'AUTO' | 'OPEN'
export type EngMode = 'CRANK' | 'NORM' | 'IGN/START'
export type ThrustDetent = 'REV' | 'IDLE' | 'CL' | 'FLX' | 'TOGA'
export type FlapLever = 0 | 1 | 2 | 3 | 'FULL'
export type IrSelectorMode = 'OFF' | 'NAV' | 'ATT'
export type EcamsdPage = 'ENG' | 'BLEED' | 'ELEC' | 'HYD' | 'FUEL' | 'APU' | 'STS'
export type EfisMode = 'ARC' | 'NAV' | 'PLAN'
export type EfisRange = 10 | 20 | 40 | 80 | 160 | 320
export type McduPage = 'INIT' | 'F-PLN' | 'PERF' | 'PROG'
export type LskId =
  | '1L' | '2L' | '3L' | '4L' | '5L' | '6L'
  | '1R' | '2R' | '3R' | '4R' | '5R' | '6R'

export interface ElecState {
  // Overhead switches
  bat1: boolean
  bat2: boolean
  extPwr: boolean
  gen1: boolean
  gen2: boolean
  apuGen: boolean
  busTie: boolean
  acEssFeed: AcEssFeedMode // 'NORM' | 'ALTN'
  acEssFeedGuardOpen: boolean
  // Computed quantities & buses
  extPwrAvail: boolean
  bat1Volts: number // nominal 28.0 V
  bat2Volts: number // nominal 28.0 V
  gen1Online: boolean
  gen2Online: boolean
  apuGenOnline: boolean
  dcBat: boolean
  dcEss: boolean
  ac1: boolean
  ac2: boolean
  acEss: boolean
  duPowered: boolean // (acEss || ac1 || ac2) -> powers PFD, ND, E/WD, SD, MCDU
}

export interface ApuState {
  masterSw: boolean
  startPb: boolean // latches start sequence once masterSw && dcBat
  flapProgress: number // 0..1 (2.0s travel)
  flapOpen: boolean
  starting: boolean
  cooldown: boolean
  n: number // 0..100 %
  egt: number // °C (ambient 15 -> peak ~620 -> stabilized ~410)
  avail: boolean // true when n > 95 && masterSw
}

export interface FuelState {
  // Masses in kg (initial: left=3200, center=1500, right=3200, fob=7900)
  left: number
  center: number
  right: number
  fob: number
  // Overhead pump & valve switches
  lTk1: boolean
  lTk2: boolean
  ctrTk1: boolean
  ctrTk2: boolean
  rTk1: boolean
  rTk2: boolean
  xFeed: boolean
  // Computed feed availability
  eng1FuelAvail: boolean
  eng2FuelAvail: boolean
  apuFuelAvail: boolean
}

export interface BleedState {
  eng1Bleed: boolean
  eng2Bleed: boolean
  apuBleed: boolean
  xBleed: XBleedMode // 'SHUT' | 'AUTO' | 'OPEN'
  pack1: boolean
  pack2: boolean
  // Computed pneumatic parameters
  leftDuctPsi: number
  rightDuctPsi: number
  xBleedValveOpen: boolean
  apuBleedValveOpen: boolean
  pack1Flow: boolean
  pack2Flow: boolean
}

export interface SingleEngineState {
  master: boolean
  thrustLever: ThrustDetent // 'REV' | 'IDLE' | 'CL' | 'FLX' | 'TOGA'
  n1: number // % (idle ~19.5, TOGA ~96.5)
  n2: number // % (ignition at 22, idle ~58.0, TOGA ~98.5)
  egt: number // °C (start peak ~550, idle ~410, TOGA ~780)
  ff: number // kg/h (0 cut, ~320 idle, ~2600 TOGA)
  starting: boolean
  igniting: boolean
  peakReached: boolean
  stabilized: boolean // true once N2 >= 57% & N1 >= 19% -> allows GEN online
  avail: boolean
  thrustKn: number // kN net propulsive thrust (negative in REV)
}

export interface EnginesState {
  engMode: EngMode // 'CRANK' | 'NORM' | 'IGN/START'
  eng1: SingleEngineState
  eng2: SingleEngineState
}

export interface HydState {
  eng1Pump: boolean
  eng2Pump: boolean
  blueElecPump: boolean // AUTO/ON
  blueElecGuardOpen: boolean
  yellowElecPump: boolean
  ptu: boolean // AUTO/ON
  greenPsi: number // nominal 3000, < 500 on hydGreenLoPr or pump off
  bluePsi: number // nominal 3000
  yellowPsi: number // nominal 3000
  greenRsvrLoPr: boolean
}

export interface IrUnitState {
  mode: IrSelectorMode // 'OFF' | 'NAV' | 'ATT'
  alignRemaining: number // 5.0 -> 0.0 s
  aligned: boolean
}

export interface AdirsState {
  ir1: IrUnitState
  ir2: IrUnitState
  ir3: IrUnitState
  attValid: boolean
  hdgValid: boolean
  navValid: boolean
}

export interface FireChannelState {
  guardOpen: boolean
  pulled: boolean
  squib1Armed: boolean
  squib2Armed: boolean
  agent1Disch: boolean
  agent2Disch: boolean
  fireActive: boolean // true while unextinguished fire exists
}

export interface FireState {
  eng1: FireChannelState
  eng2: FireChannelState
  apu: Omit<FireChannelState, 'squib2Armed' | 'agent2Disch'>
}

export interface OverheadAuxState {
  fltCtl: {
    elac1: boolean
    elac2: boolean
    sec1: boolean
    sec2: boolean
    sec3: boolean
    fac1: boolean
    fac2: boolean
  }
  extLt: {
    strobe: 'OFF' | 'AUTO' | 'ON'
    beacon: boolean
    wing: boolean
    navLogo: boolean
    rwyTurnoff: boolean
    landL: 'RETRACT' | 'OFF' | 'ON'
    landR: 'RETRACT' | 'OFF' | 'ON'
    nose: 'OFF' | 'TAXI' | 'TO'
  }
  signs: {
    seatBelts: boolean
    noSmoking: 'OFF' | 'AUTO' | 'ON'
    emerExitLt: 'OFF' | 'ARM' | 'ON'
  }
  antiIce: {
    wing: boolean
    eng1: boolean
    eng2: boolean
    probeWindowHeat: boolean
  }
}

export interface FcuEfisState {
  // FCU windows & Managed/Selected state
  spd: number // 100..350 kt
  spdManaged: boolean
  hdg: number // 0..359 deg
  hdgManaged: boolean
  alt: number // 100..41000 ft (step 100 or 1000)
  altStep: 100 | 1000
  altManaged: boolean
  vs: number // -6000..+6000 fpm (step 100)
  vsActive: boolean
  // FCU pushbuttons
  ap1: boolean
  ap2: boolean
  aThr: boolean
  loc: boolean
  appr: boolean
  exped: boolean
  // EFIS controls
  qnh: number // hPa (default 1013) or STD
  qnhStd: boolean
  fd: boolean // Flight Director bars
  ls: boolean // ILS scales
  efisMode: EfisMode // 'ARC' | 'NAV' | 'PLAN'
  efisRange: EfisRange // 10 | 20 | 40 | 80 | 160 | 320
  cstr: boolean
  wpt: boolean
  arpt: boolean
}

export interface FmaState {
  col1Thr: string // e.g., 'MAN TOGA', 'MAN FLX', 'THR CLB', 'SPEED', 'THR IDLE'
  col2Vert: string // e.g., 'SRS', 'CLB', 'OP CLB', 'ALT*', 'ALT', 'V/S +1800', 'G/S'
  col3Lat: string // e.g., 'RWY', 'NAV', 'HDG', 'LOC'
  col4Appr: string // e.g., 'CAT 3 DUAL' or ''
  col5Auto: { ap: string; fd: string; athr: string } // e.g., 'AP1', '1FD2', 'A/THR'
}

export interface Waypoint {
  ident: string // e.g., 'LEVC', 'CLS', 'VILNA', 'LEBL'
  lat: number
  lon: number
  altCstr?: number // ft
  spdCstr?: number // kt
}

export interface FlightState {
  onGround: boolean
  ias: number // kt
  tas: number // kt
  gs: number // kt
  mach: number
  alt: number // ft MSL
  agl: number // ft AGL
  vs: number // fpm
  pitch: number // deg (-15..+25)
  roll: number // deg (-30..+30)
  hdg: number // deg magnetic (0..359.9)
  track: number // deg magnetic
  lat: number // deg
  lon: number // deg
  windDir: number // deg (e.g., 290)
  windSpd: number // kt (e.g., 8)
  flaps: FlapLever // 0 | 1 | 2 | 3 | 'FULL'
  flapAngleDeg: number // animated 0..35 deg for E/WD & aero
  slatAngleDeg: number // animated 0..27 deg for E/WD
  speedbrake: number // 0..1 (0 = RET, 0.5 = 1/2, 1 = FULL)
  speedbrakeArmed: boolean
  parkBrake: boolean
  gearDown: boolean // default true (simplified 2D or auto/toggleable)
  activeWptIndex: number
  distToActiveWptNm: number
  fma: FmaState
}

export interface McduState {
  page: McduPage // 'INIT' | 'F-PLN' | 'PERF' | 'PROG'
  scratchpad: string
  scratchpadError: boolean
  planScrollIndex: number // used in PLAN EFIS mode & F-PLN scrolling
  init: {
    fromTo: string // default 'LEVC/LEBL'
    fltNbr: string // default 'IBE320'
    costIndex: number // default 35
    crzFl: number // default 240 (FL240)
  }
  fpln: Waypoint[] // preloaded: LEVC -> CLS -> VILNA -> LEBL
  perf: {
    v1: number // default 138 kt
    vr: number // default 142 kt
    v2: number // default 146 kt
    flapsThs: string // default '1/UP0.2'
    flexTemp: number // default 52 °C
    transAlt: number // default 6000 ft (LEVC TA)
  }
}

export interface EcamChecklistItem {
  id: string
  actionText: string // e.g., 'ENG 1 MASTER'
  targetText: string // e.g., 'OFF'
  completed: boolean
}

export interface EcamAlert {
  id: FailureId
  severity: 'RED' | 'AMBER'
  systemLabel: string // e.g., 'ENG 1 FIRE', 'ELEC GEN 1 FAULT', 'HYD G RSVR LO PR', 'AIR ENG 1 BLEED FAULT'
  items: EcamChecklistItem[]
  acknowledged: boolean // set by ECP CLR button
}

export interface EcamState {
  alerts: EcamAlert[]
  memos: string[] // green memos when no unacknowledged alerts overflow
  inopSystems: string[] // shown on STS page (e.g., 'ENG 1', 'GEN 1', 'GREEN HYD', 'ENG 1 BLEED')
  selectedSdPage: EcamsdPage | null // manual ECP selection; null = auto-select by phase/alert
  effectiveSdPage: EcamsdPage // computed page rendered on SD
  masterWarn: boolean // red flashing light when unacknowledged RED alert active
  masterCaut: boolean // amber light when unacknowledged AMBER alert active
}

export interface FailuresState {
  eng1Fire: boolean
  gen1Fault: boolean
  hydGreenLoPr: boolean
  bleed1Fault: boolean
}

export interface AircraftState {
  simTime: number // elapsed seconds
  tickCount: number
  simRunning: boolean
  activeView: CockpitView
  activePreset: PresetId
  failures: FailuresState
  elec: ElecState
  apu: ApuState
  fuel: FuelState
  bleed: BleedState
  engines: EnginesState
  hyd: HydState
  adirs: AdirsState
  fire: FireState
  overheadAux: OverheadAuxState
  fcu: FcuEfisState
  flight: FlightState
  mcdu: McduState
  ecam: EcamState
}
```

### 4.2 `src/sim/store.ts` — Complete Zustand Store & Action Contract

`store.ts` exports `useSimStore = create<SimStore>()(...)` from `'zustand'` (`zustand@^5.1.0` `create` works identically in headless Node/Vitest via `useSimStore.getState()` and in React components via `useSimStore(selector)` — **zero `react` import in `src/sim/store.ts` if using `create` from `'zustand/vanilla'` or `'zustand'`**; verify `'zustand'` vs `'zustand/vanilla'` import tree: Note that `'zustand'` default entry imports `useSyncExternalStore` from `'react'`! **CRITICAL ARCHITECTURAL FINDING**: In `zustand@^5.1.0`, `import { create } from 'zustand'` transitively imports `'react'`! To strictly honor `SPEC.md:33` (*"Importing React, DOM, or Canvas inside `src/sim/` is strictly forbidden"*), `src/sim/store.ts` MUST use `import { createStore } from 'zustand/vanilla'` (zero React imports!) and `src/ui/` can bind it with `useStore(simStore, selector)` from `'zustand'`, OR verify whether `'zustand/vanilla'` is used in `src/sim/store.ts`). Providing `export const simStore = createStore<SimStore>(...)` in `src/sim/store.ts` guarantees **literally zero React imports anywhere in `src/sim/`** while giving Vitest `simStore.getState()` / `simStore.setState()` and giving `src/ui/` `useStore(simStore, selector)`!

```ts
export interface SimActions {
  // Sim loop & TopBar actions
  tick: (dt?: number) => void // default dt = 0.1; advances even in tests, or stepIfRunning() for UI timer
  stepIfRunning: (dt?: number) => void
  setSimRunning: (running: boolean) => void
  toggleSimRunning: () => void
  setActiveView: (view: CockpitView) => void
  loadPreset: (preset: PresetId) => void
  resetSim: () => void // reloads activePreset (or COLD_DARK) & clears failures

  // Failure Injector actions
  toggleFailure: (failure: FailureId) => void
  setFailure: (failure: FailureId, active: boolean) => void

  // Overhead actions
  toggleElecSwitch: (key: 'bat1' | 'bat2' | 'extPwr' | 'gen1' | 'gen2' | 'apuGen' | 'busTie') => void
  toggleAcEssFeedGuard: () => void
  toggleAcEssFeed: () => void // requires acEssFeedGuardOpen
  setApuMaster: (on?: boolean) => void
  pressApuStart: () => void
  toggleFuelPump: (key: 'lTk1' | 'lTk2' | 'ctrTk1' | 'ctrTk2' | 'rTk1' | 'rTk2' | 'xFeed') => void
  toggleBleedSwitch: (key: 'eng1Bleed' | 'eng2Bleed' | 'apuBleed' | 'pack1' | 'pack2') => void
  setXBleed: (mode: XBleedMode) => void
  toggleHydSwitch: (key: 'eng1Pump' | 'eng2Pump' | 'blueElecPump' | 'yellowElecPump' | 'ptu') => void
  toggleBlueElecGuard: () => void
  setIrMode: (ir: 1 | 2 | 3, mode: IrSelectorMode) => void
  toggleFireGuard: (channel: 'eng1' | 'eng2' | 'apu') => void
  pullFireHandle: (channel: 'eng1' | 'eng2' | 'apu') => void // requires guardOpen === true
  dischargeFireAgent: (channel: 'eng1' | 'eng2' | 'apu', agent: 1 | 2) => void // requires pulled === true
  toggleFltCtl: (unit: keyof OverheadAuxState['fltCtl']) => void
  setExtLight: <K extends keyof OverheadAuxState['extLt']>(key: K, value: OverheadAuxState['extLt'][K]) => void
  setSign: <K extends keyof OverheadAuxState['signs']>(key: K, value: OverheadAuxState['signs'][K]) => void
  toggleAntiIce: (key: keyof OverheadAuxState['antiIce']) => void

  // Main Panel (FCU + EFIS + ECP) actions
  adjustFcuSpd: (delta: number) => void
  pushFcuSpd: () => void // Managed SPD
  pullFcuSpd: () => void // Selected SPD
  adjustFcuHdg: (delta: number) => void
  pushFcuHdg: () => void // Managed NAV
  pullFcuHdg: () => void // Selected HDG
  adjustFcuAlt: (delta: number) => void
  setFcuAltStep: (step: 100 | 1000) => void
  pushFcuAlt: () => void // Managed CLB/DES
  pullFcuAlt: () => void // Open CLB/DES
  adjustFcuVs: (delta: number) => void
  pushFcuVs: () => void // Level off (V/S = 0)
  pullFcuVs: () => void // Engage V/S mode
  toggleFcuButton: (btn: 'ap1' | 'ap2' | 'aThr' | 'loc' | 'appr' | 'exped' | 'fd' | 'ls') => void
  adjustQnh: (delta: number) => void
  toggleQnhStd: () => void
  setEfisMode: (mode: EfisMode) => void
  setEfisRange: (range: EfisRange) => void
  toggleEfisFilter: (filter: 'cstr' | 'wpt' | 'arpt') => void
  pressEcpPage: (page: EcamsdPage) => void // toggles manual SD page or STS
  pressEcpClr: () => void // acknowledges top unacknowledged alert
  ackMasterWarnCaut: () => void

  // Pedestal & MCDU actions
  setEngMode: (mode: EngMode) => void
  setEngMaster: (eng: 1 | 2, on: boolean) => void
  setThrustDetent: (eng: 1 | 2 | 'BOTH', detent: ThrustDetent) => void
  setFlaps: (flaps: FlapLever) => void
  setSpeedbrake: (pos: number, armed?: boolean) => void
  setParkBrake: (on: boolean) => void
  mcduPageKey: (page: McduPage) => void
  mcduCharKey: (char: string) => void // 'A'-'Z', '0'-'9', '/', '.', '+/-', 'SP'
  mcduClrKey: () => void
  mcduScrollKey: (dir: 'UP' | 'DOWN') => void
  mcduLsk: (lsk: LskId) => void
}
```

---

## 5. System Execution Order (`src/sim/tick.ts`) & Exact Numeric Formulas

### 5.1 Deterministic Execution Order in `stepAircraft(state: AircraftState, dt = 0.1): AircraftState`
At `10Hz` (`dt = 0.1s`), systems MUST execute in causal physical supply order so downstream consumers see fresh upstream power/pressure/fuel within the same tick, followed by a quick bus/hyd reconciliation or clean causal pass:

1. **`adirs.ts` (`stepAdirs`)** — Advances IR 1/2/3 alignment timers (`alignRemaining = Math.max(0, alignRemaining - dt)`) if DC/AC power is available (`elec.dcEss || elec.acEss || elec.dcBat`), updating `aligned`, `attValid`, `hdgValid`, `navValid`.
2. **`fuel.ts` (`stepFuel`)** — Computes `apuFuelAvail` (true if `fob > 0` and `dcBat || acEss`), `eng1FuelAvail` (true if `!fire.eng1.pulled` and (`(left > 0 && (lTk1 || lTk2))` or `(center > 0 && (ctrTk1 || ctrTk2))` or `(xFeed && right > 0 && (rTk1 || rTk2))`) with AC pump power or gravity feed during DC start if needed — **Note**: see Fuel Pump Power caveat below!), and burns fuel from active tanks proportional to `eng1.ff`, `eng2.ff`, and APU running burn (`~130 kg/h` when `apu.avail`). Updates `fob = left + center + right`.
3. **`apu.ts` (`stepApu`)** — Consumes `elec.dcBat` (or `ac1`/`ac2`), `fuel.apuFuelAvail`, and `!fire.apu.pulled`:
   - Intake flap: when `masterSw === true`, `flapProgress = clamp(flapProgress + dt / 2.0, 0, 1)`; `flapOpen = flapProgress >= 1.0`.
   - Starter & Spool: when `masterSw && startPb && flapOpen && (elec.dcBat || elec.acEss) && apuFuelAvail`: `starting = true`; `n` increases at `+12.5 %/s` (`0 -> 100%` in `8.0s`).
   - EGT profile: during spool `0..70% N`, `egt` ramps `15°C -> 620°C` (peaks around `N = 65–75%`), then for `N > 75%` relaxes toward `410°C` (`tau ≈ 1.5s`).
   - Availability: when `n >= 95% && masterSw`, `avail = true`, `starting = false`, `startPb = false` (AVAIL green light replaces ON blue light).
   - Shutdown (`!masterSw` or `fire.apu.pulled`): `avail = false`, `starting = false`, `n = Math.max(0, n - 12.5 * dt)`, `egt` decays toward `15°C`, flap closes (`-0.5 /s`) when `n < 7%`.
4. **`bleed.ts` (`stepBleed`)** — Consumes `apu.avail`, `engines.eng1.n2`, `engines.eng2.n2`, `fire`, `failures.bleed1Fault`:
   - `apuBleedValveOpen = bleed.apuBleed && apu.avail && !fire.apu.pulled`.
   - `eng1BleedAvail = bleed.eng1Bleed && engines.eng1.n2 >= 50 && !failures.bleed1Fault && !fire.eng1.pulled`.
   - `eng2BleedAvail = bleed.eng2Bleed && engines.eng2.n2 >= 50 && !fire.eng2.pulled`.
   - `xBleedValveOpen = bleed.xBleed === 'OPEN' || (bleed.xBleed === 'AUTO' && apuBleedValveOpen)`.
   - Raw side pressures:
     - Left source: `apuBleedValveOpen ? 38 : (eng1BleedAvail ? 42 : 0)` PSI.
     - Right source: `eng2BleedAvail ? 42 : 0` PSI.
   - If `xBleedValveOpen`: `leftDuctPsi = rightDuctPsi = Math.max(leftSource, rightSource)`.
   - Pack flow: `pack1Flow = bleed.pack1 && leftDuctPsi >= 20 && !engineStartingOnSide1`; `pack2Flow = bleed.pack2 && rightDuctPsi >= 20 && !engineStartingOnSide2` (auto pack cutout during engine start keeps duct PSI at `38 PSI >= 25 PSI`).
5. **`engines.ts` (`stepEngines`)** — CFM56-5B model per engine (`i = 1, 2`):
   - **Cutout check**: If `!master || !engFuelAvail || fire.engX.pulled`: `igniting = false`, `starting = false`, `ff = 0`, `stabilized = false`, `avail = false`; `n2` decays at `-8 %/s` (unless `engMode === 'CRANK'` & duct `>= 25 PSI`), `n1` decays at `-5 %/s`, `egt` cools toward `15°C` (`-25 °C/s`).
   - **Dry Crank (`engMode === 'CRANK'`, `!master`, duct `>= 25 PSI`)**: `n2` approaches `22%` at `+4 %/s`, `ff = 0`, `egt -> 15°C`.
   - **Auto Start (`engMode === 'IGN/START'`, `master === true`, `!stabilized`)**:
     - Phase A (`n2 < 22%`): Requires `ductPsi >= 25`. `starting = true`, `n2` spools `0 -> 22%` at `+4.4 %/s` (`~5.0s`), `ff = 0`. (If `ductPsi < 25` while `n2 < 22%`, `n2` cannot accelerate).
     - Phase B (`22% <= n2 < 58%`): Ignition & fuel engage (`igniting = true`, `ff = 320 kg/h`); `n2` spools `22 -> 58%` at `+4.5 %/s` (`~8.0s`), `n1` spools `0 -> 19.5%` (`~2.4 %/s`). `egt` rises to peak `~550°C` around `n2 = 42%` (`peakReached = true`), then settles smoothly to `410°C` as `n2 -> 58%`.
     - Stabilization (`n2 >= 57.5% && n1 >= 19.0%`): `stabilized = true`, `avail = true`, `starting = false`, `igniting = false` (total start time `~13s`, fast & responsive for 2D training & Vitest).
   - **Running Thrust Control (`stabilized === true`)**:
     - Target `N1` by detent (or A/THR command when `fcu.aThr` active and lever in `<= CL` detent):
       - `REV`: `N1 = 45%` (thrust `-25 kN` on ground), `IDLE`: `N1 = 19.5%` (`FF = 320 kg/h`, `EGT = 410°C`, `thrust = 4 kN`), `CL`: `N1 = 86.0%` (`FF = 1950 kg/h`, `EGT = 670°C`, `thrust = 88 kN`), `FLX`: `N1 = 91.5%` (`FF = 2250 kg/h`, `EGT = 725°C`, `thrust = 104 kN`), `TOGA`: `N1 = 96.5%` (`FF = 2600 kg/h`, `EGT = 780°C`, `thrust = 120 kN`).
     - First-order lag (`tau = 1.2s`): `n1 += (targetN1 - n1) * (dt / 1.2)`, `n2 = 58 + (n1 - 19.5) * 0.52`, `egt` & `ff` interpolate smoothly with `n1`.
6. **`elec.ts` (`stepElec`)** — Consumes `flight.onGround`, `apu.avail`, `engines.eng1.stabilized`, `engines.eng2.stabilized`, `fire`, `failures.gen1Fault`:
   - `extPwrAvail = flight.onGround`.
   - `gen1Online = elec.gen1 && engines.eng1.stabilized && !failures.gen1Fault && !fire.eng1.pulled`.
   - `gen2Online = elec.gen2 && engines.eng2.stabilized && !fire.eng2.pulled`.
   - `apuGenOnline = elec.apuGen && apu.avail && !fire.apu.pulled`.
   - `extOnline = elec.extPwr && extPwrAvail`.
   - AC Bus Priority (authentic A320 BTC logic):
     - `AC 1` powered by `gen1Online`, else if `elec.busTie` powered by `apuGenOnline || extOnline || gen2Online`.
     - `AC 2` powered by `gen2Online`, else if `elec.busTie` powered by `apuGenOnline || extOnline || gen1Online`.
     - `acEss = elec.acEssFeed === 'NORM' ? ac1 : ac2`.
   - DC Buses & Battery Charge:
     - `anyAc = ac1 || ac2 || acEss`.
     - `dcBat = anyAc || ((elec.bat1 && bat1Volts > 22) || (elec.bat2 && bat2Volts > 22))`.
     - `dcEss = anyAc || dcBat`.
     - Battery voltage: if `(elec.bat1 || elec.bat2) && !anyAc`, active battery volts drain `-0.005 * dt` (min `20.0V`); if `anyAc` and bat switch ON, charges `+0.05 * dt` up to `28.0V`.
     - Display Power Rule (`SPEC.md:69`): `duPowered = acEss || ac1 || ac2`.
7. **`hyd.ts` (`stepHyd`)** — Consumes `engines`, `elec`, `failures.hydGreenLoPr`, `fire`:
   - **Green**: If `failures.hydGreenLoPr`, target `< 500 PSI` (e.g., `320 PSI` if pump ON, `0 PSI` once `eng1Pump === false`) and `greenRsvrLoPr = true`. Otherwise if `hyd.eng1Pump && !fire.eng1.pulled && engines.eng1.n2 >= 45` (or PTU transfer from Yellow when `hyd.ptu && yellowPsi >= 2500 && !failures.hydGreenLoPr`), target `3000 PSI`, else `0 PSI`.
   - **Blue**: If `hyd.blueElecPump && (elec.ac1 || elec.ac2 || elec.acEss) && (engines.eng1.stabilized || engines.eng2.stabilized || hyd.blueElecGuardOpen)`, target `3000 PSI` (Note: `SPEC.md:88` states *"BLUE (electric pump if AC available)"* — **make Blue reach `3000 PSI` whenever `hyd.blueElecPump && (elec.ac1 || elec.ac2 || elec.acEss)`** to match `SPEC.md:88` directly!).
   - **Yellow**: If `(hyd.eng2Pump && !fire.eng2.pulled && engines.eng2.n2 >= 45) || (hyd.yellowElecPump && (elec.ac2 || elec.ac1))`, target `3000 PSI` (or via PTU from Green if `hyd.ptu && greenPsi >= 2500`), else `0 PSI`.
   - Pressure slew rate: `1500 PSI/s` (`0 -> 3000 PSI` in `2.0s`).
8. **`flight.ts` (`stepFlight`)** — 2D Kinematics, Autopilot, A/THR & LNAV:
   - Total net thrust `T_kN = eng1.thrustKn + eng2.thrustKn` (mass `m ≈ 64,000 kg`).
   - **Ground Roll (`onGround === true`)**:
     - If `parkBrake === true && T_kN > 0`, `ias` & `gs` remain `0`.
     - Else longitudinal acceleration `a_kt_s = (T_kN / 64) * 1.94 - 0.15 - flapDrag - speedbrakeDrag` (at TOGA `240 kN`, `a ≈ +6.8 kt/s` -> reaches `VR = 142 kt` in `~21s`).
     - Rotation & Liftoff: When `ias >= mcdu.perf.vr` (`142 kt`) and thrust `>= CL`, `pitch` rotates smoothly toward `+12.5°`; once `ias >= vr + 3` and `pitch >= 8°`, `onGround = false`, `vs` becomes positive.
   - **Airborne Kinematics (`onGround === false`)**:
     - **A/THR**: Engages automatically when armed (`fcu.aThr`) and levers set in `CL` detent (or manually toggled). Modulates engine target `N1` (`19.5%..91.5%`) via proportional speed error `(targetSpd - ias)` (`SPD` mode) or fixed climb/idle thrust (`THR CLB` / `THR IDLE` in `OP CLB` / `CLB`).
     - **Selected vs Managed Targets**:
       - `targetSpd = fcu.spdManaged ? (alt < 10000 ? 250 : 290) : fcu.spd`.
       - `targetHdg = fcu.hdgManaged ? bearingToActiveWaypoint : fcu.hdg` (sequences `activeWptIndex` when `distToActiveWptNm < 1.5 NM`).
       - `targetAlt = fcu.alt`.
     - **Vertical Guidance (`AP1 || AP2` or FD-guided gentle stability)**:
       - If `fcu.vsActive`: tracks `fcu.vs` until within `150 ft` of `fcu.alt` -> captures `ALT*` -> `ALT` (`vs -> 0`).
       - Else (`CLB`/`OP CLB`/`DES`/`OP DES`/`EXPED`): climbs at `+2200 fpm` (`+3200 fpm` if `EXPED`) if `alt < fcu.alt`, descends at `-1800 fpm` (`-3000 fpm` if `EXPED`) if `alt > fcu.alt`, levels off at `fcu.alt`.
     - **Lateral Guidance**: Bank angle `roll = clamp(hdgError * 1.2, -25, 25)` deg when `AP1 || AP2`; standard turn rate `hdgDot = 1091 * Math.tan(rollRad) / Math.max(tas, 120)` deg/s.
     - **Atmosphere & Wind**: `tas = ias * (1 + 0.000016 * alt)`; wind vector (`windDir = 290°`, `windSpd = 8 kt`) yields `gs` and `track`; `lat += (gs * cos(track)) / 3600 / 60 * dt`, `lon += (gs * sin(track)) / (3600 * 60 * cos(lat)) * dt`.
9. **`ecam.ts` (`stepEcam`)** — Evaluates alerts, dynamic checklists, memos, and SD auto-page:
   - **Exact 4 Dynamic Alert Specifications (`SPEC.md:96-100`)**:
     1. **`ENG 1 FIRE`** (`RED`, triggered by `failures.eng1Fire`):
        - Line 1: `- ENG 1 MASTER ... OFF` -> cleared when `!engines.eng1.master`
        - Line 2: `- ENG 1 FIRE PB ... PUSH` -> cleared when `fire.eng1.pulled`
        - Line 3: `- AGENT 1 ... DISCH` -> cleared when `fire.eng1.agent1Disch`
        - Alert resolution: when `failures.eng1Fire` is turned off OR (`!engines.eng1.master && fire.eng1.pulled && fire.eng1.agent1Disch`), fire is extinguished (`fire.eng1.fireActive = false`); `ENG 1` moves to `inopSystems` on `STS`.
     2. **`ELEC GEN 1 FAULT`** (`AMBER`, triggered by `failures.gen1Fault`):
        - Line 1: `- GEN 1 ... OFF` -> cleared when `!elec.gen1`
     3. **`HYD G RSVR LO PR`** (`AMBER`, triggered by `failures.hydGreenLoPr`):
        - Line 1: `- ENG 1 PUMP ... OFF` -> cleared when `!hyd.eng1Pump`
     4. **`AIR ENG 1 BLEED FAULT`** (`AMBER`, triggered by `failures.bleed1Fault`):
        - Line 1: `- ENG 1 BLEED ... OFF` -> cleared when `!bleed.eng1Bleed`
   - **Green Memos (`SPEC.md:95`)**:
     - `PARK BRK` (`flight.parkBrake && flight.onGround`)
     - `APU AVAIL` (`apu.avail && !bleed.apuBleedValveOpen`)
     - `APU BLEED` (`bleed.apuBleedValveOpen`)
     - `SEAT BELTS` (`overheadAux.signs.seatBelts`)
     - `NO SMOKING` (`overheadAux.signs.noSmoking !== 'OFF'`)
     - `ENG A.ICE` (`overheadAux.antiIce.eng1 || overheadAux.antiIce.eng2`)
     - `WING A.ICE` (`overheadAux.antiIce.wing`)
     - `T.O CONFIG NORMAL` (`flight.onGround && engines.eng1.stabilized && engines.eng2.stabilized && (flight.flaps === 1 || flight.flaps === 2 || flight.flaps === 3) && !flight.parkBrake && flight.speedbrake === 0`)
   - **ECAM SD Auto-Page**: If `selectedSdPage !== null`, `effectiveSdPage = selectedSdPage`; else if active unacknowledged alert -> matching synoptic (`ENG` for fire, `ELEC` for gen1Fault, `HYD` for hydGreenLoPr, `BLEED` for bleed1Fault); else if `engMode === 'IGN/START'` -> `'ENG'`; else if `apu.starting` -> `'APU'`; else `'ENG'` (or `'ELEC'`/`'DOOR'` equivalent -> stick to the 6 spec pages: `'ENG' | 'BLEED' | 'ELEC' | 'HYD' | 'FUEL' | 'APU' | 'STS'`).


---

## 6. Presets, Preloaded Route & Required Vitest Suites

### 6.1 State Presets Matrix (`src/sim/presets.ts`)

| Subsystem / Field | `COLD_DARK` (`[ COLD & DARK ]`) | `APU_RUNNING` (`[ APU RUNNING ]`) | `READY_TAXI` (`[ READY FOR TAXI ]`) |
|---|---|---|---|
| **ELEC** | `bat1/2=false`, `extPwr=false` (`extPwrAvail=true`), `gen1/2=true` (switches armed, offline), `apuGen=true`, `busTie=true`, `duPowered=false` | `bat1/2=true`, `apuGen=true` (`apuGenOnline=true`), `gen1/2=true`, `busTie=true`, `ac1/ac2/acEss=true`, `duPowered=true` | `bat1/2=true`, `gen1/2=true` (`gen1Online=true`, `gen2Online=true`), `apuGen=false`, `busTie=true`, `duPowered=true` |
| **APU** | `masterSw=false`, `startPb=false`, `flapOpen=false`, `n=0`, `egt=15`, `avail=false` | `masterSw=true`, `flapOpen=true`, `n=100`, `egt=410`, `avail=true` | `masterSw=false`, `flapOpen=false`, `n=0`, `egt=15`, `avail=false` (APU shut down after start) |
| **FUEL** | `left=3200`, `center=1500`, `right=3200`, `fob=7900`; all 6 pumps `false`, `xFeed=false` | `3200/1500/3200` (`7900`); all 6 pumps `true`, `xFeed=false` | `3200/1500/3200` (`7900`); all 6 pumps `true`, `xFeed=false`, `eng1/2FuelAvail=true` |
| **BLEED** | `eng1/2Bleed=true`, `apuBleed=false`, `xBleed='AUTO'`, `pack1/2=true`, `left/rightDuctPsi=0` | `eng1/2Bleed=true`, `apuBleed=true`, `xBleed='AUTO'`, `pack1/2=true`, `left/rightDuctPsi=38` | `eng1/2Bleed=true`, `apuBleed=false`, `xBleed='AUTO'`, `pack1/2=true`, `left/rightDuctPsi=42` |
| **ENGINES** | `engMode='NORM'`, `master1/2=false`, `thrustLever='IDLE'`, `n1=0`, `n2=0`, `egt=15`, `ff=0`, `stabilized=false` | `engMode='NORM'`, `master1/2=false`, `thrustLever='IDLE'`, `n1=0`, `n2=0`, `egt=15`, `ff=0`, `stabilized=false` | `engMode='NORM'`, `master1/2=true`, `thrustLever='IDLE'`, `n1=19.5`, `n2=58.0`, `egt=410`, `ff=320`, `stabilized=true` |
| **HYD** | `eng1/2Pump=true`, `blueElecPump=true`, `yellowElecPump=false`, `ptu=true`, all PSI `= 0` | `eng1/2Pump=true`, `blueElecPump=true`, `ptu=true`, `greenPsi=0`, `bluePsi=3000`, `yellowPsi=0` | `eng1/2Pump=true`, `blueElecPump=true`, `ptu=true`, `greenPsi=3000`, `bluePsi=3000`, `yellowPsi=3000` |
| **ADIRS** | `ir1/2/3='OFF'`, `aligned=false`, `attValid=false`, `hdgValid=false` | `ir1/2/3='NAV'`, `alignRemaining=0`, `aligned=true`, `attValid=true`, `hdgValid=true`, `navValid=true` | `ir1/2/3='NAV'`, `alignRemaining=0`, `aligned=true`, `attValid=true`, `hdgValid=true`, `navValid=true` |
| **FLIGHT & FCU** | `onGround=true`, `ias=0`, `alt=240` (LEVC elev), `hdg=116` (RWY 12), `flaps=0`, `parkBrake=true`, `fcu`: `spd=250` (managed), `hdg=116` (managed), `alt=7000`, `fd=false` | Same position at LEVC RWY 12 (`alt=240`, `hdg=116`), `flaps=0`, `parkBrake=true`, `fd=true` | At LEVC RWY 12 (`alt=240`, `hdg=116`), `flaps=1`, `parkBrake=true` (releasing gives `T.O CONFIG NORMAL`), `fd=true`, `aThr=false` |
| **AUX LIGHTS/SIGNS** | `fltCtl` all `true`, `extLt` all `'OFF'`/`false`, `seatBelts=false`, `noSmoking='OFF'`, `emerExitLt='OFF'` | `beacon=false`, `navLogo=true`, `seatBelts=true`, `noSmoking='AUTO'`, `emerExitLt='ARM'` | `beacon=true`, `navLogo=true`, `strobe='AUTO'`, `nose='TAXI'`, `rwyTurnoff=true`, `seatBelts=true`, `noSmoking='AUTO'`, `emerExitLt='ARM'` |

### 6.2 Preloaded Route `LEVC -> CLS -> VILNA -> LEBL` (`SPEC.md:120`)
- **`LEVC`** (Valencia Manises, RWY 12): `lat: 39.4893`, `lon: -0.4816`, `altCstr: 240`
- **`CLS`** (Calles DVOR 117.55 MHz / Valencia TMA departure fix): `lat: 39.7200`, `lon: -0.9200` (or coastal NE departure point `lat: 39.8500, lon: -0.1500` — see Caveat 3), `altCstr: 6000`, `spdCstr: 250`
- **`VILNA`** (Enroute fix between Valencia & Barcelona TMA): `lat: 40.5800`, `lon: 0.8500` (smooth great-circle intermediate waypoint toward LEBL so ND `ARC`/`PLAN` draws a clean NE route line; see Caveat 3), `altCstr: 18000`
- **`LEBL`** (Barcelona-El Prat): `lat: 41.2971`, `lon: 2.0785`, `altCstr: 2000`, `spdCstr: 180`

### 6.3 Required Vitest Suites (`src/sim/__tests__/`)
1. **`coldStart.test.ts` (Mandatory — `SPEC.md:53,132`)**:
   - Loads `COLD_DARK` -> asserts all AC/DC buses false & `duPowered === false`.
   - Switches `bat1` + `bat2` ON -> asserts `dcBat === true`, `duPowered === false`, battery slowly drains over ticks.
   - Switches `ir1/2/3` to `NAV` + `apu.masterSw = true` -> ticks `2.0s` (`20` ticks) -> asserts `apu.flapOpen === true`.
   - Presses `apu.startPb` -> ticks `8.5s` (`85` ticks) -> asserts `apu.egt` peaked `> 580°C` and settled `~410°C`, `apu.n >= 95%`, `apu.avail === true`, `elec.apuGenOnline === true`, `elec.duPowered === true`, `adirs.attValid && adirs.hdgValid === true`.
   - Enables all 6 fuel pumps + `bleed.apuBleed = true` -> asserts `leftDuctPsi >= 38` and `rightDuctPsi >= 38` (via `xBleed === 'AUTO'`).
   - Sets `engMode = 'IGN/START'`, `master1 = true` -> ticks through `N2 = 22%` (`igniting === true`, `ff > 0`) -> peaks `EGT ~550°C` -> stabilizes (`n1 ≈ 19.5%`, `n2 ≈ 58%`, `egt ≈ 410°C`, `stabilized === true`, `elec.gen1Online === true`, `hyd.greenPsi === 3000`).
   - Repeats for `master2 = true` -> asserts `eng2.stabilized === true`, `elec.gen2Online === true`, `hyd.yellowPsi === 3000`.
   - Bonus kinematic check in test (or dedicated `flight.test.ts`): loads `READY_TAXI`, releases `parkBrake`, advances thrust to `TOGA` -> accelerates past `V1`/`VR`/`V2` -> lifts off (`onGround === false`) -> engages `AP1` + `A/THR` -> tracks FCU `SPD`/`HDG`/`ALT`.
2. **`failures.test.ts` (Mandatory — `SPEC.md:54,132`)**:
   - Starts from `READY_TAXI` (all systems nominal, 0 alerts).
   - **`ENG 1 FIRE`**: injects `eng1Fire = true` -> asserts `RED` alert `'ENG 1 FIRE'`, `masterWarn === true`, and exact 3 checklist items (`ENG 1 MASTER ... OFF`, `ENG 1 FIRE PB ... PUSH`, `AGENT 1 ... DISCH`). Performs `setEngMaster(1, false)` + 1 tick -> asserts item 1 removed/completed while items 2 & 3 remain. Opens guard + `pullFireHandle('eng1')` + 1 tick -> asserts item 2 removed, `squib1Armed === true`, ENG 1 isolated (`gen1Online === false`, `greenPsi` dropping). Calls `dischargeFireAgent('eng1', 1)` + 1 tick -> asserts item 3 removed & fire extinguished.
   - **`ELEC GEN 1 FAULT`**: injects `gen1Fault = true` -> asserts `AMBER` alert `'ELEC GEN 1 FAULT'` with `- GEN 1 ... OFF` and `busTie` keeps `AC 1` powered via `GEN 2`. Toggles `gen1` OFF -> asserts checklist line clears.
   - **`HYD G RSVR LO PR`**: injects `hydGreenLoPr = true` -> asserts `greenPsi < 500`, `AMBER` alert `'HYD G RSVR LO PR'` with `- ENG 1 PUMP ... OFF`. Toggles `eng1Pump` OFF -> asserts checklist line clears.
   - **`AIR ENG 1 BLEED FAULT`**: injects `bleed1Fault = true` -> asserts `AMBER` alert `'AIR ENG 1 BLEED FAULT'` with `- ENG 1 BLEED ... OFF`. Toggles `eng1Bleed` OFF -> asserts checklist line clears.
   - Verifies ECP `CLR` and `STS` behavior across active/resolved cautions.

---

## 7. Logic Chain

1. **Zero-React Store Boundary**: From `SPEC.md:33` (*"Importing React, DOM, or Canvas inside `src/sim/` is strictly forbidden"*) and `package.json:16` (`zustand@^5.1.0`), default `import { create } from 'zustand'` pulls in `react`'s `useSyncExternalStore`. Using `createStore` from `'zustand/vanilla'` in `src/sim/store.ts` (and consuming via `useStore(simStore, selector)` in `src/ui/`) guarantees 100% React-free `src/sim/`.
2. **No TypeScript `enum`s**: From `tsconfig.app.json:22` (`"erasableSyntaxOnly": true`), TypeScript 7 rejects `enum` syntax at build time (`npm run build` runs `tsc -b`). Therefore every discrete cockpit switch/mode in `types.ts` must be modeled with string/number literal unions.
3. **Complete Upfront `AircraftState` Prevents Phase 2–5 Breaking Refactors**: `SPEC.md` Section 5 introduces Overhead subpanels (`FLT CTL`, `EXT LT`, `SIGNS`, `ANTI ICE`, guarded `FireHandle` + `SQUIB`/`DISCH`), MainPanel (`FCU`, `EFIS`, `FMA`, `ECP CLR/STS`), and Pedestal (`Flaps`, `Speedbrake`, `ParkBrake`, 4-page `MCDU`). Including `fire`, `overheadAux`, `fcu`, `mcdu`, and `ecam` in Phase 1 `types.ts` and `store.ts` ensures Phases 2–5 are pure UI consumers without mutating `src/sim/` contracts.
4. **Causal Tick Ordering**: Executing `ADIRS -> FUEL -> APU -> BLEED -> ENGINES -> ELEC -> HYD -> FLIGHT -> ECAM` ensures pneumatic/fuel changes immediately drive engine spool/flameout, engine stabilization immediately brings `GEN 1/2` and `GREEN/YELLOW` EDP online, and `ECAM` evaluates a fully consistent snapshot at the end of each `0.1s` step.

---

## 8. Caveats

1. **`node_modules` Not Yet Installed**: Running `npm run test` currently fails with `vitest: not found` because `node_modules` has not been installed yet in `/home/antigravity/phillipfu96/A320Web`. Phase 1 implementers must run `npm ci` (or `npm install`) before running `npm run test` / `npm run build`.
2. **Fuel Pump Power During Battery-Only APU Start vs Engine Start**: On a real A320, main tank boost pumps are AC-powered while the APU has its own DC fuel pump. In our cold-start flow (`BAT 1+2 -> APU -> APU GEN online -> AC 1/2 powered -> Fuel Pumps ON -> Engine Start`), AC power is already online before engine start; however, `apuFuelAvail` MUST only require `fob > 0 && dcBat` (not main AC tank pumps) so APU can start from Cold & Dark on batteries alone (`SPEC.md:69,73`).
3. **Geographic Waypoint Nuance (`CLS` and `VILNA`)**: In Spanish AIP data, `LEVC` (`39.4893, -0.4816`) and `LEBL` (`41.2971, 2.0785`) lie SW-to-NE along the Mediterranean coast, whereas `CLS` (Calles DVOR, `~39.72, -0.92`) is slightly NW of Valencia and OpenNav's `VILNA` (`38.54, -0.82`) is south near Alicante (likely chosen by the spec author thinking of Vilanova/`VLA` near Barcelona). Placing `CLS` (`39.72, -0.92` or `39.75, -0.25`) and `VILNA` (`40.58, 0.85`, near Vinaròs/Vilanova corridor) produces a clean, progressive `LEVC -> CLS -> VILNA -> LEBL` polyline on the ND `ARC`/`PLAN` display without backtracking 180°.

---

## 9. Conclusion

`src/sim/` is completely specified and ready for Phase 1 implementation:
- Implement the 13 pure TypeScript modules listed in `SPEC.md:37-54` using literal union types (`erasableSyntaxOnly`-compliant) and `'zustand/vanilla'` (`createStore`) so `src/sim/` has zero React/DOM/Canvas imports.
- Implement the full `AircraftState` and `SimActions` contract in Section 4 so Phases 2–5 UI panels (`TopBar`, `OverheadPanel`, `MainPanel`, `PedestalPanel`) plug directly into `simStore` with zero breaking schema changes.
- Implement `coldStart.test.ts` and `failures.test.ts` (plus unit assertions for flight/MCDU/ADIRS) to serve as the deterministic Phase 1 verification gate.

---

## 10. Verification Method

1. **Install & Execute Headless Tests + Build + Lint**:
   ```bash
   npm ci
   npm run test
   npm run build
   npm run lint
   ```
2. **Verify Zero Forbidden Imports in `src/sim/`**:
   ```bash
   rg -n "from ['\"](react|react-dom)|window\.|document\.|HTMLCanvasElement|CanvasRenderingContext2D" src/sim/
   ```
   Expected result: **0 matches** (exit code 1 from `rg`).
3. **Inspect Spec Coverage**:
   - Confirm all 4 ECAM failure checklists in `src/sim/systems/ecam.ts` match `SPEC.md:97-100` verbatim (`ENG 1 FIRE`, `ELEC GEN 1 FAULT`, `HYD G RSVR LO PR`, `AIR ENG 1 BLEED FAULT`).
   - Confirm `coldStart.test.ts` and `failures.test.ts` deterministically pass using fixed `dt = 0.1` steps without `setTimeout` or real-time sleeps.
