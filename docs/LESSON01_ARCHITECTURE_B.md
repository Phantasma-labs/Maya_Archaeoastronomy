# Lesson 01 · Architecture B

Version B is the approved look for the four chapters opened with Arquitectura in Lesson 01. The original topic links still use the older tour. The GLBs are unchanged.

## Reproducing the visual check

At 1920 × 1080, open Lesson 01 in Spanish and choose Arquitectura. Capture El Castillo before selecting a feature. In Terrazas, select 1 through 5. In Escaleras, select the lower, right and upper stairways. In Calendario, inspect the top platform and the four counts. Move the cursor off the buttons before comparing. The activities deliberately start empty and keep progress across chapter changes.

The central crop from (980, 250) through (1499, 809) had mean absolute 8-bit RGB differences of 0.0302, 0.0220, 0.0243 and 0.0241 against B in chapter order. The UI uses a Lucide pointer and box. The 91 divisions illustrate the traditional count on the model's ramp surfaces.

## Where the work lives

- `Opening.tsx` and `opening.css` retain the header, sun and return state. `ArchitecturePanel.tsx`, `architectureCopy.ts` and `architecture.css` handle both languages, touch and keyboard controls.
- `architecture.ts` defines the orthographic cameras, picking and annotation coordinates for the v003 model. Recheck the local axes, terrace heights, label anchors and serpent offsets when changing model versions.
- `ArchitectureScene.tsx` and `architectureShaders.ts` shade the live Layout geometry, compute depth outlines and cache a single channel of cavity shading for each visited angle. Rebuild masks after a size or context change. This assumes the geometry and chapter cameras are fixed. The gold selection stays live.

The two color targets, depth and four R8 masks total roughly 36 MB at a 924 × 611 canvas with 2× sampling per dimension. The masks account for about 9 MB. At the 2600 × 1720 sampling cap the targets together require roughly 72 MB. Estimates exclude the default framebuffer, model textures and driver overhead. After ten full cycles at 1024 × 768 the renderer still reported 11 geometries and 20 textures inside Architecture, and 17 geometries and 19 textures on return.

## Local production measurements

Headless Chrome on Intel UHD via D3D11 at 1366 × 768, DPR 1, simulated 10 Mbps down and 80 ms latency. Three fresh contexts per build. Entry starts after the opening has loaded. Times use two animation frames following the last draw as a readiness proxy. Chapter changes use 18 samples per build. Rapid changes count geometry batches during three 3.5-second synthetic runs after visiting all views.

| Metric | Wireframe | B |
| --- | ---: | ---: |
| Median entry | 329 ms | 209 ms |
| Entry range | 328–332 ms | 208–361 ms |
| Median chapter change | 43 ms | 45.5 ms |
| Chapter p95 | 51.1 ms | 52 ms |
| Rapid updates per second | 59.8 | 59.9 |
| Draws, initial chapter visit / revisit | 10 / 10 | 11 / 10 |
| Additional encoded bytes on entry | 24,098 | 4,047 |
| Total JS gzip through first chapter | 354,120 B | 356,891 B |

The desktop run does not establish physical Chromebook or tablet performance. Check those devices before classroom rollout.

## Motion A · approved transition pass

The opening now snapshots the current sun position once. The drawing fades in at the same perspective, then the camera pulls back to the orthographic view. The next three moves last 1.72, 2.19 and 3.22 seconds, including label fades. The opening reveal lasts 3.29 seconds after setup. The final move turns north and widens the frame to keep the pyramid corners visible.

`architectureMotion.ts` owns the path and depth conversion. While the view moves, the renderer evaluates 16 depth pairs per pixel and caps supersampling at 1.5× per axis. The fixed views retain the original 36 pairs and up to 2× sampling. Never reuse a fixed-view occlusion mask while moving. A tap on the destination skips the move, another chapter queues the latest requested destination, and Escape immediately returns to the temple. Reduced motion selects the static path. Lesson 01 no longer uses speech synthesis.

### Motion measurements

Same Intel UHD, 1366 × 768 and simulated network as above. Medians of three production runs. The previous build cut directly to each chapter. The comparison below measures time from the click until two animation frames after the last render batch, including the intentional motion. Rates measure WebGL geometry submissions during the moving portion only, excluding the static opening dissolve and final cached settle.

| Destination | Cut | With motion | Frames/s | Frame interval p95 |
| --- | ---: | ---: | ---: | ---: |
| El Castillo | 220 ms | 3,553 ms | 57.9 | 19.6 ms |
| Terrazas | 51 ms | 1,799 ms | 56.5 | 21.3 ms |
| Escaleras | 46 ms | 2,257 ms | 60.0 | 16.9 ms |
| Calendario | 46 ms | 3,308 ms | 57.7 | 21.8 ms |

JavaScript through Architecture rose from 356,891 to 359,027 gzip bytes. Neither build submitted idle draws over 1.1 seconds. At 1920 × 1080 the four settled JPEG captures matched the previous build in the drawing area (610, 82) through (1909, 941). This does not assess moving frames. The silent comparison uses 30 fps time-stepped browser captures, separate from the real-time benchmarks.
