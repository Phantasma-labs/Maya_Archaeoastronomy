# PROJECT — Maya Archaeoastronomy

## What the project does

An interactive 3D learning platform that presents Maya monumental architecture and its
astronomical / calendrical alignments through cinematic, fixed-camera WebGL scenes.
There are two kinds of lesson (ADR-002), both registered the same way:

- **Scene lessons** (`kind: 'scene'`) — **Lesson 06, Group E at Uaxactún** (predict where the
  solstice sun will rise, then sweep five key sunrises over three distinct illustrative temple models; plan view +
  3D scene; `check:sunrise` asserts the sun-path maths), and **Lesson 01, Temple of Kukulkán (El Castillo,
  Chichén Itzá)**: a 3D plaza reconstruction (floor, pyramid layout, tree canopy as separate
  Draco-compressed GLBs) under a switchable equirectangular sky, paired with a curriculum
  overlay explaining the 365-day Haab count, the equinox serpent-shadow phenomenon, the
  52-year Calendar Round, the 584-day Venus synodic period, and solar zenith passages.
- **Instrument lessons** (`kind: 'instrument'`) — 2D, DOM/SVG only (no three.js in their chunk),
  each a hands-on model with evidence-tagged claims (Documented / Interpretation):
  - **02 The Calendar Machine** — meshing Tzolk'in (260) and Haab' (365) cogs, the 18,980-day
    Calendar Round, date lookup.
  - **03 Counting Time** — bar-and-dot numerals, base 20 and the shell zero, the Long Count
    odometer (winal rolls at 18), monument dates checked against their carved Calendar Round names.
  - **04 The Venus Machine** — Earth–Venus orbit model (583.92-day synodic period), the 5:8
    pentagram, the Dresden Codex 236/90/250/8 table and 65 cycles = 2 Calendar Rounds.
  - **05 Horizon Observatories** — sunrise azimuth by date and latitude, the E-Group test,
    zenith days (the abstract model behind Lesson 06's immersive E-Group).

Calendar and astronomy maths live in `src/core/calendar/maya.ts` and `src/core/astro/{venus,sun}.ts`
(pure, integer-first where the calendar needs it) and are asserted by `npm run check:calendar`.
Vetted source text for lessons 02–06 is in `LearningMaterial/lesson_0N.md`.

## Technology stack

| Area            | Choice                                            | Version (installed)        |
| --------------- | ------------------------------------------------- | -------------------------- |
| Build           | Vite                                              | 6.4.3                      |
| Language        | TypeScript (strict, `noUnusedLocals/ Parameters`) | 5.7                        |
| UI              | React                                             | 18.3.1                     |
| Routing         | react-router-dom (2 routes + catch-all)           | 6.29                       |
| 3D              | three + @react-three/fiber + @react-three/drei    | 0.174.0 / 8.18.0 / 9.122.0 |
| Styling         | Tailwind CSS 3.4 + PostCSS + autoprefixer         | —                          |
| Icons           | lucide-react                                      | 0.475                      |
| Package manager | npm (package-lock.json)                           | —                          |

Scripts: `dev` (vite, port 3000), `build` (`tsc --noEmit && vite build` — tsc
type-checks only, no emit), `preview`, `typecheck` (alias for `tsc --noEmit`), `check:calendar` / `check:sunrise` (dev-only assertions for the calendar, astronomy and sun-path maths),
`check:lessons` (catalog, topic and local asset integrity),
`lint` / `lint:fix` (ESLint 9 flat config, `typescript-eslint` +
`eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`),
`format` / `format:check` (Prettier 3). Optional browser checks for all 36 instrument missions
are documented in `docs/LESSON_QA.md`. No CI has been added.

## Major features

- Landing page with lesson catalog (`/`) and lesson experience page (`/lesson/:lessonId`).
- Fixed cinematic camera baked from the GLB authoring camera on the photoreal topics (no user
  orbit/zoom — deliberate); the Calendar & Architecture blueprint tour moves the camera along
  authored viewpoints (still no user orbit).
- **Blueprint tour** (Calendar & Architecture): outline-drawn El Castillo on black (91 step lines
  per stairway), a six-step guided
  camera tour with 2D arrows pointing at each step's feature, and a step panel that marks each
  claim Documented or Interpretation.
- **Atmosphere Timeline** (ADR-001): a continuous slider over hardcoded sky keyframes —
  in-between positions crossfade the two adjacent sky panoramas and interpolate sun
  rotation + IBL intensity; step-marker clicks run an eased sweep through the blend.
- The former Leva developer panel was removed by design (ADR-001) — no debug tooling ships.
- Loading screen (drei `useProgress`) and a React error boundary with retry UI.

## Important constraints

- **Content accuracy matters.** `LearningMaterial/lesson_0N.md` is the vetted source text for each lesson;
  lesson copy deliberately distinguishes archaeological evidence from interpretation.
  Preserve that tone when editing content.
- Assets live in `public/assets/lesson_XX/` (GLBs) with self-hosted Draco decoders in
  `public/draco/`. Sky panoramas are **LDR WebP (2048×1024), not HDR** despite UI labels.
- Fonts are **self-hosted** via `@fontsource/cinzel`, `@fontsource/plus-jakarta-sans`,
  `@fontsource/jetbrains-mono` (only the weights used in the UI). No third-party
  font CDN requests at runtime.
- No environment variables, no backend, no persistence. Fully static SPA.

## Current project status

- Builds clean: `tsc --noEmit` passes, `vite build` succeeds. Route-level code splitting
  keeps the initial JS at ~212 KB (71 KB gzip); the three/drei/R3F stack loads only on
  the lesson route. Vite still warns about the three.js chunk size (unavoidable library).
- ESLint 9 runs clean: 0 errors, 3 pre-existing warnings (all StrictMode-safe
  patterns documented in their files). Prettier is the source of truth for
  formatting; the `format` script covers `src/`, `docs/`, and config files.
- Git is initialized with commits; `.gitignore` covers `dist/` and editor/OS noise.
- Root debug residue (`inspect_tree*.mjs`, `probe*`, `dev-*.log`) and the unused
  `01 - Copy.webp` asset were removed.
- See `docs/TECH_DEBT.md` for the ranked issue list and `docs/ROADMAP.md` for sequencing.
