# MiniA320 Web — Especificación Técnica (`SPEC.md`)

Simulador web interactivo de procedimientos y sistemas esenciales del Airbus A320 (cold & dark hasta arranque de motores y controles básicos), construido con Vite, React, TypeScript y Zustand.

---

## Arquitectura en 2 Capas

La separación estricta entre simulación y presentación garantiza determinismo, testabilidad y fidelidad de sistemas:

### 1. Capa de Simulación (`src/sim/`)
- **TypeScript puro + Zustand**: toda la lógica de sistemas (eléctrico, APU, neumático, combustible, motores, ECAM/alertas) vive en módulos puros de TypeScript con un store central en Zustand.
- **Cero dependencias de React o del DOM**: los sistemas se actualizan mediante un bucle determinista `tick(dt)` y acciones explícitas de cabina (pulsadores Korry, selectores rotativos, palancas).
- **Testabilidad total**: cada subsistema y transición de estado cuenta con tests unitarios en `src/sim/__tests__/` ejecutados con Vitest.

### 2. Capa de Interfaz (`src/ui/`)
- **Estética de cabina Airbus**: paneles en gris-azul Airbus (`#4d5b68`), biseles oscuros (`#1e242b`), anunciadores Korry (blanco/ámbar/azul/verde), tipografía técnica monoespaciada y renderizado SVG/Canvas para instrumentos y pantallas ECAM/PFD.
- **Sin estética SaaS**: sin tarjetas genéricas, sombras difusas, bordes redondeados excesivos ni menús de dashboard.
- **Estructura por zonas de cabina**:
  - `src/ui/overhead/`: paneles superiores (ELEC, APU, FUEL, AIR/BLEED, ADRS, EXT LT).
  - `src/ui/mainpanel/`: pantallas principales (PFD, ND, E/WD, SD) y alertas Master Caution / Master Warning.
  - `src/ui/pedestal/`: controles de arranque de motores (ENG MASTER 1/2, ENG MODE), Thrust Levers y radios/ECAM Control Panel.

---

## Fases de Desarrollo

- **Fase 0 — Setup base**: Vite + React + TypeScript, Zustand, Vitest (`jsdom`), GitHub Pages CI/CD y estructura de carpetas.
- **Fase 1 — Sistema Eléctrico y APU**: Baterías (BAT 1/2), External Power (EXT PWR), buses DC/AC, arranque y disponibilidad de APU (MASTER SW, START, APU GEN) + panel Overhead correspondiente.
- **Fase 2 — Combustible, Neumática y Arranque de Motores**: Bombas de combustible (TK PUMPS), APU BLEED, X-BLEED, ENG MODE selector y ENG MASTER 1/2 con secuencia realista de N2, IGN, flujo de combustible, EGT y N1.
- **Fase 3 — Pantallas ECAM (E/WD y SD) y Alertas**: Renderizado SVG/Canvas del Engine/Warning Display (E/WD), páginas del System Display (ELEC, APU, BLEED, ENG, FUEL) y lógica básica de Master Caution / Warning.
- **Fase 4 — Pedestal, Empuje y Vuelo Básico**: Palancas de empuje (IDLE, CL, FLX/MCT, TOGA), FCU básico y PFD simplificado.
- **Fase 5 — Procedimientos Guiados y Pulido**: Checklist interactiva Cold & Dark -> Engine Start, audio sintético opcional (Web Audio API para clics Korry, APU y motores) y optimización visual/responsive.
