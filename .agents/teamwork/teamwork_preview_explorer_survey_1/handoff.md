# Step 0 Survey Handoff Report — MiniA320 Web

**Core Summary:** `/home/antigravity/phillipfu96/A320Web` is a clean Phase 0 Vite + React 19 + TypeScript 7 + Zustand 5 + Vitest 5 scaffold on branch `main` (`HEAD` `8248123`), with `package-lock.json` committed but `node_modules/` not yet installed, only a placeholder `App.tsx` and trivial `smoke.test.ts` in `src/`, working GitHub push credentials for `origin/main`, pre-installed headless Playwright Chromium + Chrome for opaque-box E2E tests, and one critical git-hygiene requirement: `.agents/` is **not** yet ignored in `.gitignore`.

---

## 1. Observation

### 1.1 Project Request & Specification (`ORIGINAL_REQUEST.md`, `README.md`, `SPEC.md`, `PROGRESS.md`)
- **Original Request** (`/home/antigravity/phillipfu96/A320Web/.agents/teamwork/ORIGINAL_REQUEST.md:1-14`):
  - Goal: Execute Phases 1 through 5 of **MiniA320 Web** in strict sequential order (`Phase 0: Base setup` is currently checked `[x]` in `PROGRESS.md:3`; Phases 1–5 are unchecked `[ ]` in `PROGRESS.md:4-8`).
- **Product & Visual Contract** (`SPEC.md:3-29`):
  - Pure 2D Airbus A320 cockpit systems & procedures trainer for static web hosting (GitHub Pages). Zero 3D, zero SaaS/dashboard styling (`box-shadow`, modern rounded cards, decorative gradients, sidebars, welcome modals, or long prose are forbidden).
  - Direct-to-cockpit `100vw x 100vh` layout (no unnecessary scrolling) with a single fixed `36px` top bar (`#11151a` background, `#2b3440` bottom border) containing:
    - Views: `[ OVERHEAD ]` `[ MAIN PANEL ]` `[ PEDESTAL & MCDU ]` `[ SPLIT VIEW ]`
    - Presets: `[ COLD & DARK ]` `[ APU RUNNING ]` `[ READY FOR TAXI ]`
    - Failure Injector toggles (red indicator when active): `[ ENG 1 FIRE ]` `[ GEN 1 FAULT ]` `[ HYD G LO PR ]` `[ BLEED 1 FAULT ]`
    - Sim controls: `SIM 10Hz` indicator, `[ PAUSE/RUN ]`, `[ RESET ]`
  - Airbus palette: `#4d5b68` (primary panel), `#3c4854` (subpanels/inner frames), `#1e242b` & `#11151a` (chassis/bezels), `#05070a` (CRT/LCD displays), ARINC 429 colors (`#00ff41` green, `#00e5ff` cyan, `#ffaa00` amber, `#ff2a2a` red, `#ff44ff` magenta, `#f0f4f8` white), monospace typography (`JetBrains Mono`, `Consolas`, `monospace`) and condensed uppercase panel labels (`letter-spacing: 0.05em`).
- **Strict Architecture Boundary** (`SPEC.md:32-60`, `README.md:7-8`):
  - `src/sim/` must have **zero** React, DOM, or Canvas imports and be 100% runnable/testable in Node/Vitest (`types.ts`, `store.ts`, `presets.ts`, `tick.ts` with `dt = 0.1s` at `10Hz`, `systems/{elec,apu,fuel,bleed,engines,hyd,adirs,ecam,flight}.ts`, and `__tests__/{coldStart,failures}.test.ts`).
  - `src/ui/` contains `components/{KorryButton,RotarySelector,FireHandle,TopBar}.tsx`, `overhead/OverheadPanel.tsx` (+ SVG subpanels), `mainpanel/{MainPanel,FCU,PFDCanvas,NDCanvas,ECAM}.tsx`, and `pedestal/{PedestalPanel,ThrustQuadrant,MCDU}.tsx`.
- **Phase Plan & Closing Rule** (`SPEC.md:129-142`):
  - Phase 1: `src/sim/` + Vitest tests (`coldStart.test.ts` and `failures.test.ts`).
  - Phase 2: `TopBar`, base SVG components, and `OverheadPanel`.
  - Phase 3: `MainPanel` (FCU, EFIS, PFD, ND, ECAM E/WD + SD + ECP).
  - Phase 4: `PedestalPanel` (Thrust Quadrant + functional MCDU).
  - Phase 5: `SPLIT VIEW`, responsiveness polish, full end-to-end verification, and final push.
  - Closing rule for **each** phase (`SPEC.md:138-141`):
    1. Run `npm run test` and `npm run build` until both pass with 0 errors.
    2. Update `PROGRESS.md` marking the phase complete and summarizing key files.
    3. Run `git add . && git commit -m "feat(phase-X): <summary>" && git push origin main`.

