## 2026-12-03T17:44:47Z

You are `teamwork_preview_spec_miner_survey_3`, a Step 0 Survey Spec Miner focused on Cockpit UI, Visual Contract, E2E Testability, and Phase Delivery Rules (`src/ui/` & Phases 1–5) for the MiniA320 Web project.

## Paths & Identity
- Identity: `teamwork_preview_spec_miner_survey_3`
- Parent Orchestrator Conversation ID: `22f279edccf1dcd3e1611ca0ee90d457`
- Working directory: `/home/antigravity/phillipfu96/A320Web`
- Your state folder: `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_3`
- Original User Request (MUST READ FIRST): `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md`

## Objective
1. Read `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md` first, then `SPEC.md`, `README.md`, `PROGRESS.md`, and any existing files under `src/ui/` or `src/` in `/home/antigravity/phillipfu96/A320Web` (read-only — do NOT implement or modify project files).
2. Extract an exhaustive, structured specification inventory for ALL UI components, visual/interaction contracts, E2E test surface, and phase delivery rules:
   - Visual & Interaction Contract: `100vw x 100vh` direct-to-cockpit layout, zero SaaS tropes (no sidebars, no `box-shadow` cards, no modern rounded corners, no decorative gradients, no welcome modals, no long prose), exact Airbus hex palette (`#4d5b68`, `#3c4854`, `#1e242b`, `#11151a`, `#05070a`, ARINC 429 colors `#00ff41`, `#00e5ff`, `#ffaa00`, `#ff2a2a`, `#ff44ff`, `#f0f4f8`), typography (`JetBrains Mono`, `Consolas`, `monospace`, condensed UPPERCASE labels with `letter-spacing: 0.05em`), DU dark/black power rule when unpowered.
   - `TopBar.tsx` (36px height, `#11151a` bg, `#2b3440` bottom border): all 4 view buttons, 3 presets, 4 failure toggles with red active indicators, `SIM 10Hz` indicator, `PAUSE/RUN`, `RESET`.
   - Base components (`KorryButton.tsx` with independent top/bottom halves + 2-click flip guard, `RotarySelector.tsx` 2/3-position left/right click, `FireHandle.tsx` illuminated red handle + guard + AGENT 1/2 SQUIB/DISCH).
   - Phase 2 `OverheadPanel.tsx` + 3-column SVG subpanels with white flow lines (`ADIRS`, `FLT CTL`, `EXT LT`, `ENG FIRE`, `HYD`, `FUEL`, `ELEC`, `AIR COND / BLEED`, `APU`, `SIGNS`, `ANTI ICE`).
   - Phase 3 `MainPanel.tsx`: `FCU.tsx` + EFIS (7-segment windows, Managed `---` + dot vs Selected push/pull, wheel/click knobs, AP1/AP2/A/THR/LOC/APPR/EXPED, EFIS range 10–320 NM, ARC/NAV/PLAN, WPT/ARPT/CSTR), `PFDCanvas.tsx` (60 FPS Canvas 2D, horizon, pitch ladder, IAS tape + V1/VR/V2 bugs, ALT tape + VSI, HDG tape, 5-col FMA, red ATT/HDG flags when ADIRS unaligned), `NDCanvas.tsx` (ARC/NAV/PLAN, green route `LEVC -> CLS -> VILNA -> LEBL`, cyan HDG vector, wind, GS/TAS), `ECAM.tsx` (E/WD arcs N1/EGT/N2/FF, Flaps/Slats, FOB, memos/checklists + SD synoptics ENG/BLEED/ELEC/HYD/FUEL/APU + ECP buttons ENG/BLEED/ELEC/HYD/FUEL/APU/CLR/STS).
   - Phase 4 `PedestalPanel.tsx`: `ThrustQuadrant.tsx` (detents REV/IDLE/CL/FLX/TOGA, ENG MASTER 1/2, ENG MODE, FLAPS 0..FULL, SPEEDBRAKE, PARK BRK) + `MCDU.tsx` (14x24 CRT, LSK 1L–6L/1R–6R, full alphanumeric keypad, scratchpad, INIT/F-PLN/PERF/PROG pages).
   - Phase 5 `SPLIT VIEW`, viewport responsiveness polish, and Phase Closing Rules (`npm run test`, `npm run build`, `PROGRESS.md` update, `git commit -m "feat(phase-X): ..."` + `git push origin main`, `.agents/` untracked).
   - Recommend clear, stable DOM/data-testid/accessibility contracts for opaque-box E2E testing across views, buttons, displays, Canvas readouts/ARIA attributes, and MCDU lines so the independent E2E Testing Track and Implementation Track share unambiguous user-facing selectors/entry points in `PROJECT.md`.

## Output & Completion Criteria
- Write coordination/state files ONLY inside `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_3/`.
- Produce a comprehensive, self-contained `handoff.md` in `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/teamwork_preview_spec_miner_survey_3/handoff.md` with a numbered UI Feature Inventory table, component prop/selector contracts, DU power rules, and phase closing checklist.
- Send a concise completion message via `send_message` to `22f279edccf1dcd3e1611ca0ee90d457` referencing your `handoff.md` path.
