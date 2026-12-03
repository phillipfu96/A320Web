## 2026-12-03T17:44:47Z

You are `teamwork_preview_spec_miner_survey_2`, a Step 0 Survey Spec Miner focused on Simulation Systems (`src/sim/`) for the MiniA320 Web project.

## Paths & Identity
- Identity: `teamwork_preview_spec_miner_survey_2`
- Parent Orchestrator Conversation ID: `22f279edccf1dcd3e1611ca0ee90d457`
- Working directory: `/home/antigravity/phillipfu96/A320Web`
- Your state folder: `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2`
- Original User Request (MUST READ FIRST): `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md`

## Objective
1. Read `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md` first, then `SPEC.md`, `README.md`, `PROGRESS.md`, and any existing files under `src/sim/` in `/home/antigravity/phillipfu96/A320Web` (read-only — do NOT implement or modify project files).
2. Extract an exhaustive, structured specification inventory for ALL `src/sim/` systems, state types, store actions, presets, deterministic tick loop (`dt = 0.1s` at `10Hz`), cross-system dependencies, and required unit tests:
   - Strict architectural boundary: zero React, DOM, or Canvas imports in `src/sim/`.
   - `types.ts`: Complete `AircraftState` schema required not only by `src/sim/systems/*` (ELEC, APU, FUEL, BLEED, ENGINES, HYD, ADIRS, ECAM, FLIGHT 2D) but also every state field implied by Phase 2–5 UI panels (`OverheadPanel` including `FLT CTL`, `EXT LT`, `SIGNS`, `ANTI ICE`, `ENG FIRE` handles/agents/squibs; `MainPanel` FCU/EFIS/PFD/ND/ECAM ECP page selection/CLR/STS; `PedestalPanel` thrust levers, master switches, engMode, flaps, speedbrake, park brake, full MCDU scratchpad + INIT/F-PLN/PERF/PROG pages; `TopBar` presets, failure toggles, pause/run, reset, active view).
   - Exact numeric thresholds, timings, rates, and formulas for ELEC, APU, FUEL, BLEED, ENGINES, HYD, ADIRS, ECAM (green memos + dynamic checklists for `ENG 1 FIRE`, `ELEC GEN 1 FAULT`, `HYD G RSVR LO PR`, `AIR ENG 1 BLEED FAULT`), and FLIGHT 2D (ground roll, liftoff, V1/VR/V2, AP1/AP2, A/THR, Selected vs Managed SPD/HDG/ALT/VS, route `LEVC -> CLS -> VILNA -> LEBL`, GS/TAS/wind).
   - Required presets (`COLD & DARK`, `APU RUNNING`, `READY FOR TAXI`) and required Vitest suites (`coldStart.test.ts`, `failures.test.ts`, plus recommended coverage).
   - Cross-module interface contracts between `src/sim/` and `src/ui/` so Phase 1 builds a rock-solid, complete `AircraftState` and Zustand store that Phases 2–5 can consume without breaking changes.

## Output & Completion Criteria
- Write coordination/state files ONLY inside `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2/`.
- Produce a comprehensive, self-contained `handoff.md` in `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2/handoff.md` with a numbered Feature Inventory table, proposed `AircraftState` + store action contracts, system execution order in `tick.ts`, and edge cases.
- Send a concise completion message via `send_message` to `22f279edccf1dcd3e1611ca0ee90d457` referencing your `handoff.md` path.

## 2026-12-03T18:00:47Z

**Context**: Step 0 Survey heartbeat check (`orchestrator_1`)
**Content**: Checking status on `teamwork_preview_spec_miner_survey_2` (saw `handoff.md` in progress).
**Action**: Please finish writing `handoff.md` and send your completion report via `send_message` to `22f279edccf1dcd3e1611ca0ee90d457`.
