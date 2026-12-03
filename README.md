# MiniA320 Web

Simulador web interactivo de sistemas y procedimientos del Airbus A320 (Cold & Dark hasta arranque de motores y operación básica), construido con **Vite + React + TypeScript + Zustand**.

## Arquitectura

- `src/sim/` — Simulación de sistemas en TypeScript puro + store en Zustand (sin dependencias de React/DOM).
- `src/ui/` — Interfaz de cabina estilo Airbus (`overhead/`, `mainpanel/`, `pedestal/`).
- [SPEC.md](./SPEC.md) — Especificación técnica y fases del proyecto.
- [PROGRESS.md](./PROGRESS.md) — Estado actual del desarrollo.

## Scripts

```bash
npm install
npm run dev      # Servidor de desarrollo
npm run test     # Tests unitarios (Vitest)
npm run build    # Type-check + build de producción
```
