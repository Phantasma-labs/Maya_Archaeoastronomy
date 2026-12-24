# Six-lesson completion / release checks

This finishing pass respects the shipped Lesson 01, the existing scene/instrument
architecture (ADR-001/002), the evidence-versus-interpretation standard, and the
960 × 540 minimum viewport. It is a reviewable release candidate, not a deployment.

## What changed

- **01 — Temple of Kukulkán:** kept the existing visual and educational implementation.
- **02 — Calendar Round:** more legible cogs and active slots; explicit date submission,
  invalid-date, BCE and epoch handling; topic-local playback/missions; before/after
  260-, 365- and 18,980-day comparisons. The Lesson 02 commit can be integrated separately
  if the working author has made newer local edits.
- **03 — Long Count:** numeral input rejects invalid entries rather than completing a
  mission, place stacks are centered and clearer, carry feedback is visible, and the
  Pakal dates mission computes the interval between the two selected monuments.
- **04 — Venus:** clearer conjunction and elongation labels; continuous playback and
  pentagram replay; readable Dresden interval/result labels; pedagogical distinction
  between the canonical 584-day count and modelled synodic period.
- **05 — Horizon Observatories:** consistent schematic temple markers and horizon controls,
  shorter legible graphs, clearly stated idealized alignments; zenith-tangent and fixed-year
  boundary regression checks; sunrise thumbnail depicts a horizontal shift.
- **06 — Group E at Uaxactún:** three distinct plan-informed temples, original procedural
  limestone materials, textured plaza, adjusted dawn lighting, clear sightlines and labels;
  prediction/skip controls and date readouts. See [asset provenance and rebuild](assets/lesson06-uaxactun-assets.md).

## Repeatable technical gate

Use Node 24 and the existing lockfile. No additional application dependencies are needed.

```sh
npm ci
npm run check:calendar
npm run check:sunrise
npm run check:lessons
npm run lint
npm run build
```

`check:lessons` reads the real registry, ensures all six lessons resolve, validates
local asset references and nonempty files, verifies topic/default/step IDs, and
checks evidence-tagged claims. Lint has three known legacy warnings in ModelLoader
and SceneEnvironment. Vite still reports the pre-existing large Three.js chunk.

### Optional instrument browser regression

Install Python Playwright and its Chromium browser in a separate development
virtual environment, not in the application dependencies. Then run the built
preview and verification script (in separate terminals):

```sh
# one-time, in an activated Python environment
python -m pip install playwright
python -m playwright install chromium
# terminal 1 (repository)
npm run preview -- --host 127.0.0.1
# terminal 2 (repository, with the Python environment active)
python scripts/check-instruments.py
```

Custom browser binary: `--chromium-executable PATH`; only use `--no-sandbox` in a
suitable externally sandboxed test environment. `--url` points to the desired
local review server. The test verifies all 36 missions, key input/recurrence edge
cases, the three supported screen sizes (960×540, 1024×768, 1280×720), and the
minimum-viewport guard, with no unhandled page errors.

## Visual release checklist

- Test the landing catalog and all six routes, including keyboard focus, topic
  switching, and back navigation. Verify no clipping in the supported viewports.
- For Lesson 01, verify the photoreal scene and blueprint tour still work unchanged.
- For Lesson 06, test the prediction (mouse/touch and keyboard), Skip, all five dates,
  azimuth labels, and the three matching buildings. Verify that the June sun is
  visible below the intro panel, and the December sun is not hidden by the map.
- Check the two 3D experiences on a hardware-accelerated desktop/tablet (software
  WebGL confirms functionality but is not a performance benchmark).
- Keep the archaeological models and astronomical geometry explicitly illustrative;
  do not claim the historical function of Group E as settled or the models as
  survey-accurate reconstructions. Student-facing copy follows the existing vetted
  lesson files and source notes.
- Review the completion branch, reconcile any newer Lesson 02 work, and only then
  merge/deploy to production using the existing Cloudflare Pages workflow.
