# Arqueoastronomía Maya · Whole-site review

## Follow-up · Lesson 01 mobile A

**Approved and locked.** Preserve the portrait mode switch, landscape header, full-width Sun control, chapter selection and gold highlights. Rotation must preserve progress. The phone benchmark is separate from the lesson UI. Physical-device results remain pending.

The primary start link now opens the interactive temple below 960 × 540. Portrait uses a camera view offset to avoid shading the unseen margins. The 390 × 844 test at 2× reduced the drawing buffer from 1575 × 827 to 779 × 827. Comparing the same 780 × 780 screenshot area before and after the crop gave RGB SSIM 0.9926 in shadow and 0.9928 with the Sun at the end. No GLB, sky, texture or lighting changes.

Chrome 159, Intel UHD Graphics, local production preview, one run per size. Mobile tests used touch emulation at 2× and the laptop viewport used 1×. The rates below count browser frames issuing WebGL draws. First draw measures elapsed time from navigation and can precede the complete temple. These results use a different method from the original site review below.

| Viewport | First draw | Sun playback | El Castillo to Terrazas | Idle draws in 600 ms |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 442 ms | 67 FPS | 49 FPS | 0 |
| 844 × 390 | 275 ms | 59 FPS | 59 FPS | 0 |
| 1366 × 768 | 313 ms | 54 FPS | 55 FPS | 0 |

Initial phone transfer was 6,348,901 bytes including existing models and textures. Requested JavaScript gzipped locally totaled 355,638 bytes. The first switch to Architecture included a longer interval between draws, recorded in V2-17. Short portrait screens can scroll. Physical phone and school GPU testing remains open.

## Original review

2026-12-28 · Local production build

Lesson 06 is approved and locked for visual design and interaction. Its information icon opens the archaeological context. The landing emblem links to the Tzolk’in glyph sources. The visible credits and reconstruction captions have been removed in both languages.

## Route checks

Chrome followed the Spanish landing action through the six lesson openings at 1440 × 810 and 1024 × 768. At 390 × 844, 320 × 568 and 844 × 390 the first action reached the screen-size warning. Browser Back and the second catalog card allowed the reviewer to continue through 06. Switching to English in 06 and returning to the landing page preserved English at all five sizes. The information dialog opened and closed, and the emblem led to the glyph sources. These checks cover the openings and main links, not every internal activity.

## Priorities

1. **Restore the phone journey.** Lesson 01 uses the fixed viewport guard. Provide a responsive view with a readable explanation, usable Sun control, catalog link and forward link. Until available, offer a bilingual way out of the warning. Verify the entire path at both phone orientations without browser Back.
2. **Improve touch navigation.** At tablet size the 01, 02, 03 and 05 forward links measure 25 CSS px high. Aim for 44 px touch areas. On phones 02 and 03 use selectors, 04 and 05 use visible tabs, and 06 uses a separate row. Keep the lesson and activity controls visually distinct and consistently positioned.
3. **Bring prompts closer to the action.** At 390 × 844 the 04 and 05 opening views scroll by 95 and 54 CSS px respectively. Keep the first instruction visible with the timeline. Verify landscape separately, especially the stacked layouts on 03–05.
4. **Profile the first 3D lesson on school hardware.** Inspect the asset waterfall before changing texture resolution. Keep the approved lighting as the visual baseline.

## Measurements

One clean Chrome 159 context per route, localhost, 1366 × 768. Initial transfer is the sum of Navigation and Resource Timing transferSize values before interaction. JS is the sum of locally gzipped requested JS files. FCP measures first contentful paint, which can precede the scene. Frame cadence is requestAnimationFrame over 2.1 seconds after Play or adding one dot in 03. It includes any idle time. No physical phone or Chromebook measurements.

| Opening | FCP ms | Bytes transferred | JS gzip bytes | UI frames/s | p95 interval ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Catalog | 276 | 471281 | 71546 | — | — |
| 01 | 240 | 6358150 | 354530 | 53 | 33.3 |
| 02 | 224 | 1046320 | 269832 | 60 | 16.8 |
| 03 | 368 | 850202 | 85520 | 60 | 16.8 |
| 04 | 324 | 127811 | 82389 | 60 | 16.8 |
| 05 | 204 | 568832 | 85501 | 60 | 16.8 |
| 06 | 128 | 3514877 | 338668 | 60 | 16.8 |

TypeScript, production build, calendar and sunrise checks passed. Lint reported three existing warnings and zero errors. Vite still warns about the 691.03 kB minified Three.js module.
