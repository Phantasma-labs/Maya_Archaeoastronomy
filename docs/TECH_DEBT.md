# TECH DEBT — Maya Archaeoastronomy

Ranked known issues. **Sequencing** lives in `docs/ROADMAP.md`. **Locked
decisions** live in `docs/DESIGN_DECISIONS.md`. This ledger is the project's
governance record — when a fix lands, update this file, do not delete the
history.

## Active issues (2026-09-01)

### P1 — High · V2 classroom review

- **V2-12 — Classroom privacy.** Live RUM beacon and birthday/age prompts. Remove telemetry and use fictional inputs before classroom rollout. See REVIEW_V2.md.
- **V2-13 — Access.** Whole-app viewport floor excludes portrait tablets. No equivalent lesson path on WebGL failure or in Spanish.
  - **2026-12-28 retest.** The catalog and openings 02–06 now work below the floor. Opening 01 and legacy topic routes still use the 960 × 540 guard. The primary start link leads to an English-only warning with no in-app exit on phones. See [whole-site review](SITE_REVIEW.md).
  - **Lesson 01 mobile A.** The registered opening now includes the live temple and all four Architecture chapters on phones. Legacy topic and step links still use the guard.
- **V2-14 — Evidence.** Reconcile 01 duplicate claims and catalog, distinguish computed from inscribed dates in 03 and idealized sightlines in 06. Verify asset permissions before reuse.

### P2 — Medium · V2 classroom review

- **V2-17 — First Architecture transition.** The first portrait entry showed a 243 ms gap between WebGL draws on the local Intel UHD test. The entry includes a static dissolve. Profile shader startup, loading and compositing on school hardware before assuming this represents visible jank. Keep demand rendering at rest.

- **V2-16 — Touch navigation.** At 1024 × 768 the forward link is 25 CSS px tall on 01, 02, 03 and 05. Increase tap areas and verify both languages without wrapping the header.

- **V2-15 — 06 render cost and occlusion.** Repeated vegetation, same-sky filtering and plan overlap need profiling and composition tests before lifting hold.
  - **Lesson 06 mobile A, first temple visit.** Local production Chrome at 390 × 844 and 844 × 390 recorded a longest interval of 125 ms and 111 ms respectively between frames with WebGL draws on first entry. About 900 KB of detail assets load on demand. Check the first entry on a physical school device before changing preload policy. The interval includes setup and does not identify a GPU bottleneck.

### P3 — Low

- **V3-1 — Landing thumbnails for lessons 02–05 are generated SVG, not rendered art.**
  Consistent and tiny, but a Klein/Blender painted backdrop per lesson would lift
  the catalog. Optional polish.
- **V3-4 — Two sunrise-azimuth helpers.** `core/utils/sunrise.ts` (Lesson 06: pure geometric,
  no refraction, plus 3D sun direction/light rotation) and `core/astro/sun.ts` (Lesson 05: upper
  limb + refraction, horizon height, zenith days). They differ by about 0.7° on purpose but
  should share one declination/azimuth core.
- **V3-3 — Day-sign and month glyphs are text names.** Real glyph art (Klein/Blender)
  would improve Lesson 02's cogs.

## Resolved (historical)

### Resolved in the six-lesson completion branch (2026-12-24)

- **V3-2 — Instrument lessons had no automated UI test.** Optional Playwright
  checks in `scripts/check-instruments.py` verify all 36 missions, inputs, tab
  switching, key recurrence and astronomy interactions, and supported viewport
  rendering. No runtime dependencies or CI changes.
- **Zenith passage numerical edge case.** Invert the teaching solar model instead
  of daily sign-change scanning, preserving exact-tropic tangent roots and the
  fixed-year boundary. Added calendar assertion coverage.

### Resolved by the instrument-lessons work (2026-12)

| ID    | Item                                                               | Resolution                                                                              |
| ----- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| V2-10 | Lesson02 reused `Lesson01Scene` as placeholder                     | Lesson 02 is now a real 2D instrument lesson (ADR-002); the stub config is gone         |
| —     | `LessonPage` special-cased Lesson 01 (`'serpent-descent'`, step 3) | Opening topic and start step come from `defaultTopicId` / `topic.defaultStep` in config |

### Resolved by ADR-001 / V01 (2026-08-23)

| ID  | Item                                                          | Resolution                                                           |
| --- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| H1  | Dev panel ↔ runtimeState dual source of truth                | ADR-001 — single-writer slider, derived sample                       |
| H4  | Dev tooling load-bearing for production boot                  | ADR-001 — hardcoded keyframes, no dev tooling ships                  |
| M5  | `FixedGlbCamera` non-null assertion / exhaustive-deps disable | Config captured into a mount-time ref                                |
| M9  | `find(...)!` assertions on hard-coded model ids               | `requireModel(id)` throws on config/scene desync                     |
| L2  | Failed `useGLTF` promise stays cached as rejected             | Error boundary evicts lesson GLTFs on retry                          |
| L4  | Per-render `Color` allocation in `SceneEnvironment`           | Reusable `Color` instance mutated by memoized tint                   |
| L6  | GPU memory grows unbounded across lesson visits               | `useLessonAssetCleanup` evicts GLB + equirect caches on route change |
| C2  | Static scene redrawn every frame                              | `frameloop="demand"`                                                 |

### Resolved by ROADMAP §1–§3 (post-Batch 0)