### 1.2 Complete Repository File Inventory
Every existing file in `/home/antigravity/phillipfu96/A320Web` (excluding `.git/` and `.agents/`):

| Path | Lines / Bytes | Observed Contents / Purpose |
|---|---:|---|
| `.github/workflows/deploy.yml` | 45L / 886B | GitHub Actions workflow (`Deploy to GitHub Pages`) on push to `main`: Node 22, `npm ci && npm run build`, uploads `./dist` to GitHub Pages. |
| `.gitignore` | 25L / 253B | Ignores `logs`, `*.log`, `node_modules`, `dist`, `dist-ssr`, `*.local`, `.vscode/*`, `.idea`, `.DS_Store`, etc. **Does NOT ignore `.agents/`.** |
| `.oxlintrc.json` | 9L / 245B | Oxlint config enabling plugins `["react", "typescript", "oxc"]`, `react/rules-of-hooks: "error"`, `react/only-export-components: ["warn", { "allowConstantExport": true }]`. |
| `PROGRESS.md` | 9L / 455B | Checklist: Phase 0 `[x]`, Phases 1–5 `[ ]`. |
| `README.md` | 20L / 765B | Project summary, architecture overview, npm scripts (`dev`, `test`, `build`). |
| `SPEC.md` | 142L / 10,493B | Complete technical specification (Sections 1–6). |
| `index.html` | 13L / 299B | Minimal HTML5 root (`<title>MiniA320 Web</title>`, `<div id="root"></div>`, `<script type="module" src="/src/main.tsx"></script>`). No webfont `<link>` tags. |
| `package.json` | 31L / 670B | `"name": "minia320-web"`, `"type": "module"`, scripts: `dev` (`vite`), `build` (`tsc -b && vite build`), `test` (`vitest run`), `lint` (`oxlint`), `preview` (`vite preview`). |
| `package-lock.json` | 2,612L / 85,609B | `lockfileVersion: 3` locking all dependencies. |
| `tsconfig.json` | 8L / 119B | Solution-style project references to `./tsconfig.app.json` and `./tsconfig.node.json`. |
| `tsconfig.app.json` | 27L / 655B | Strict TS config for `"include": ["src"]`: `target: "es2023"`, `lib: ["ES2023", "DOM"]`, `jsx: "react-jsx"`, `verbatimModuleSyntax: true`, `erasableSyntaxOnly: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`. |
| `tsconfig.node.json` | 24L / 558B | Strict TS config for `"include": ["vite.config.ts"]` (`module: "nodenext"`, same strict lint flags). |
| `vite.config.ts` | 9L / 187B | `defineConfig({ base: '/minia320-web/', plugins: [react()] })`. |
| `vitest.config.ts` | 10L / 183B | `defineConfig({ plugins: [react()], test: { environment: 'jsdom' } })`. |
| `src/main.tsx` | 11L / 230B | Mounts `<StrictMode><App /></StrictMode>` to `#root`, imports `./index.css`. |
| `src/App.tsx` | 23L / 516B | Placeholder `<main>` (`minHeight: '100vh'`, `backgroundColor: '#1e242b'`) rendering `MINIA320 — READY FOR OVERNIGHT BUILD`. |
| `src/index.css` | 16L / 163B | Universal `box-sizing: border-box; margin: 0; padding: 0;` and `html, body, #root { width: 100%; height: 100%; background-color: #1e242b; }`. |
| `src/sim/__tests__/smoke.test.ts` | 8L / 156B | Single Vitest sanity check: `expect(true).toBe(true)`. |
| `src/ui/overhead/.gitkeep` | 0B | Empty placeholder directory marker. |
| `src/ui/mainpanel/.gitkeep` | 0B | Empty placeholder directory marker. |
| `src/ui/pedestal/.gitkeep` | 0B | Empty placeholder directory marker. |

### 1.3 Node, npm, Dependencies & Current Build/Test Status
- **Runtime Toolchain**:
  - `node -v`: `v22.23.5` (`/opt/nvm/versions/node/v22.23.5`) — matches `.github/workflows/deploy.yml:26` (`node-version: 22`).
  - `npm -v` / `npx -v`: `12.2.2` (also `pnpm@12.21.0`, `yarn@1.22.22` installed globally).
  - `npm ping`: `PONG 167ms` against `https://registry.npmjs.org/` (full registry connectivity available).
