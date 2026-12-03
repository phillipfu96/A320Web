# MiniA320 Web — Especificación Técnica (`SPEC.md`)

## 1. Visión del Producto
**MiniA320 Web** es un simulador de cabina de Airbus A320 en **2D puro** para web estática (GitHub Pages), inspirado en *A320 Sim* (Choose My Electric).
- **Qué SÍ es:** Un entrenador interactivo de sistemas, flujos de cabina (*Cold & Dark*, arranque APU/motores, gestión de fallos ECAM, operación del FCU/MCDU) con simplificaciones inteligentes en el modelo de vuelo para que sea divertido y ágil en 2D.
- **Qué NO es:** No tiene mundo 3D, no es un dashboard moderno ni una app SaaS. Nada de sidebars, tarjetas con `box-shadow`, bordes redondeados modernos, gradientes decorativos, modales de bienvenida ni textos explicativos largos.

---

## 2. Contrato Visual y de Interacción (Innegociable)
- **Arranque directo a cabina:** Al cargar la URL, el usuario ve inmediatamente los paneles del A320 ocupando el 100% del viewport (`100vw x 100vh`, sin scroll innecesario).
- **Paleta Airbus auténtica:**
  - Fondo de paneles: `#4d5b68` (principal) y `#3c4854` (subpaneles/marcos internos).
  - Chasis/biseles: `#1e242b` y `#11151a`.
  - Pantallas CRT/LCD (PFD, ND, E/WD, SD, MCDU): `#05070a`.
  - Colores ARINC 429 en pantallas:
    - Verde `#00ff41` (normal/activo)
    - Cian `#00e5ff` (seleccionado/armado)
    - Ámbar `#ffaa00` (precaución/fallo)
    - Rojo `#ff2a2a` (alarma crítica)
    - Magenta `#ff44ff` (restricciones/managed)
    - Blanco `#f0f4f8` (etiquetas/escalas)
  - Tipografía: Monoespaciada técnica (`JetBrains Mono`, `Consolas`, `monospace`), etiquetas de panel en MAYÚSCULAS condensadas (`letter-spacing: 0.05em`).
- **Barra superior única (36px fija, fondo `#11151a`, borde inferior `#2b3440`):**
  - **Vistas:** `[ OVERHEAD ]` `[ MAIN PANEL ]` `[ PEDESTAL & MCDU ]` `[ SPLIT VIEW ]`
  - **Presets de estado:** `[ COLD & DARK ]` `[ APU RUNNING ]` `[ READY FOR TAXI ]`
  - **Inyector de fallos (toggles con indicador rojo si activos):** `[ ENG 1 FIRE ]` `[ GEN 1 FAULT ]` `[ HYD G LO PR ]` `[ BLEED 1 FAULT ]`
  - **Control de sim:** Indicador `SIM 10Hz`, botón `[ PAUSE/RUN ]` y `[ RESET ]`.

---

## 3. Arquitectura de Carpetas y Separación Estricta
Prohibido importar React, DOM o Canvas dentro de `src/sim/`. Todo el avión debe poder ejecutarse y testearse en Node/Vitest sin interfaz gráfica.

```text
src/
├── sim/
│   ├── types.ts              # Estado tipado estricto del A320 (AircraftState)
│   ├── store.ts              # Zustand store + acciones de usuario (toggleSwitch, setDetent, mcduKey...)
│   ├── presets.ts            # Cold & Dark, APU Running, Ready for Taxi
│   ├── tick.ts               # Bucle determinista (dt = 0.1s a 10Hz) que llama a cada sistema
│   ├── systems/
│   │   ├── elec.ts           # Buses AC/DC, baterías, generadores, EXT PWR
│   │   ├── apu.ts            # Secuencia de arranque/parada APU
│   │   ├── fuel.ts           # Tanques, bombas, consumo, X-FEED
│   │   ├── bleed.ts          # Neumática, presión de conductos, packs
│   │   ├── engines.ts        # CFM56-5B (N1, N2, EGT, FF, ignición, empuje)
│   │   ├── hyd.ts            # Green, Blue, Yellow (PSI)
│   │   ├── adirs.ts          # Alineación IR 1/2/3
│   │   ├── ecam.ts           # Evaluador de memos verdes y alertas ámbar/rojas + acciones
│   │   └── flight.ts         # Cinemática 2D simplificada (IAS, ALT, HDG, VS, lat/lon)
│   └── __tests__/
│       ├── coldStart.test.ts # Flujo completo Cold & Dark -> motores estables
│       └── failures.test.ts  # Inyección y resolución de fallos ECAM
└── ui/
    ├── components/           # KorryButton.tsx, RotarySelector.tsx, FireHandle.tsx, TopBar.tsx
    ├── overhead/             # OverheadPanel.tsx + subpaneles SVG
    ├── mainpanel/            # MainPanel.tsx, FCU.tsx, PFDCanvas.tsx, NDCanvas.tsx, ECAM.tsx
    └── pedestal/             # PedestalPanel.tsx, ThrustQuadrant.tsx, MCDU.tsx
```

