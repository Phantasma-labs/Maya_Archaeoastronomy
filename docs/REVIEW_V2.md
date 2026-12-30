# Maya Archaeoastronomy · V2 public learning site review

22 December 2026 · [Live site](https://maya.phantasmalabs.com/) · [source snapshot](https://github.com/Phantasma-labs/Maya_Archaeoastronomy/tree/20bd7e4) · general public · es-MX and English · **proposal awaiting approval**

**Audience and design direction.** Everyone can enter any lesson directly. No age check, age selection or account. Design the art, controls and learning sequence with elementary school children in mind. Use cinematic settings, clear silhouettes and one obvious action so a child can explore independently. Anyone can open deeper explanations, calculations and sources. Teacher materials are optional.

**Build 01 first.** A child can drag the serpent from one end to the other, see a spectacular sunset and miss the entire lesson. The brightest, most legible serpent is the control. The one pupils need to find is a small pattern on the left of the pyramid. Spend the first art week making that comparison unmistakable. Keep 06 on hold. Borrow its prediction question immediately.

**Test of success** — Cover the words after the first demonstration. Can a pair point to the changing edge, reverse the effect and explain what the picture cannot establish about the builders? If the answer is “the sky turned orange,” the sequence still fails.

## Five priorities by benefit per hour

Estimates are solo production hours, excluding external review and permit lead time. Rows overlap the roadmap. The first two are release conditions.

|Rank|Problem and evidence|Smallest useful intervention|Benefit / effort|
|---|---|---|---|
|1|The site asks for a birthday (02) and age (03). Live Chrome also loaded Cloudflare Insights and posted to /cdn-cgi/rum?.|Remove analytics injection at delivery, use a fictional festival date and a number of seeds. Check network on navigation and exit. No evidence the entries were transmitted.|All children, privacy · 2–4 h|
|2|The catalog sells a Venus code in stone. 01 contradicts itself. 06 stages an exact historical alignment.|Replace the headline and card, reconcile both timelines, mark the model at first sight. Start the rights register now.|Trust in every lesson · 4–8 h plus clearance|
|3|The activity often rewards finding the named button. A star for pressing +260 proves little.|Ask what will repeat first. Keep the first answer visible alongside the result. End on a fresh example with no highlighted answer.|All five live lessons · 3–5 h for a prototype, 12–20 h to adapt|
|4|Portrait tablets lose even the catalog. The 16:9 scaled interface shrinks controls and teacher-sized prose together.|Let the catalog and text load everywhere. Put controls below the visual, add a first usable still and a no-WebGL activity.|Restores access · 12–22 h for shell and one fallback|
|5|There is no Spanish experience. Translating every dense panel as written would preserve the problem.|Write one paired script per objective, separate teacher notes, then localize the shell and 01 end to end.|Essential for Mexico · 14–24 h for foundation and 01|

This ordering is about speed of payoff. Begin Spanish editorial work alongside the first sketches. Do not launch English first.

## What was actually tested

Read the project rules, architecture, decisions, debt, roadmap, archived v02 report, blueprint and sunrise plans/specifications and all six LearningMaterial texts against the current registry, components and assets. The earlier [visual review](archive/v02/V02_VISION_REVIEW_REPORT.md) approved a different experience with a field guide, hotspot and mobile layout. Its responsive verdict does not survive today's guard. CLAUDE.md still calls 02 a stub. The current registry wins. No individual pupil, teacher or native-speaker usability study was performed.

Node 26.15.1, locked dependencies installed with lifecycle scripts disabled. **Passed** npm run typecheck, npx tsc --noEmit, npm run build, npm run check:calendar, npm run check:sunrise and node scripts/check-tour.ts. Lint passed with three warnings, ModelLoader:127 Fast Refresh and SceneEnvironment:106,225 ref cleanup and effect dependencies. Vite 6.4.3 still warns above 500 kB minified. Live and local production entry filenames matched (index-UONAjNIc.js). This does not prove full deploy parity.

### Screenshot key and walkthrough

Companion **Maya-review-screens.zip**, 49 JPEGs retained separately for private review. Each base name below has -1440, -1366, -1024 and -768 variants in CSS pixels. Desktop 1440×900, Chromebook-sized 1366×768, tablet landscape 1024×768 and portrait 768×1024. Headless Chrome 159, DPR 1 on Windows, resized in that order. These are viewport tests. There was no physical Chromebook, iPad, touch or screen-reader trial. Catalog captures are full page.

|Base|Desktop|Chromebook size|Landscape tablet|Action evidence|
|---|---|---|---|---|
|00|Hero precedes the activity|Dense two-column cards, descriptions truncated|Headline wraps and fewer choices fit|The “encodes” claim lives in both headline and 01 card data|
|01|Strong silhouette, very small stair detail|Luminous rail dominates foreground|Panel takes the upper left and the black bars waste height|01-end.jpg after drag, tour.jpg after switching to the blueprint|
|02|Four cogs compete with the date entry|Inactive pair almost disappears|Day names become tiny|02b0–2, +260, Haab’, Calendar Round. 9 Ix returned while 7 K’ank’in changed to 2 Ch’en|
|03|2012 is the initial example, large empty lower field|Value and controls separated from explanation|Very small increment targets|03b0–3, 19 → 20, Long Count, Dates in stone. The shell appears under one dot|
|04|Orbit gets space, observer view gets a sliver|Four technical phase labels beside Play|Tiny line of sight and crowded copy|04b0–2, Max west, five cycles, Dresden comparison|
|05|The clearest visual link between graph and sky|Many concurrent presets|The horizon-height control sits near the bottom|05b0–2, June, E-Group, zenith. The first mission ticks on selecting June|
|06|Production notice|Same|Same|Direct route correctly stops before loading the scene|
|correct-preview|Plan overlaps right landmark|Tree trunks split the composition|Plan and intro obscure the visual test|correct-june.jpg and correct-preview-end.jpg. June disc near foliage, flat yellow building highlight|

**All portrait routes**, including home, hit “Screen size not supported”. App.tsx wraps all routes in ViewportGuard. Either width below 960 or height below 540 suffices. Local 06 used Vite dev with only the loaded config object's status changed in browser memory, then a step link and scrub. No files or published settings were changed to expose it. Preview performance cannot stand in for production.

## Scorecard

10 means independently usable, verified and ready for a bilingual class. Scores reflect the current experience, including the hold where relevant.

|Area|/10|Evidence and judgment|
|---|---:|---|
|Learning|5|02–05 have real manipulation and MissionPanel rewards. Lesson02Instrument awards plus260 on button press. 06 has the best prediction and corrective feedback. Multiple objectives compete, no common transfer check or teacher run sheet.|
|Language|3|English directions can be short, but “coefficient”, “inferior conjunction” and the tour's calendrical symbolism need mediation. Glosses are uneven. No narration. Spanish coverage 0, reading level untestable. No measured grade score in either language.|
|Accuracy|6|Pure calculation checks and claim labels are strengths. The catalog, contradictory unused copy and the certainty of the 06 image undermine them. See claim audit.|
|Cultural respect|7|02 mentions contemporary daykeepers, 03 living speech and continuation past 2012. No lost-civilization framing found. Present-day people remain peripheral to an almost entirely ancient visual world.|
|Art direction and immersion|6|01 has a convincing low viewpoint and 05 a readable horizon. Light, sound, scale cues and the switch from textured place to fine-line console lack a common teaching purpose. No audible field layer found.|
|3D and images|5|01 includes real normal maps and separate heads. 06 repeats an untextured shrine. The most expensive geometry is foliage. 02–05 thumbnails are coherent diagrams but barely readable as invitations.|
|UX and accessibility|4|Keyboard slider, focus treatment, skip link and reduced-motion paths exist. 1366-wide topic buttons measured 26 px high, many actions 32 px, range boxes 17 px. Retry is not an equivalent activity. No captioned alternative needed for existing silent audio, visual events still need descriptions.|
|Code and performance|7|Lazy hosts, pure math, local Draco, on-demand frames and guarded vertex colors are valuable. Live PMREM work, vegetation, weak fallback and lack of interaction regression tests cost points.|

### Lesson-level teaching audit

Catalog times are declarations. They have not been timed with children. A single topic plus discussion fits one 45-minute period on paper. The live durations total 90 minutes before any teaching.

|Lesson|Focus / action / feedback today|End check and teacher need|
|---|---|---|
|01 · 15 min|Two competing goals, scrub and guided counting, primarily visual response|No independent check. Provide an annotated pair and a misconception card about intent.|
|02 · 15|Three cycles, transport and dates, mission stars|Ask what changes after 365 days. Give the teacher the two start/end pairs.|
|03 · 15|Numerals, carrying and history. Excellent immediate regrouping|Ask for 21 with presets hidden. Supply dot, bar and shell cutouts.|
|04 · 20|Visibility, resonance and table arithmetic. Play gives motion, labels give the answer|Predict the viewing side on an unseen diagram. Supply a top-down to eye-view key.|
|05 · 25|Date, latitude, obstruction and zenith compete. Good chart response|Hold latitude fixed and order three sunrise markers. Give a compass strip.|
|06 · 10 planned|One memorable forecast, a plan and directional feedback|Repeat for December without glow. Provide two building-phase diagrams and discuss uncertainty.|

## Accuracy and cultural review

**Documented** covers observations, records and reproducible calculations within stated assumptions. **Debated** identifies a scholarly interpretation. **Speculative** means the evidence reviewed does not establish the asserted connection. Unverified details stay out of assessed answers. Sources are reading references only.

- **01 · Documented.** [INAH's equinox notice](https://www.inah.gob.mx/boletines/el-inah-implementara-operativo-equinoccio-de-primavera-2026-en-la-zona-arqueologica-de-chichen-itza) describes seven light/shadow triangles near the equinox over several days, approximately 3–5 pm. Nine refers to architectural tiers. [INAH's site account](https://lugares.inah.gob.mx/es/node/6131) presents the conventional 4 × 91 + platform count. **Debated** as proof of intended calendrical design or a precise equinox marker, see [Šprajc and Sánchez Nava](https://iaps.zrc-sazu.si/sites/default/files/sprajcsanchezequinoxes_0.pdf). Do not grade an exact count on a stylized render or claim its light rotations are a dated solar simulation.
- **01 · Speculative.** In lesson01/config.ts:54–95, 184–225 the two timelines mix February, April 9 / September 2, nine triangles and, in the general timeline, 73 × 8 and Venus. The visible topic says seven. displayLabel prefers time metadata. Neither the extra lines nor the sublabels surfaced. The adult overview exists but Lesson01Overlay's !activeTopic.tour guard excludes it from the current tour. The tour still shows adult vocabulary. Retire the stale strings before translation. The landing hero says “Where Ancient Stone Encodes the Sky”. The explicit Venus encoding is the 01 tagline rendered by LandingPage:143. Replace both with a question. A correct multiplication cannot establish architectural intent.
- **02 · Documented.** 13 × 20 = 260, 18 × 20 + 5 = 365, first shared repeat 18,980 days = 73 sacred counts = 52 Haab’ years. Distinguish that count from 52 Gregorian years. Gears are a modern aid. [Smithsonian Living Maya Time](https://maya.nmai.si.edu/calendar/calendar-system) also anchors current practice. **Debated** origins of the 260 days.
- **03 · Documented.** Base-20 places and the special 18 × 20 day carry differ. Use two clearly titled modes. GMT 584283 is the selected correlation, with [independent support for the GMT family](https://www.nature.com/articles/srep01597), not day-perfect proof for every conversion. The count continues after 2012. **Unverified** that each pair survives carved as printed in monuments.ts. [LACMA's fragment](https://www.lacma.org/sites/default/files/module-uploads/E4E_Olmec.pdf#page=23) and [Bonn's Tikal record](https://classicmayan.ulb.uni-bonn.de/content/titleinfo/9626319) are starting points. Separate visible glyphs, restored readings and computed dates. Test fixtures cannot authenticate a transcription. Obtain an epigraphic citation per example, including Pakal. Avoid assigning all early Long Counts to one people.
- **04 · Documented.** [UNAM, Estudios de Cultura Maya](https://revistas-filologicas.unam.mx/estudios-cultura-maya/index.php/ecm/article/view/1005/1634) supports the table's 236 + 90 + 250 + 8 = 584. Five such intervals total eight 365-day counts. The modern mean is about 583.92 days from the periods in core/astro/venus.ts. Keep actual visibility variable. **Speculative** that the modern five-point diagram was ancient doctrine. **Debated** links to warfare, omit from the core task.
- **05 · Documented model.** Seasonal change, latitude dependence and two overhead passages inside the tropics are teachable. In a 365-day year April 30 → August 13 is 105 days, the return is 260. Fix the ambiguous key fact in lesson05/config.ts with an arrow and “the long way around”. Dates vary. **Debated** origin story, compare [solar calendar research](https://www.cambridge.org/core/journals/latin-american-antiquity/article/role-of-solar-observations-in-developing-the-preclassic-maya-calendar/CE9899861546A50ACE1819A6796D8694). Distinguish 05's −0.833° upper-limb/refraction convention from 06's geometric horizon. Say “nearly equal” at equinox per [US Naval Observatory](https://aa.usno.navy.mil/faq/equinoxes).
- **06 · Documented geometry, debated use.** At 17.394° N, a flat geometric horizon gives about 65.4°, 90°, 114.6°. site.ts deliberately places the outer shrines 34.4 units to either side at 75 units east. atan(34.4/75) ≈ 24.6°. Agreement is built in. [Šprajc, PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0250785) challenges whether the exposed observation point and later eastern buildings coexisted. Show “One proposed view · buildings from different periods” before prediction. The cautious hidden notes and generic ceremony caveat are insufficient.

**Living communities.** Open 02 with a present-tense example from [Maya calendar keepers in Guatemala](https://maya.nmai.si.edu/corn-and-maya-time), located on a map. Invite a credited, compensated community reviewer to choose wording and pronunciation, with consent and withdrawal terms for voice or images. Distinguish Yucatán from Petén. Never invent a guide's testimony, treat Maya languages as interchangeable or use decorative pseudo-glyphs. Move 2012 out of the opening state. Keep the simple continuation demonstration available.

## Measurements and where the frame goes

Fresh Chrome contexts, unthrottled network, one direct navigation per route at 1440×900. Seconds from navigation to load event, first contentful paint and latest completed resource at sample time. Transfer is Navigation plus Resource Timing transferSize, decimal kB including headers where exposed. Cross-origin restrictions can hide bytes. The load event precedes lazy content. Neither it nor FCP measures lesson readiness.

|Live route|Load s|FCP s|Last resource s|Reported kB|Active rate at 1366×768|
|---|---:|---:|---:|---:|---|
|Home|0.47|0.74|0.86|440|Static|
|01|0.40|1.20|2.07|5,589|≈28 draw-bearing frames/s in first drag|
|02|0.46|1.30|1.38|194|60 rAF/s Play|
|03|0.47|1.45|1.49|206|60 rAF/s repeated ones increment|
|04|0.37|0.99|1.05|193|60 rAF/s Play|
|05|0.37|1.24|1.38|191|60 rAF/s alternating solstices|
|06 notice|0.47|0.71|0.74|123|Static|

- **Method limits.** ANGLE Intel UHD D3D11. In-page test instrumentation counted four WebGL2 draw methods grouped by animation frame during 60 pointer moves. First GL call in 01 at 2.30 s could be environment setup. 67 active frame samples spanning 2.33 s, draw counts min/median/max 19/19/42 including offscreen work. Repeat drags reached about 35/s. Demand rendering makes idle FPS meaningless. DOM/SVG tests counted browser callbacks over two seconds, zero observed GL draws. Neither instrument measures actual display presents or missed compositor frames.
- **06 preview only.** Local dev home plus preview 12.96 MB, first GL 1.83 s, unusable as a forecast for production. Slider from exploration state, 66 draw-bearing frames over 4.32 s, 23/198/198 calls. Profile a production preview before diagnosing GPU vs CPU. Raw compressed site, building and sky alone total 1.57 MB.
- **Memory.** Windows GPUProcessMemory counter for Chrome GPU PID 23636 before each scrub showed 458,526,720 bytes shared in 06 preview and 603,193,344 in 01 later in the same browser, zero dedicated reported. These include browser surfaces and caches. No isolated VRAM, peak or per-tab attribution. A 2048² RGBA8 map is 16 MiB before mips. The four base/top maps alone could occupy about 85 MiB with full mips. WebP saves transfer, not that decoded allocation. Each 2K LDR sky adds 8 MiB before filtering.
- **Budget.** Entry 70.47 kB gzip, Gltf chunk 890.06 kB minified / 239.90 gzip, 01 overlay 48.81 gzip. Those three alone are 359.18 kB gzip. They are a subtotal, not proof of passing 400. Keep the split. No Gltf chunk on home or 02–05 during these loads. Keep a build check summing unique required JS per cold route, record decoder JS and WASM separately and also report total wire bytes. Don't raise the warning limit.
- **Privacy.** No persistence or analytics call found in src. Cloudflare's external script and real RUM POST were observed in production. That establishes telemetry, not profiling or disclosure of typed dates. Require a clean Chrome trace through navigation, interaction and exit, no analytics requests, ads, sign-in, third-party embeds, identifying inputs or persistent pupil records. Check host logging/retention separately. Use teacher tally sheets without names.

### Existing assets and rights

Sizes from public/, decimal kB rounded. Decoded Draco index counts per unique mesh, then node references before camera culling or shadow passes. All five GLBs report Blender glTF export and Draco. No dedicated LOD chain identified. Exporter metadata does not identify the artist, underlying scan, AI involvement or rights holder.

|Scope|Inventory and evidence|Origin and license status|
|---|---|---|
|Home and shared|hero-panorama WebP 114, 01/06 thumbs 70/98, 02–05 SVG thumbs 14.7 combined, glyph.svg 54, Char_v001.svg 141, favicon 1.5|Debt log describes generated SVG diagrams. Other provenance unknown. No matching art license verified. No runtime text match for Char_v001 or glyph.svg in src/index.html. Verify before pruning.|
|01 v003|Floor 357 / 12,196 triangles, Layout 1,895 / 15,474, Trees 1,210 / 27,839 referenced twice. Total 83,348 placed.|Modeled/exported meshes, two retopologized-looking heads. bq_Tree_Robinia naming warrants checking library terms for extractable GLB distribution and local species fit. No license inferred.|
|01 sky and slider|01/02/03 WebP 628/789/1,012 at 2048×1024. First two requested on default topic. Three snake pieces 56/54/9.5, including a space before .webp in head filename.|Source and rights unverified, including whether AI was used. Treat as illustration pending records.|
|06 v003 / v001|Uaxactun 1,379 / 70,778 unique, 2,297,546 placed. GroupE_Building 4.85 / 468 triangles cloned three times. Dawn 187 at 2048×1024.|Site and sky unverified. scripts/blender/group_e_building.py establishes procedural illustrative design, not survey accuracy or a license.|
|Runtime|Local Draco JS 719, wrapper 59, WASM 286. Three and Framer Motion MIT, Lucide ISC, Cinzel, Plus Jakarta Sans and JetBrains Mono OFL-1.1, GSAP marked standard no-charge in lockfile.|[Draco upstream](https://github.com/google/draco/blob/main/LICENSE) Apache-2.0. Verify vendored version and bundle notices, including fonts and icon exceptions. Package metadata is not a full dependency audit.|

**Texel check.** For each textured primitive I decoded positions and UV0 and took √(summed absolute UV triangle area × base image pixels / summed object-space triangle area). Approximate texels per local unit before transforms, tiling corrections or screen projection: floor 5, pyramid base 18, temple top 46, head 183, textured 06 site pieces 52. Repeated UVs can inflate this proxy, especially bark, so omit foliage from comparisons. No surveyed units or per-island distortion guarantee. The 06 shrine lacks UVs and images. Validate with a checker and final camera crops before buying resolution. On 01 the stair edge deserves geometry and UV area ahead of the grass.

### Reproduction gate

[Mexican federal monuments law, art. 17](https://portalhcd.diputados.gob.mx/LeyesBiblio/pdf/131_160218.pdf#page=5) requires permission for commercial reproduction. [INAH-01-004 A/B](https://tramites.inah.gob.mx/Descargables/INAH-01-004_AB_USO_IMAGEN_2019.pdf) distinguishes INAH collection imagery from reproduction of monuments and references regulatory arts. 38–40. Consult [INAH's procedure record](https://normateca.inah.gob.mx/normateca/3679) and [fee schedule](https://tramites.inah.gob.mx/ANEXO2CUOTAS2026.pdf). No blanket educational exemption or payable amount established for this branded, free site.

Before reuse, request written scope guidance from INAH covering the existing site, renders, screenshots, derivative edits, downloadable client meshes, web audience and any promotional reuse. Check professional capture/scanning access separately. Clear photographer, archive, model and texture rights independently. Record author, URL, dated license copy, permitted media/derivatives, proof, credit line and expiry per file. Apply only approved wording. No permit verified here. Uaxactún and Tikal require separate Guatemalan authority and rights-holder review. No assumption that Mexican rules cover them. Keep review images internal.

## Art direction · Follow the edge of the light

Use two visual modes. **Place** shows what the eye might see. **Diagram** isolates what the learner can test. Keep the same contour, camera direction and marker through the change. Add a persistent “Interpretive reconstruction / Reconstrucción interpretativa” label and date or phase when known. Mark AI work separately as “AI illustration / Ilustración generada con IA”. Never use generated imagery as a survey, inscription, archaeological record or portrait of a supposed source.

|Reference for study only|Borrow|Avoid|
|---|---|---|
|[INAH El Castillo](https://www.inah.gob.mx/foto-del-dia/el-castillo-de-chichen-itza-arquitectura-astronomia-y-tiempo) and equinox notice above|Tier rhythm, relation of stair wall to head, actual tonal separation|Assuming modern exposed masonry depicts the occupied period|
|[Smithsonian Living Maya Time](https://maya.nmai.si.edu/calendar/calendar-system)|Named places, contemporary practice and calendar vocabulary|Lifting glyphs, voices or photographs|
|[PLOS Group E study](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0250785) and [UNAM Venus study](https://revistas-filologicas.unam.mx/estudios-cultura-maya/index.php/ecm/article/view/1005/1634)|Viewpoint and phase diagrams, a readable strip of intervals|Presenting an idealized plan as a measured reconstruction|

**01 shot brief.** Start on the existing 1.7-unit eye line and 48.455° vertical FOV. Hold the same framing for A/B. Add a user-selected matched insert on the north stair and head with the target occupying roughly one third of frame width. Dim the rail after engagement. In grayscale the first readable edge must be the lit wedge against the stair wall. Keep foliage out of that wedge. Let the learner freeze, trace and reverse it. Only after observation, switch to the blueprint and separate the nine terraces from the light shapes. Use a labeled height marker for scale after validating dimensions.

**Light and material pass.** Render a neutral clay wedge, beauty, direct-only, environment-only, normal and shadow diagnostic from the same camera offline. Match the visible solar direction to the cast vector with a vertical test pole. A warm background change alone cannot validate the shadow. Compare fixed exposure crops at 0/25/50/75/100%, including a grayscale projector test. Retain ACES filmic 1.05 initially. Decode color as sRGB, keep roughness, AO and normals linear. Use broad warm/cool limestone variation, mid-scale construction joints and restrained normal breakup. Add geometry only to silhouette, shadow caster and head contact. Bake short-range cavity occlusion, never the moving key. Keep a modern ruin and a conjectural plastered phase in separate labeled views.

**06 blocking pass.** Move the plan below the sightline. Reserve a clear corridor across all three rooflines and all five stops. Remove foreground occluders from the teaching view. Replace the glowing yellow plaster with a thin external bracket after the prediction. Separate near plaza, platform and distance by value and subtle aerial perspective. Source phase-specific proportions before adding masks or surface wear. Avoid the implication that the same generic shrine documented three buildings.

**2D, sound and continuity.** Keep the ink background and cream type. Gold identifies what changes, a dashed white outline marks the prediction, a solid line marks the observation. Add words and shapes to each. Use one uncluttered illustrated crop per card and reserve Cinzel for short headings. Use clear sans numerals for primary values. An optional soft tick on a carry or repeat should coincide with a visible mark. No autoplay, generic “ancient” music or invented ceremony. Offer silent, spoken and transcript paths.

### Engineering decisions requiring approval

1. **Camera** — retain fixed evidence views and the existing directed blueprint tour. Add one matched close-up with an instant reduced-motion cut. Free orbit risks losing the alignment and requires unseen asset coverage. A second pose costs QA and near-view detail.
2. **One directional plus IBL** — keep. At ±120, 2048² gives 0.117 units/texel. Trial a fixed caster/receiver fit of ±60 only if the whole relevant shadow fits every stop, yielding 0.059. Otherwise keep the wider box. Test bias, acne and detachment on the stair. A second sun would obscure cause and effect.
3. **Skies and shaders** — keep LDR WebP for delivery. Try a licensed high-range source offline for more plausible bounce, then compare blind crops before adding runtime HDR. SceneEnvironment currently blends full-size images on a canvas and regenerates a prefiltered environment after roughly 2% mix changes. This filter builds progressively blurred reflections for rough surfaces. In 06 all five stops use one sky. Reuse one filtered result when texture identity matches. For 01 test one neutral filtered fill with animated intensity and a separate visible sky fade. It loses some reflected color change. If that matters, benchmark two cached filtered textures mixed in linear light in the material shader. That adds a sampler, shader maintenance and GPU residency. Check for a brightness jump at exact stops. Keep sliderPosition as sole scene writer and demand rendering.
4. **Vegetation first** — 47 × (19,176 leaf + 29,232 trunk triangles) = 2,275,176 in 06 before culling. Instancing reduces submissions but still processes visible triangles. Try 2–3 clustered low-poly shapes, far silhouettes with alpha testing and no distant shadow casting. Compare overdraw and edge shimmer. Disable foliage, shadows and environment updates one at a time for diagnosis. Target ≤60 draw calls median, ≤150k visible triangles in the teaching view, then test frame time. Preserve local Draco, COLOR_0 checks and hidden GLB cameras.
5. **Budget** — retain ~400 kB gzip JS and DPR [1,2]. Offer a manual low-detail choice at DPR 1. Provide a still sequence before fetching WebGL on weak connections. No render-loop state in React. Keep 02–05 available without the 3D host even with ADR-002 relaxed.

## Lesson production cards

Estimates include production, interaction and per-lesson QA after the shared shell. Asset hours in the next table are included. Load estimates are additional compressed bytes over a lightweight activity, with transfer-only time at an assumed shared **5 Mbit/s per device** (1 MB ≈ 1.6 s). Decode, compile, contention and latency add time. None are measured school speeds.

|Lesson and choice|Keep / cut|Add and signature moment|Effort, optional load and fallback|
|---|---|---|---|
|01 · guided 3D + stills|Keep scrub and blueprint. Cut the competing bright rail and Venus aside.|Predict which edge will change. **Freeze the wedge**, then wipe the prior image over it. Exit by finding the same edge in a new frame.|40–64 h. Full route target ≤4 MB, 6.4 s transfer. Two registered stills plus a trace toggle.|
|02 · 2D|Keep synchronized counts. Cut birthday and four equally prominent gears. Depth would hide labels.|Pin the initial pair. **One date clicks home while its partner slips past** at +260. At +365 ask which returns.|12–18 h. ≤60 kB / 0.10 s extra. Printable linked strips and a table of example jumps.|
|03 · 2D|Keep dot, bar, shell and carry. Cut personal age, 2012 default and simultaneous historical conversion. Vertical alignment matters more than volume.|Start at 19. **One extra dot moves a group upstairs**, leaving the shell below. Ask children to build 21. Introduce the 18-winal exception separately.|10–16 h. ≤40 kB / 0.06 s. Static before/after columns, keyboard add/remove and paper tiles.|
|04 · hybrid, SVG + rendered eye view|Keep orbits and table. Cut technical buttons from first view. Depth helps explain viewpoint, live 3D adds little to coplanar math.|Select Earth. **The sightline becomes a horizon** showing Venus before dawn or after sunset. Predict the next side. Mark geometry as modern.|18–30 h. ≤180 kB / 0.29 s deferred. Two SVG sky strips and text. Full Three would add roughly 240 kB gzip for Gltf alone if using today's scene host.|
|05 · hybrid panorama + graph|Keep the linked graph. Cut latitude and hill controls until one date comparison is complete. A horizon needs angular context, no free camera.|Pin December. **Six months of sunrise marks span the ridge**, then lift one hill and compare. Ask which mark moves if the horizon changes.|16–26 h. ≤250 kB / 0.40 s deferred. Flat SVG horizon, compass labels and ordered values.|
|06 · 3D + plan, hold|Keep prediction and matching plan. Cut cloned certainty, glowing masonry and foreground trunks. Observer position genuinely changes alignment.|**Move the observer between two labeled hypotheses** and see a previously aligned ray miss. Only add a historical second pose if sourced. Otherwise label a hypothetical offset. Ask why the match alone cannot prove use.|48–80 h after review. Full route target ≤3 MB, 4.8 s transfer. Annotated panorama plus SVG plan with the same prediction.|

Keep calendar, solar and Venus calculations in src/core/calendar/maya.ts, core/astro/sun.ts, core/astro/venus.ts and core/utils/sunrise.ts. Consolidate shared geometry only behind explicit horizon conventions and fixture tests. Leave site coordinates and story stops in lessons. Derive every marker and fallback answer from the same sample. Register by config, lazy-load optional visuals after interaction and keep teacher notes outside the initial route.

### Asset commissioning sheet

Proposed ceilings, decimal bytes, **$0 new stock spend** assuming own cleared work. Rights, labor and review fees are separate. A scan is optional reference only if provenance, scale, capture permission and web derivative rights are documented. No verified scan source or need for generated archaeological imagery.

|Lesson|Source and deliverable|Transfer allocation|Rights required|Art hours|
|---|---|---|---|---:|
|Shared|Original vector icons and modeled or drawn catalog crops|≤40 kB per card, hero ≤120 kB|Original rights log, clearance for depicted monuments|5–8|
|01|Rework modeled layout, dedicated stair UVs, procedural stone, lightweight tree cards, two graded skies|GLBs ≤2 MB, skies ≤800 kB combined, fallback pair ≤220 kB|Audit existing sources, replace unclear trees, INAH scope check|20–32|
|02|Hand-drawn SVG date strips, reviewed names|≤60 kB|Original geometry, no copied glyph plates|3–5|
|03|Original procedural SVG counters and place mat|≤40 kB|Original diagrams, separate permission for any photographed inscription|2–4|
|04|Procedural orbital diagram and two original rendered skies|≤180 kB|Own renders, cite table data, no facsimile reuse assumed|6–10|
|05|Drawn layered landscape with angular markers|≤250 kB|Original hypothetical landscape labeled illustrative|5–9|
|06|Modeled modular shrines, procedural plaster and optimized grove, one dawn plate|GLBs ≤1.6 MB, sky ≤250 kB, fallback ≤200 kB|Guatemalan review, survey and imagery rights, interpretive label|26–44|
|Optional speech|Consented human recordings, segmented and locally hosted|≤300 kB/min/language at 40 kbps, on request|Written voice, editing and distribution consent|2–4 per lesson per language|

**Paid options, in order** — commission Maya community and epigraphic review, a Mexican primary teacher/editor, then narration. Seek quotes for authorized documentary photography or survey access only if the comparison needs it. No price or redistributable stock license verified. Defer paid foliage packs, scan subscriptions and AI services. If AI is used for a sky concept, retain model/version, terms, inputs and disclosure. Remove invented buildings, glyphs and extra suns.

## Bilingual design and delivery

1. Write a paired brief with a concrete verb, question, prediction, result, retry and transfer check. Start with one short instruction and optional read-aloud support. Offer “Explore further / Explora más” to everyone for explanations and numbers. Ask children to paraphrase the instruction to check comprehension.
2. Put a visible **Español (México) / English** switch on home and every activity. Honor an explicit lang query, then browser preference, then es-MX by proposed default. Set document lang, preserve lesson, topic, step, input and prediction on switch. No account, cookie or pupil profile.
3. Use parallel typed message maps keyed by stable IDs, with a key-parity build test. Keep numeric values, routes and geometry independent. Localize config, component literals, month arrays, SVG text, accessible names, verdicts, glossary, error and fallback states. Use Intl for numbers and dates with explicit calendar conventions. Avoid concatenated fragments. Format dates only at the view boundary. Keep apostrophes and accents through fonts and search.
4. Use Mexican classroom Spanish with tú, direct verbs and explicit orientation. Confirm Kukulkán/Kukulcán and calendar spellings with a named reviewer. Explain terms on first use. “Horizon / Horizonte” means “where sky and land seem to meet / donde parecen juntarse el cielo y la tierra”. Give teachers the technical term after the observation.
5. Make narration opt-in, replayable, pausable and independent of animation. Text remains on screen. Provide transcripts, timed captions for audiovisual sequences, descriptive equivalents for movement and a mute control. Test both locales at 200% zoom, with 35% text expansion, reduced motion, keyboard and touch.

|Moment|Español (México)|English|
|---|---|---|
|Home|¿Qué cambia cuando se mueve el Sol?|What changes as the Sun moves?|
|01 prediction|Mira la escalera. ¿Dónde crees que aparecerá la luz?|Look at the steps. Where will the light appear?|
|Action|Mueve la serpiente. Fíjate en el borde de la escalera.|Slide the serpent. Watch the edge of the stairs.|
|Feedback|La luz formó triángulos. Regresa y mira cómo cambian.|The light made triangles. Go back and see how they change.|
|Evidence|Vemos una figura. ¿Sabemos por qué construyeron así la pirámide?|We see a shape. Do we know why they built the pyramid this way?|
|06 caveat|Esta reconstrucción muestra una idea. Los edificios son de distintas épocas.|This reconstruction shows one idea. The buildings date from different times.|

**Teacher sheet for 01, 45 minutes.** 5 min locate Chichén Itzá and introduce Maya communities today. 5 min silently mark a prediction. 12 min in pairs, one controls time and one traces, then switch. 8 min compare two prints and the blueprint. 10 min sort “I saw”, “the model shows” and “we wonder”. 5 min individual exit. Accept a pointing or spoken response. Full credit requires identifying the changing stair edge and explaining that light changed while the stones stayed still. Ask older pupils what evidence would help judge intent. If the projector fails, use the same two labeled prints. Provide a one-page teacher key, timings, common errors, sources and print master in each language.

## Approval and roadmap

Assume eight focused hours a week. Durations are ranges for one person, with clearance and recruitment outside production time. Reuse shared work, do not add the priority estimates again.

|Stage|Output and exit criteria|
|---|---|
|0 · quick wins, 8–14 h|Disable RUM and verify on delivered pages. Remove personal prompts. Correct catalog, conflicting metadata, 05 interval and equinox language. Inventory rights with unknowns blocked from new publication. Keep 06 held.|
|1 · shared access, 20–34 h|Bilingual shell, reflow and equivalent still activity. Test 1440×900, 1366×768, 1024×768, 768×1024, 959×540, 960×539 and 200% zoom. No lockout, clipping or required dragging. Aim for 44 CSS px targets, 16–18 px body text and 4.5:1 normal text contrast. Keyboard order, focus return, non-color cues, reduced motion and no-WebGL completion pass.|
|2 · complete 01, 40–64 h|One self-guided experience open to everyone in both languages, audio/text parity if voiced, cleared art, registered comparison, feedback, optional teacher sheet and exit check. At eight hours/week stages 0–2 total roughly 9–14 weeks. Test target below before expanding.|
|3 · 03 then 02, 22–34 h|Reuse the same lesson sequence. All carries, date boundaries and both languages pass fixtures. A pupil can solve a fresh number and predict a return without tapping the answer first.|
|4 · 05 then 04, 34–56 h|Every graph agrees with its labeled observer view. Changing one variable at a time is possible. Fallback answers match enhanced views. No initial WebGL dependency.|
|5 · 06 only after review, 48–80 h|Phase and viewpoint review signed off, permissions recorded, unobstructed prediction at both extremes, final materials and silhouette approved, production-device frame test passes. If it fails, retain the plan exercise and keep the scene held.|

**Acceptance protocol.** Before publishing, run the four requested checks, lint and tour fixtures. Add route, locale, input, context-loss and screenshot regression tests. Measure five cold and five warm runs on a real school Chromebook and tablet, report medians and worst runs. At the assumed 5 Mbit/s aim for an actionable still within 3 s, optional 01 scene within 10 s, ≥30 drawn frames/s in sustained drag and p95 frame interval ≤50 ms. Inspect five lesson round-trips for growing texture/geometry counts. Keep the landing free of scene downloads. Failed GPU tests must leave the same learning task available.

Test both languages with elementary school classes and independent visitors. Aim for at least four of five participants in each pilot to start unaided within 30 seconds and explain the change on a fresh example. Record anonymous totals offline only, without collecting ages. Use the results to improve the shared experience.

**Decision requested** — approve stages 0–2, the guided insert, the LDR/IBL comparison and the proposed bilingual default. Keep the single sun, budget and 06 hold. No implementation, deployment, purchase or rights request is authorized by this review.