- **`node_modules` State**:
  - `node_modules/` does **not** exist yet in `/home/antigravity/phillipfu96/A320Web`.
  - Running `npm run test` currently exits non-zero with `sh: 1: vitest: not found` solely because `npm ci` / `npm install` has not been run yet.
- **Declared vs. Locked Package Versions** (`package.json` & `package-lock.json`):
  - `react`: `^19.3.1` -> locked `19.3.1`
  - `react-dom`: `^19.3.1` -> locked `19.3.1`
  - `zustand`: `^5.1.0` -> locked `5.1.0`
  - `@testing-library/react`: `^16.3.3` -> locked `16.3.3` (includes `@testing-library/dom`; note `@testing-library/jest-dom` and `@testing-library/user-event` are **not** installed)
  - `@types/node`: `^26.6.6` -> locked `26.6.11`
  - `@types/react`: `^19.3.0` -> locked `19.3.3`
  - `@types/react-dom`: `^19.3.0` -> locked `19.3.0`
  - `@vitejs/plugin-react`: `^6.3.0` -> locked `6.3.1`
  - `jsdom`: `^31.0.1` -> locked `31.0.1` (no `canvas` npm package in lockfile)
  - `oxlint`: `^1.94.0` -> locked `1.96.0`
  - `typescript`: `~7.0.2` -> locked `7.0.2` (includes `@typescript/typescript-linux-x64` native compiler)
  - `vite`: `^8.4.0` -> locked `8.4.1`
  - `vitest`: `^5.1.2` -> locked `5.1.2`
- **System Fonts in VM**:
  - `fc-list` shows `DejaVu Sans Mono`, `Liberation Mono`, `FreeMono`, `Noto Sans Mono CJK *` installed; `JetBrains Mono` and `Consolas` are not installed as OS fonts (so CSS `'JetBrains Mono', Consolas, monospace` falls back cleanly to system monospace unless bundled/linked).

### 1.4 Git State, Configuration & Remote Push Verification
- **Branch & Status**:
  - Branch: `main` tracking `origin/main`, up to date at commit `8248123811b136d0b0598f524fadda2a4045d8ce`.
  - Working tree: clean of tracked modifications; `git status --short` shows only `?? .agents/`.
- **Commit History (4 commits total)**:
  1. `8248123` — `docs: translate README, SPEC, and PROGRESS to English`
  2. `2b080f1` — `docs: save full MiniA320 Web specification and phase checklist`
  3. `43f5587` — `docs: replace default Vite README`
  4. `3d8420b` — `chore: initial setup, vitest, github pages and SPEC`
- **Git Config & Remote**:
  - `user.name=Antigravity`
  - `user.email=noreply@github.com`
  - `remote.origin.url=https://github.com/phillipfu96/A320Web.git`
  - `credential.https://github.com.helper=/usr/local/libexec/antigravity-devbox/git-credential-github-token`
  - `git ls-remote origin` and `git push --dry-run origin main` both succeeded with exit code `0` (`Everything up-to-date`), confirming `git push origin main` at the end of each phase will authenticate seamlessly.
  - `/opt/antigravity/bin/gh` CLI is also installed.
- **`.gitignore` / `.git/info/exclude` Gap**:
  - Neither `.gitignore` (`lines 1-25`) nor `.git/info/exclude` ignores `.agents/`.

### 1.5 Browser & E2E Testing Tooling in the VM
- **Python Playwright (`1.65.2`)**:
  - Binary: `/opt/pyenv/shims/playwright`; Python API: `from playwright.sync_api import sync_playwright` (and `async_api`).
  - `PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright` is already set in the environment and populated with:
    - `chromium-1255` & `chromium_headless_shell-1255`
    - `firefox-1572`
    - `webkit-2388`
    - `ffmpeg-1013`
- **System Google Chrome**:
  - `/usr/bin/google-chrome` (`Google Chrome 158.0.8127.36`) is also installed (`chromedriver@157.0.2` and `chrome-devtools-mcp@1.10.1` are in global Node lib).
- **Verified Live Headless Execution & Canvas 2D Readback**:
  - Executed `p.chromium.launch(headless=True)` via Python `playwright`: launched cleanly in <2s with zero extra flags needed, rendered an HTML5 `<canvas>`, drew `#00ff41` (ARINC green), and read back exact RGBA pixels `[0, 255, 65, 255]` via `getContext("2d").getImageData(...)`.
  - Node `@playwright/test` is **not** installed in `package.json` or global npm (`npm list -g` has `jest`, `mocha`, `pm2`, `eslint`, `prettier`), so Python Playwright (or installing `@playwright/test` only if desired, though avoiding unnecessary `package.json` bloat keeps CI `npm ci` fast) is immediately ready out-of-the-box.