---

## 4. Especificación Detallada de Sistemas (`src/sim/`)

- **ELEC (`elec.ts`):**
  - Switches: `bat1`, `bat2`, `extPwr` (disponible en tierra), `gen1`, `gen2`, `apuGen`, `busTie`, `acEssFeed`.
  - Buses calculados: `dcBat`, `dcEss`, `ac1`, `ac2`, `acEss`.
  - Regla de pantallas: Sin `acEss` o `ac1`/`ac2`, las DUs (PFD, ND, E/WD, SD, MCDU) se muestran apagadas (negras). Con solo `BAT 1+2` en tierra, alimenta `dcBat` (28V) y permite arrancar el APU; las baterías se descargan lentamente si no entra `EXT PWR`, `APU GEN` o `GEN 1/2`.

- **APU (`apu.ts`):**
  - Switches: `masterSw`, `startPb`.
  - Secuencia: Al pulsar `masterSw`, el flap de admisión tarda 2s en abrir (`flapOpen = true`). Al pulsar `startPb` (con `bat1+bat2` y `flapOpen`), `N%` sube de 0 a 100% en ~8s, `EGT` sube hasta ~620°C y baja a ~410°C. Al superar 95%, `avail = true` (luz verde `AVAIL` en el botón `START`) y habilita `APU GEN` y `APU BLEED`.

- **FUEL (`fuel.ts`):**
  - Tanques: `left` (3200 kg), `center` (1500 kg), `right` (3200 kg). Bombas: `lTk1`, `lTk2`, `ctrTk1`, `ctrTk2`, `rTk1`, `rTk2`, `xFeed`.
  - Consumo proporcional al empuje de cada motor. Si no hay ninguna bomba alimentando el lado del motor, este sufre flameout.

- **BLEED (`bleed.ts`):**
  - Switches: `eng1Bleed`, `eng2Bleed`, `apuBleed`, `xBleed` (`SHUT`/`AUTO`/`OPEN`), `pack1`, `pack2`.
  - Presión de conducto (PSI): `APU BLEED` suministra ~38 PSI. Para arrancar un motor se requieren al menos 25 PSI en su lado del ducto (si `APU BLEED` está ON, alimenta ambos lados con `xBleed` en `AUTO`).

- **ENGINES (`engines.ts`):**
  - Controles: `engMode` (`CRANK` / `NORM` / `IGN/START`), `master1`, `master2`, `thrustLever1/2` (`REV`, `IDLE`, `CL`, `FLX`, `TOGA`).
  - Secuencia de arranque: Con `engMode === 'IGN/START'`, presión bleed `>= 25 PSI` y bomba de combustible activa, al poner `master1 = true`: `N2` sube de 0 a 22% -> entra ignición y flujo de combustible (`FF`) -> `EGT` sube a ~550°C y estabiliza en ~410°C, `N1` estabiliza en ~19.5%, `N2` en ~58%. Al estabilizar, `GEN 1` entra en línea automáticamente si su switch está ON.

- **HYD (`hyd.ts`):**
  - Circuitos `GREEN` (EDP del motor 1), `BLUE` (bomba eléctrica si hay AC), `YELLOW` (EDP del motor 2 o bomba eléctrica). Presión nominal: 3000 PSI. Fallo `HYD G LO PR` cae la presión de Green a `< 500 PSI`.

- **ADIRS (`adirs.ts`):**
  - Selectores `ir1`, `ir2`, `ir3` (`OFF` / `NAV` / `ATT`). Al pasar a `NAV`, alinean en 5 segundos (simulado rápido). Mientras no estén alineados, PFD y ND muestran banderas rojas `ATT` y `HDG`.

- **ECAM (`ecam.ts`):**
  - Evalúa el estado en cada tick y genera:
    - Memos verdes (ej. `APU AVAIL`, `APU BLEED`, `PARK BRK`, `T.O CONFIG NORMAL`).
    - Alertas ámbar/rojas con checklist dinámico:
      - `ENG 1 FIRE` (rojo): muestra `- ENG 1 MASTER ... OFF`, `- ENG 1 FIRE PB ... PUSH`, `- AGENT 1 ... DISCH`. Cada línea desaparece automáticamente cuando el usuario ejecuta esa acción en cabina.
      - `ELEC GEN 1 FAULT` (ámbar): muestra `- GEN 1 ... OFF`. Desaparece al pulsar `GEN 1` a OFF.
      - `HYD G RSVR LO PR` (ámbar): muestra `- ENG 1 PUMP ... OFF`.
      - `AIR ENG 1 BLEED FAULT` (ámbar): muestra `- ENG 1 BLEED ... OFF`.

