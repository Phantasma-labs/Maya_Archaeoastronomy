# Lesson 01 opening · O.1

The approved opening uses the v003 models, fixed camera, gray-green stair wall and live 2048² sun shadow. The explanatory card opens on Play or slider input. Closing it during playback keeps it closed until the next interaction. Architecture remains a separate wireframe tour.

## Material work

The fixed camera lets us bake only the visible PyramidBase fragments at startup and on resize. The first half-float texture holds linear albedo and the feathered wall mask. The second holds the view-space normal and roughness. The bake includes the erosion response. Depth mismatches fall back to the procedural material at silhouettes. Sunlight, penumbra, indirect light, haze and the shaded wall grade stay live. The cache assumes a fixed camera and static model transforms. Invalidate it for any future camera or model motion.

At 1366 × 716 drawing pixels, two RGBA16F buffers and 32-bit depth require about 19.6 MB before driver overhead. Above 1.1 million drawing pixels or without renderable floats the full procedural material runs directly. This avoids a roughly 39 MB cache at 1920 × 1008. Only the indirect lighting input was reduced to 512 × 256. The visible sky strip is unchanged. These are allocation estimates, not measured VRAM.

## Rebuilding the plaza

After a geometry or grass seed change, open the mounted lesson in Vite and run the following in the development console. Confirm the GLB node names and floor placement first.

```js
const fiber = performance.getEntriesByType('resource').find(r => r.name.includes('@react-three_fiber.js'))
const { scene } = (await import(fiber.name))._roots.get(document.querySelector('canvas')).store.getState()
const { bakePlaza } = await import('/scripts/bake-plaza.ts')
const { hits, contact } = bakePlaza(scene.getObjectByName('Lesson01_Root'))
copy(JSON.stringify(hits))
const link = document.createElement('a')
link.download = 'contact.png'
link.href = contact.toDataURL()
link.click()
```

Save the clipboard as `src/lessons/lesson01/plazaHits.json` and format with Prettier. Convert the grayscale PNG to lossless `public/assets/lesson_01/o1-contact.webp` without gamma conversion. The mask uses local XZ coordinates, so the two vertical head offsets do not move the footprint. Check the bottom edge and the serpent in shadow and sun. The console snippet uses a private Fiber development API and may need updating after a dependency change.

## Local benchmark

Medians of three fresh contexts and three reloads per production build in headless Chrome on Intel UHD D3D11, 1366 × 768 at DPR 1, simulated 10 Mbps down and 80 ms latency. Readiness approximated by two animation frames after the first large scene draw. Motion sampled over three 10-second synthetic slider sweeps. Physical classroom devices remain untested.

| Metric | Locked opening | Phase 2 |
| --- | ---: | ---: |
| Cold scene | 6.84 s | 6.06 s |
| Warm scene | 1.41 s | 0.67 s |
| Encoded bodies | 6.335 MB | 6.156 MB |
| JS gzip | 345,567 B | 351,190 B |
| Rendered frames per second | 48.83 | 51.84 |
| Frame interval p95 | 22.6 ms | 21.0 ms |
| Calls / triangles per moving frame | 11 / 79,146 | 11 / 79,146 |

At 1920 × 1080, the temple crop (840, 72) to (1920, 900) averaged less than 0.08 absolute RGB levels of difference on an 8-bit scale at 0%, 5%, 50% and 100%. Check the new card separately from this crop. The two versions are not pixel-identical.