---

## 2. Logic Chain

1. **Dependencies must be installed first (`npm ci` or `npm install`)**: Because `package-lock.json` (lockfile v3) is committed (`Observation 1.2`) while `node_modules/` is absent (`Observation 1.3`), running `npm ci` (matching `.github/workflows/deploy.yml:29`) or `npm install` is the mandatory first action before any `npm run test`, `npm run build`, or `npm run lint` command can succeed.
2. **`.agents/` must be excluded from git before Phase 1 commit**: Because `SPEC.md:141` mandates `git add . && git commit -m "feat(phase-X): <summary>" && git push origin main` (`Observation 1.1`) and `.agents/` is currently untracked (`?? .agents/`, `Observation 1.4`) and absent from `.gitignore` (`Observation 1.2`), running `git add .` without ignoring `.agents/` would commit Teamwork internal state files into `origin/main` (violating Teamwork workspace rules). Adding `.agents/` to `.gitignore` (or `.git/info/exclude` if `.gitignore` should remain minimal, though adding `.agents/` to `.gitignore` permanently protects every worktree/clone) prevents accidental staging.
3. **Strict TypeScript 7 compiler rules constrain all code in `src/`**: Because `tsconfig.app.json:14,20-23` (`Observation 1.2`) sets `"verbatimModuleSyntax": true`, `"erasableSyntaxOnly": true`, `"noUnusedLocals": true`, and `"noUnusedParameters": true` on `typescript@7.0.2`, implementers **must not** use TypeScript `enum`, `namespace`, or constructor parameter properties (`erasableSyntaxOnly` rejects non-erasable TS syntax — use string literal unions and `as const` objects instead), and **must** use `import type { ... }` for type-only imports.
4. **Architecture isolation of `src/sim/`**: Even though `vitest.config.ts:7` sets `environment: 'jsdom'` globally (`Observation 1.2`), `SPEC.md:33` strictly forbids React, DOM, or Canvas imports inside `src/sim/`. `src/sim/` tests can also optionally annotate `// @vitest-environment node` at the top of `coldStart.test.ts` and `failures.test.ts` (or verify via `grep`/import checks) to guarantee zero accidental `window`/`document` reliance.
5. **Canvas 2D testing strategy (Vitest `jsdom` vs. Playwright Chromium E2E)**: Because `jsdom@31.0.1` has no native `<canvas>` backend installed (`Observation 1.3`), React components mounting `<canvas>` (`PFDCanvas.tsx`, `NDCanvas.tsx`, `ECAM.tsx`) must safely handle `const ctx = canvas.getContext('2d'); if (!ctx) return;` so unit/component tests in Vitest/jsdom never crash, while the E2E Testing Track should use pre-installed Python `playwright` (`chromium.launch(headless=True)`) against a live `vite` / `vite preview` server (`Observation 1.5`) to perform true opaque-box browser verification (viewport geometry, no scrollbars, CSS computed colors, button clicks/guards, knob wheel/click interactions, MCDU keypad entry, and `<canvas>` rendering/pixel checks).
6. **Vite `base: '/minia320-web/'` path awareness**: `vite.config.ts:6` sets `base: '/minia320-web/'` (`Observation 1.2`). Consequently, `npm run build && npm run preview` serves the built app under `http://localhost:<port>/minia320-web/` (not `/` unless redirected). E2E tests targeting `vite preview` or `vite` dev server should navigate to `http://127.0.0.1:<port>/minia320-web/`.

---

## 3. Caveats

1. **`vite.config.ts` `base: '/minia320-web/'` vs. GitHub repository name `A320Web`**:
   - In `vite.config.ts:6`, the Phase 0 author explicitly set `base: '/minia320-web/'` (matching `package.json` `"name": "minia320-web"`), whereas the GitHub remote URL is `https://github.com/phillipfu96/A320Web.git`. On GitHub Pages project sites without a custom domain, `actions/deploy-pages` serves `phillipfu96/A320Web` at `https://phillipfu96.github.io/A320Web/`, where absolute `/minia320-web/assets/...` URLs would 404 unless `base` is `'./'` or `'/A320Web/'`. Changing `base` to `'./'` (relative base) or `'/A320Web/'` may be worth considering for GitHub Pages compatibility (note: `base: './'` works identically on `/A320Web/`, `/minia320-web/`, and root `/` in `vite preview`!). Flagging this for the Orchestrator/Architect to decide.