- **FLIGHT 2D (`flight.ts`):**
  - Modelo cinemático simplificado para que FCU, PFD y ND tengan vida real: los Thrust Levers aceleran el avión; si el usuario pone `READY FOR TAXI` o avanza gases a `TOGA`/`FLX`, puede despegar, activar `AP1` + `A/THR`, y el avión sigue la velocidad, rumbo y altitud seleccionados en el FCU.

---

## 5. Especificación de Interfaz (`src/ui/`)

- **Componentes base (`src/ui/components/`):**
  - `<KorryButton />`: Botón cuadrado SVG estilo Airbus con dos mitades iluminadas independientes (superior: `FAULT` ámbar; inferior: `OFF` blanco, `ON` azul o `AVAIL` verde) y opción de guarda abatible clicable (primer clic abre guarda, segundo clic pulsa botón).
  - `<RotarySelector />`: Selector rotativo de 2 o 3 posiciones (clic izquierdo/derecho rota).
  - `<FireHandle />`: Maneta roja iluminada con guarda transparente abatible + botones `AGENT 1` / `AGENT 2` con luces `SQUIB` / `DISCH`.

- **Overhead (`src/ui/overhead/`):**
  - Distribuido en 3 columnas clásicas del A320 con líneas blancas de flujo: Izquierda (`ADIRS`, `FLT CTL`, `EXT LT`), Centro (`ENG FIRE`, `HYD`, `FUEL`, `ELEC`, `AIR COND / BLEED`, `APU`), Derecha (`SIGNS`, `ANTI ICE`).

- **Main Panel (`src/ui/mainpanel/`):**
  - **FCU + EFIS:** Ventanas con tipografía 7-segmentos ámbar (`SPD`, `HDG`, `ALT`, `V/S`), perillas con rueda del ratón/clic y botón push/pull para alternar Managed (`---` + punto ámbar) y Selected. Botones `AP1`, `AP2`, `A/THR`, `LOC`, `APPR`, `EXPED`. EFIS con rango (`10-320 NM`), modo (`ARC`/`NAV`/`PLAN`) y filtros (`WPT`, `ARPT`, `CSTR`).
  - **PFD (Canvas 2D a 60 FPS):** Horizonte artificial azul/marrón con escala de pitch, cinta de velocidad (IAS) con bugs `V1`/`VR`/`V2`, cinta de altitud + VSI, cinta de rumbo inferior y FMA de 5 columnas arriba.
  - **ND (Canvas 2D):** Modos `ARC` y `PLAN`, ruta precargada `LEVC -> CLS -> VILNA -> LEBL` en verde, vector de rumbo seleccionado en cian, indicador de viento y velocidad `GS`/`TAS`.
  - **ECAM (E/WD + SD + ECP):** Arriba E/WD con arcos SVG/Canvas de `N1`, `EGT`, `N2`, `FF`, indicador de Flaps/Slats, FOB y bloque inferior de mensajes ECAM. Abajo System Display (SD) con sinópticos vivos (`ENG`, `BLEED`, `ELEC`, `HYD`, `FUEL`, `APU`) controlados por el panel de botones ECP (`ENG`, `BLEED`, `ELEC`, `HYD`, `FUEL`, `APU`, `CLR`, `STS`).

- **Pedestal & MCDU (`src/ui/pedestal/`):**
  - **Thrust Quadrant:** Palancas interactivas con detents (`REV`, `IDLE`, `CL`, `FLX`, `TOGA`), switches `ENG MASTER 1/2`, selector `ENG MODE`, `FLAPS` (`0`, `1`, `2`, `3`, `FULL`), `SPEEDBRAKE` y `PARKING BRAKE`.
  - **MCDU:** Pantalla CRT de 14 líneas x 24 columnas con teclas LSK (`1L-6L`, `1R-6R`), teclado alfanumérico completo, scratchpad funcional y páginas operativas: `INIT` (`FROM/TO`, `FLT NBR`, `CI`, `CRZ FL`), `F-PLN` (lista de waypoints editables), `PERF` (`V1`, `VR`, `V2`, `FLAPS/THS`) y `PROG`.

---

## 6. Plan de Fases y Oráculo de Verificación

Ejecutar en orden estricto:
1. **Fase 1:** `src/sim/` completo + tests Vitest (`coldStart.test.ts` y `failures.test.ts`).
2. **Fase 2:** `TopBar`, componentes SVG base y `OverheadPanel`.
3. **Fase 3:** `MainPanel` (FCU, EFIS, PFD, ND, ECAM E/WD + SD + ECP).
4. **Fase 4:** `PedestalPanel` (Thrust Quadrant + MCDU funcional).
5. **Fase 5:** `SPLIT VIEW`, pulido de responsividad, verificación integral y push final.

**Regla de cierre de cada fase:**
1. Ejecutar `npm run test` y `npm run build` hasta que ambos pasen con 0 errores.
2. Actualizar `PROGRESS.md` marcando la fase completada y resumiendo los archivos clave.
3. Ejecutar `git add . && git commit -m "feat(fase-X): <resumen>" && git push origin main`.
