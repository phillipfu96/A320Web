# Original User Request

## Initial Request — 2026-12-03T17:41:05Z
start with the project

Earlier context from this conversation:
> User: "Read the project description and confirm you understand the goals of this project"
> Assistant: "I have read README.md (/home/antigravity/phillipfu96/A320Web/README.md), SPEC.md (/home/antigravity/phillipfu96/A320Web/SPEC.md), and PROGRESS.md (/home/antigravity/phillipfu96/A320Web/PROGRESS.md), and I confirm I understand the goals and constraints of MiniA320 Web:
> 1. Product Goal: Build a pure 2D, interactive Airbus A320 cockpit systems and procedures trainer (Vite + React + TypeScript + Zustand) for static hosting, covering Cold & Dark startup, APU/CFM56-5B engine start, dynamic ECAM failure management, FCU/EFIS/MCDU operation, and a responsive 2D kinematic flight model.
> 2. Visual & Interaction Contract: Direct-to-cockpit 100vw x 100vh viewport layout with a single fixed 36px top bar... Authentic Airbus cockpit styling...
> 3. Strict Architecture Separation: src/sim/ contains pure, deterministic TypeScript simulation logic (dt = 0.1s at 10Hz) and the Zustand store with zero React, DOM, or Canvas imports, fully testable in Node/Vitest... src/ui/ renders the 2D cockpit...
> 4. Phased Delivery & Verification (Phases 1–5): Currently at Phase 0 complete (PROGRESS.md). Execute Phases 1 through 5 in strict order, closing each phase only after npm run test and npm run build pass with zero errors, updating PROGRESS.md, and committing/pushing feat(phase-X): ... to main."
> User also included `/goal` and `/plan` alongside `/teamwork` ("/goal  /plan /teamwork  start with the project"). Repository path: `/home/antigravity/phillipfu96/A320Web`.
