# MiniA320 Web

Interactive 2D Airbus A320 cockpit systems and procedures simulator (Cold & Dark through engine start, ECAM failure management, and FCU/MCDU operation), built with **Vite + React + TypeScript + Zustand**.

## Architecture

- `src/sim/` — Pure TypeScript systems simulation + Zustand store (zero React/DOM dependencies, 100% testable in Node/Vitest).
- `src/ui/` — Authentic Airbus-style 2D cockpit UI (`overhead/`, `mainpanel/`, `pedestal/`).
- [SPEC.md](./SPEC.md) — Full technical specification and development phases.
- [PROGRESS.md](./PROGRESS.md) — Current build progress.

## Scripts

```bash
npm install
npm run dev      # Development server
npm run test     # Unit tests (Vitest)
npm run build    # Type-check + production build
```
