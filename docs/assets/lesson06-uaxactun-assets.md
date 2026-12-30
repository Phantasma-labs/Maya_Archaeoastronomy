# Lesson 06 — Uaxactún asset finishing

## Evidence and interpretation

The eastern buildings have distinct silhouettes and footprints. The compact E-I and E-III have a recessed west-facing entrance, a stepped platform and a relatively narrow stair. E-II has the broad main stair, a larger platform, an upper stair and a divided interior. These differences are informed by the scale bars and surviving wall footprints in the **2014 SAHI-Uaxactún photogrammetry**, chapter XVII, figures XVII-4–6, printed pages 357–359 ([report](https://mesoamerica.eu/assets/pdfs/reports/uaxactun/uaxactun-vol-06b.pdf#page=39)).

The models are a schematic teaching reconstruction. The surviving lower footprints support the relative dimensions and stair arrangement; upper wall heights, roof shapes, finish, vegetation and exact idealized bearing positions are illustrative. The lesson does not assert an exact ancient appearance or an undisputed astronomical function. The Sun's size and display elevation are exaggerated for readability; the calculated azimuth and original E-I / E-II / E-III sightlines are preserved. See `LearningMaterial/lesson_06.md` for the debated astronomical interpretation.

## Asset pipeline

- `GroupE_Temples_v002.glb` contains three separately named roots (`E-I`, `E-II`, `E-III`). Approximate local footprint dimensions, including stairs, are 12.62 × 10.64 m, 20.92 × 17.04 m and 12.82 × 11.24 m. The roots are centered on their original instructional sightline anchors. Their two original procedural limestone textures are shared and embedded, along with normal-map tangents. Total geometry is about 4,048 triangles before Draco compression.
- `Uaxactun_v004.glb` preserves the site's original modeled structures and transforms. Two foreground scenic trees were removed to clear the lesson sightlines; platform and plaza surfaces use lightweight, world-projected original procedural textures instead of near-white vertex colors. The rest of the vegetation and existing retopologized structures remain present.
- `dawn_v001.webp` is retained as the LDR 2048 × 1024 background; the lesson uses a full-scale UV mapping to avoid edge smearing. The timeline reuses one cached panorama/IBL instead of blending the identical image each tick. The directional light follows the calculated sun direction.

### Rebuild (offline development tools, not app dependencies)

The original base site is retained in git history at `20bd7e4`:

```sh
git show 20bd7e4:public/assets/lesson_06/Uaxactun_v003.glb > /tmp/Uaxactun_v003.glb
```

Run the following from a repository checkout with Blender installed. The temporary Node tool directory avoids adding production dependencies; `gltf-transform`'s CLI and `draco3dgltf` are only asset-authoring tools. On distributions where Blender ships without its native Draco library, `--uncompressed` is required.

```sh
mkdir -p /tmp/uaxactun-tools
npm install --prefix /tmp/uaxactun-tools @gltf-transform/cli
cp scripts/blender/prepare_uaxactun_site.mjs /tmp/uaxactun-tools/
node /tmp/uaxactun-tools/prepare_uaxactun_site.mjs \
  /tmp/Uaxactun_v003.glb public/assets/lesson_06/Uaxactun_v004.glb
blender -b --factory-startup --python scripts/blender/group_e_building.py -- \
  --out /tmp/GroupE_Temples_uncompressed.glb --uncompressed
/tmp/uaxactun-tools/node_modules/.bin/gltf-transform webp \
  /tmp/GroupE_Temples_uncompressed.glb /tmp/GroupE_Temples_webp.glb --quality 90
/tmp/uaxactun-tools/node_modules/.bin/gltf-transform draco \
  /tmp/GroupE_Temples_webp.glb public/assets/lesson_06/GroupE_Temples_v002.glb
```

Both delivered GLBs are Draco-compressed and use embedded WebP textures. No extra runtime package, remote texture fetch, or render loop was added.