2. **`npm run build` / `npm run test` not executed post-install during Step 0**:
   - Because Step 0 is strictly read-only on project directories (`node_modules/` was not installed), `tsc -b && vite build` and `vitest run` were inspected statically rather than executed with `node_modules/`. Once `npm ci` runs in Phase 1 setup, `smoke.test.ts` and `App.tsx` have no syntax or type issues.
3. **`@testing-library/jest-dom` not in `package.json`**:
   - `@testing-library/react@16.3.3` is installed, but `@testing-library/jest-dom` matchers (like `toBeInTheDocument()`) are not in `package.json`; Vitest tests should use standard Vitest `expect(...)` assertions (`expect(el).not.toBeNull()`, `expect(el.textContent).toContain(...)`) unless `@testing-library/jest-dom` is explicitly added.

---

## 4. Conclusion

The repository at `/home/antigravity/phillipfu96/A320Web` is cleanly initialized at **Phase 0** and ready to begin **Phase 1 (`src/sim/` + Vitest tests)** immediately once two setup steps are performed by the first implementer/orchestrator step:

1. **Git Hygiene**: Add `.agents/` to `.gitignore` (or `.git/info/exclude`) before any `git add .` so Teamwork metadata is never staged or pushed to `origin/main`.
2. **Dependency Installation**: Run `npm ci` in `/home/antigravity/phillipfu96/A320Web` to materialize `node_modules/` from `package-lock.json` (Node `v22.23.5`, npm `12.2.2`, TypeScript `7.0.2`, Vite `8.4.1`, Vitest `5.1.2`, React `19.3.1`, Zustand `5.1.0`).
3. **Implementation Guardrails**:
   - Enforce `SPEC.md` architecture separation (`src/sim/` has zero React/DOM/Canvas imports; `dt = 0.1s` deterministic loop).
   - Respect `tsconfig.app.json` (`erasableSyntaxOnly: true` -> no TS `enum`s; `verbatimModuleSyntax: true` -> `import type`; `noUnusedLocals` / `noUnusedParameters`).
   - Run `npm run lint` (`oxlint`), `npm run test` (`vitest run`), and `npm run build` (`tsc -b && vite build`) before closing each phase.
   - Decide whether `vite.config.ts` `base` should be `'./'` (or `'/A320Web/'`) so GitHub Pages deployment at `phillipfu96.github.io/A320Web/` loads assets cleanly.
4. **E2E Testing Setup**:
   - The E2E Testing Track can drive real headless browser tests out-of-the-box using Python `playwright` (`1.65.2`, `PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright`, `p.chromium.launch(headless=True)`) against `npx vite --port <PORT>` or `npm run build && npx vite preview --port <PORT>`, testing full cockpit user flows, `100vw x 100vh` layout/palette rules, SVG controls, MCDU workflows, and Canvas 2D (`PFD`, `ND`, `ECAM`) rendering without adding heavy E2E dependencies to `package.json`.

---

## 5. Verification Method

Any downstream agent can independently verify every claim in this report using:

1. **Verify clean git state, branch, remote, and `.gitignore`**:
   ```bash
   git -C /home/antigravity/phillipfu96/A320Web status
   git -C /home/antigravity/phillipfu96/A320Web log -n 4 --oneline
   git -C /home/antigravity/phillipfu96/A320Web push --dry-run origin main
   cat /home/antigravity/phillipfu96/A320Web/.gitignore
   ```
2. **Verify package & compiler configuration**:
   - Inspect `/home/antigravity/phillipfu96/A320Web/package.json`, `/home/antigravity/phillipfu96/A320Web/tsconfig.app.json`, `/home/antigravity/phillipfu96/A320Web/vite.config.ts`, and `/home/antigravity/phillipfu96/A320Web/vitest.config.ts`.
   - After installing dependencies (`npm ci`), run:
     ```bash
     npm run test
     npm run build
     npm run lint
     ```
3. **Verify headless Playwright Chromium & Canvas 2D E2E capability**:
   ```bash
   python3 -c "from playwright.sync_api import sync_playwright; p=sync_playwright().start(); b=p.chromium.launch(headless=True); page=b.new_page(); page.set_content('<h1>OK</h1>'); assert page.locator('h1').inner_text()=='OK'; b.close(); p.stop(); print('VERIFIED')"
   ```
4. **Invalidation Conditions**:
   - Installing `node_modules/`, adding `.agents/` to `.gitignore`, or starting Phase 1 implementation will intentionally advance the repository beyond the Phase 0 baseline documented here.
