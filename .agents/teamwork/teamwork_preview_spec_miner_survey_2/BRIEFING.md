# BRIEFING — 2026-12-03T18:01:00Z

## Mission
Mine and document the complete specification inventory, `AircraftState` schema, store actions, system thresholds/formulas, execution order, presets, edge cases, and test requirements for `src/sim/` in MiniA320 Web.

## 🔒 My Identity
- Archetype: Specification Miner / Teamwork Specialist
- Roles: Step 0 Survey Spec Miner (`teamwork_preview_spec_miner_survey_2`)
- Working directory: `/home/antigravity/phillipfu96/A320Web`
- State folder: `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2`
- Original parent: `22f279edccf1dcd3e1611ca0ee90d457`
- Milestone: Step 0 Survey — Simulation Systems (`src/sim/`)

## 🔒 Key Constraints
- Read-only on project files — NEVER implement or modify project files outside `.agents/teamwork/teamwork_preview_spec_miner_survey_2/`.
- Strict `src/sim/` boundary: zero React, DOM, or Canvas imports in `src/sim/`.
- Enumerate complete `AircraftState` schema covering both `src/sim/systems/*` and all Phase 2–5 UI controls/displays.
- Document exact numeric thresholds, timings, rates, formulas, presets, execution order in `tick.ts`, cross-module contracts, and Vitest test suites.

## Current Parent
- Conversation ID: `22f279edccf1dcd3e1611ca0ee90d457`
- Updated: 2026-12-03T18:01:00Z

## Loaded Skills
- None specified in dispatch message.

## Task Summary
- **What to build**: Comprehensive specification survey handoff report (`handoff.md`) for `src/sim/`.
- **Success criteria**: Numbered Feature Inventory table, Edge Cases table, complete `AircraftState` + Zustand store action contracts, `tick.ts` execution order, exact thresholds/formulas, presets, and test inventory.
- **Interface contracts**: `/home/antigravity/phillipfu96/A320Web/SPEC.md`
- **Code layout**: `/home/antigravity/phillipfu96/A320Web/SPEC.md`

## Key Decisions Made
- Completed full read-only survey of `ORIGINAL_REQUEST.md`, `SPEC.md`, `README.md`, `PROGRESS.md`, `package.json`, `tsconfig*.json`, `vitest.config.ts`, `.oxlintrc.json`, `vite.config.ts`, and `src/sim/__tests__/smoke.test.ts`.
- Identified critical build/architecture constraints: `erasableSyntaxOnly: true` forbids TS `enum`s; `zustand/vanilla` (`createStore`) avoids transitive `'react'` import inside `src/sim/store.ts`; `node_modules` requires `npm ci` before running Vitest.
- Designed unified `AircraftState` & `SimActions` covering all Phase 1–5 panels and documented deterministic `tick.ts` execution order (`ADIRS -> FUEL -> APU -> BLEED -> ENGINES -> ELEC -> HYD -> FLIGHT -> ECAM`).

## Artifact Index
- `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2/DISPATCH.md` — Dispatch message record
- `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2/BRIEFING.md` — Persistent working memory
- `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2/progress.md` — Liveness heartbeat
- `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_2/handoff.md` — Complete 5-component + Spec Miner handoff report
