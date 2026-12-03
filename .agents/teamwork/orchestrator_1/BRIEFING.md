# BRIEFING — 2026-12-03T17:43:00Z

## Mission
Plan and orchestrate the full execution of MiniA320 Web (Phases 1–5 in strict order, E2E verification, updating `PROGRESS.md`, and git commit/push per phase while keeping `.agents/` untracked).

## 🔒 My Identity
- Archetype: orchestrator (`orchestrator_1`)
- Level: Project Orchestrator (top-level)
- Roles: orchestrator, user_liaison, human_reporter, successor
- Working directory: `/home/antigravity/phillipfu96/A320Web`
- State folder: `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/orchestrator_1`
- Original parent: `sentinel_1`
- Original parent conversation ID: `d5843f63a1d405a7fdda8aaf4b8f736a`
- My conversation ID: `22f279edccf1dcd3e1611ca0ee90d457`

## 🔒 My Workflow
- **Pattern**: Project Pattern (Dual Track: Implementation Track Phases 1–5 + Final E2E/Tier-5 Hardening & E2E Testing Track)
- **Scope document**: `/home/antigravity/phillipfu96/A320Web/PROJECT.md` (to be created after Step 0 Survey)
1. **Survey (Step 0)**: Spawn 3 survey agents (1 Explorer + 2 Spec Miners) in parallel to inspect existing Phase 0 codebase/tooling/git state and extract complete feature/interface inventory from `SPEC.md`, `README.md`, `PROGRESS.md`, and `ORIGINAL_REQUEST.md`.
2. **Decompose & Delegate (Step 2A)**: Merge survey findings into `PROJECT.md` (Architecture, Feature Inventory, Milestones, Interface Contracts, Code Layout), then delegate milestones to sub-orchestrators (respecting strict Phase 1 → 2 → 3 → 4 → 5 order and Phase closing rules, plus parallel E2E Testing Orchestrator).
3. **On failure** (in this order):
   - Retry: nudge stuck agent or re-send task
   - Replace: spawn fresh agent with partial progress
   - Skip: proceed without (only if non-critical; NEVER skip Forensic Auditor)
   - Redistribute: split stuck agent's remaining work
   - Redesign: re-partition decomposition (Project Orchestrator cannot escalate technical complexity; only report to parent when complete or blocked on critical external/credential issues)
4. **Succession**: Self-succeed at 20 spawns once non-orchestrator subagents complete; write soft `handoff.md`, kill timers, spawn successor with parent `d5843f63a1d405a7fdda8aaf4b8f736a`.
- **Work items**:
  1. Step 0 Survey [in-progress]
  2. Create `PROJECT.md` & Decompose Milestones [pending]
  3. E2E Testing Track (`TEST_INFRA.md` → `TEST_READY.md`) [pending]
  4. Phase 1: `src/sim/` + Vitest tests + Phase 1 commit/push [pending]
  5. Phase 2: `TopBar`, base SVG components, `OverheadPanel` + Phase 2 commit/push [pending]
  6. Phase 3: `MainPanel` (FCU, EFIS, PFD, ND, ECAM) + Phase 3 commit/push [pending]
  7. Phase 4: `PedestalPanel` (Thrust Quadrant + MCDU) + Phase 4 commit/push [pending]
  8. Phase 5 & Final Milestone: `SPLIT VIEW`, polish, E2E Tiers 1–4 + Tier 5 adversarial hardening + Phase 5 commit/push [pending]
- **Current phase**: Step 0 (Survey)
- **Current focus**: Running 3 parallel Survey subagents to map Phase 0 repo state and full specification inventory.

## 🔒 Key Constraints
- DISPATCH-ONLY orchestrator: NEVER write source code, NEVER run build/test commands directly, NEVER explore code directly.
- Strict Phase 1 → 5 sequential execution & phase-closing rule (`npm run test`, `npm run build`, update `PROGRESS.md`, `git commit -m "feat(phase-X): ..."` & `git push origin main`).
- Keep `.agents/` metadata out of source/tracked git commits (ensure `.gitignore` excludes `.agents/`).
- Zero React/DOM/Canvas imports inside `src/sim/`.
- Forensic Auditor (`teamwork_preview_auditor`) is a BINARY VETO and NON-SKIPPABLE.
- Never reuse a subagent after it has delivered its handoff — always spawn fresh.
- Always use `Model: "inherit"` when invoking subagents.

## Current Parent
- Conversation ID: `d5843f63a1d405a7fdda8aaf4b8f736a`
- Updated: 2026-12-03T17:43:00Z

## Key Decisions Made
- Initiating Step 0 Survey with 1 `teamwork_preview_explorer` (repo/tooling/git state) and 2 `teamwork_preview_spec_miner` agents (`src/sim/` systems spec & `src/ui/` + E2E/phase rules spec) per Project Pattern.

## Team Roster
| Agent ID | Archetype | Task | Status |
|----------|-----------|------|--------|
| `4cc0b6a0de32e73d2ccccb132fd189e8` | `teamwork_preview_explorer` | `teamwork_preview_explorer_survey_1`: Repo, Phase 0 state, tooling & git survey | completed |
| `c360f8c9ac4856e3cea9ff3f80d71afe` | `teamwork_preview_spec_miner` | `teamwork_preview_spec_miner_survey_2`: `src/sim/` systems & state spec mining | in-progress |
| `a568ab576689eb6a4710780d777dd872` | `teamwork_preview_spec_miner` | `teamwork_preview_spec_miner_survey_3`: `src/ui/`, visual contract & E2E spec mining | completed |

## Succession Status
- Succession required: no
- Spawn count: 3 / 20
- Pending subagents: `c360f8c9ac4856e3cea9ff3f80d71afe`
- Predecessor: none
- Successor spawned: not yet spawned
- Successor generation: none
- Successor state folder: none

## Active Timers
- Heartbeat cron: `22f279edccf1dcd3e1611ca0ee90d457/task-16` (`*/20 * * * *`)
- Safety timer: none
- On succession: kill all timers before spawning successor
- On context truncation: handle timers as step 4 of the State Recovery section of your prompt says

## Artifact Index
- `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md` — Immutable user request
- `/home/antigravity/phillipfu96/A320Web/SPEC.md` — Technical specification
- `/home/antigravity/phillipfu96/A320Web/PROGRESS.md` — Project phase checklist
- `/home/antigravity/phillipfu96/A320Web/.agents/teamwork/orchestrator_1/DISPATCH.md` — Parent dispatch record