| ID          | Item                                                                                                                                                | Resolution                     |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| (git)       | Version control baseline + `.gitignore`                                                                                                             | Done                           |
| M2          | Orphan asset `01 - Copy.webp` (955 KB shipped)                                                                                                      | Deleted                        |
| M3/M4/M6/M8 | Dead code (vite middleware alias, `clsx`, `onLoaded`, `customSceneRenderer`, `CameraConfig.source`, `LearningTopic.icon`, stray `scene.background`) | Removed, each verified by grep |
| H3          | Static registry imports pulled 3D stack into landing                                                                                                | Route-level code splitting     |
| (bundle)    | Route-level code splitting, design-token consolidation, typed registry                                                                              | Done                           |

### Resolved by V02 Phase A (2026-09-01)

| ID   | Item                          | Resolution                                               |
| ---- | ----------------------------- | -------------------------------------------------------- |
| V2-1 | `docs/TECH_DEBT.md` missing   | This ledger recreated                                    |
| V2-2 | Font subsetting to latin-only | `@fontsource/*/latin-*.css` only — ~57% fewer font files |
| V2-8 | ErrorFallback hardcoded hex   | `LoadingScreen.tsx` error UI moved onto the palette      |

### Resolved by V02 Phases B–F (2026-09-01)

| ID   | Item                         | Resolution                                                                                                                                                                                                                                                                                                   |
| ---- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| V2-4 | Zenith feature loose ends    | `AtmosphereTimeline` consumes `SkyKeyframe.meta.dateLabel`; orphan skies + scratch files deleted                                                                                                                                                                                                             |
| V2-5 | `hotspot.anchor` dead config | **Superseded:** the serpent-head hotspot feature (in-scene marker, "Tap serpent head" link, popup dialog) was removed from lesson 01 as a design decision. The `hotspot` field and `hotspotAnchor` were dropped from the core types and `sampleAtmosphere`; `HOTSPOT_ANCHORS` and the dialog UI are deleted. |
| V2-9 | Accessibility gaps           | `prefers-reduced-motion` honored; touch targets ≥ 24 px; skip links on landing + lesson; `select-none` removed from lesson/overlay roots; global `:focus-visible` ring; contrast audit passes WCAG AA. (The hotspot dialog's focus management was removed with the hotspot feature — see V2-5.)              |

### Resolved by V02 cleanup pass (2026-09-01)

| ID   | Item                                    | Resolution                                                                                                                                                                                                                                                                                      |
| ---- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V2-3 | `LearningMaterial/lesson_01.md` missing | Restored byte-exact from git blob `f507112b` (the file was deleted as collateral in `8505f18`); one copy drift fixed in `config.ts` — the 584-day line now reads "Venus synodic cycle" per the vetted doc's caution (584 is the synodic period as observed from Earth, not the orbital period). |
| V2-6 | `@` path alias unused                   | Alias stripped from `vite.config.ts` + `tsconfig.json` — zero imports used it                                                                                                                                                                                                                   |
| V2-7 | AGENTS.md stale references              | Refreshed — dropped `runtimeState`/`clsx`/Alt+D references (ADR-001: no dev panel, `sliderPosition` is the only writer)                                                                                                                                                                         |

### Resolved by V02 polish (2026-09-03)

| ID       | Item                                                                                                                                                                                           | Resolution                                                                                                                                                                                                                                                                                                                                                                                             |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| (slider) | `SerpentSlider` head rendered at authored 153×125 anchored to the rail baseline; gold halo around the head (a `drop-shadow` on the `<img>`) sat static at α 0.35 with no first-load affordance | Rail art (1024×97) and head (153×125) now render at 100% authored pixel size with no stretch; lit-rail mask uses `clip-path: inset()` for a hard (non-fading) edge; head halo becomes a motion-driven drop-shadow on the head `motion.div` that pulses 0.15↔0.60 on a 1.6s `easeInOut` until first interaction (pointerdown or arrow/Home/End keydown), then settles to a steady 0.35 — never re-arms |

### Resolved by V02 UI scaling (2026-09-04)

| ID    | Item                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Resolution                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| V2-11 | Lesson UI re-layouts instead of scaling at non-1280×720 viewports: Tailwind `md:`/`sm:` breakpoints switch header padding / panel width / panel height and hide the slider, the panel max-height is viewport-relative (`calc(100vh − 184px)`), and authored px caps (`max-w-[1024px]` rail, 153×125 head) stop the UI from growing with the 16:9 frame — so at 1920×1080/2560×1440 the fixed-px UI becomes proportionally tiny and at narrow viewports elements wrap/stack | New core `ViewportScaler` wraps the DOM overlay layer in a 1280×720 design space uniformly scaled by `min(hostW/1280, hostH/720)`, floored at `MIN_SCALE = 0.75` with a top-center crop anchor (only 800×600 among the required viewports clamps; crop falls on the bottom vignette + slider, header/nav stay usable). `LessonPage` frame gains `overflow-hidden`; `Lesson01Overlay` breakpoint variants neutralized to their desktop values and the panel max-height converted to the design-space literal `max-h-[536px]` (= 720 − 184). The R3F canvas is deliberately NOT CSS-scaled (R3F sizes to its parent — a scaled canvas renders at logical resolution and upscales → blurry); only the DOM overlay scales. Pointer math is scale-invariant (`getBoundingClientRect()` follows transforms while `clientX` is screen-space), so `SerpentSlider`/`AtmosphereTimeline` needed no changes |

## How to add to this file

- New issues get a `V2-N` id and land in the active section, ranked.
- When a fix ships, move the entry to "Resolved" with a one-line resolution.
  Don't delete the entry — the history is the point.
