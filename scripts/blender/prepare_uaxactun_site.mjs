/**
 * Offline site finishing pass (not an app dependency). Run a copy of this
 * script next to temporary node_modules containing @gltf-transform/core,
 * @gltf-transform/extensions, draco3dgltf and sharp. Input: original lesson
 * site Uaxactun_v003.glb (retained in commit 20bd7e4). Output: Uaxactun_v004.glb.
 * Preserves surveyed structure transforms/geometry, removes only two scenic
 * trees that obstruct the fixed observer and applies new procedural paving.
 */
import { NodeIO, Accessor } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import draco from 'draco3dgltf';
import sharp from 'sharp';

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error('Specify input and output GLB filenames');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco.createDecoderModule(),
  'draco3d.encoder': await draco.createEncoderModule()
});
const doc = await io.read(input);
const root = doc.getRoot();
const buffer = root.listBuffers()[0];
const size = 512;
function hash(i, j, period) {
  const x = ((i % period) + period) % period,
    y = ((j % period) + period) % period;
  const h = Math.sin(x * 127.1 + y * 311.7 + 17.23) * 43758.5453;
  return (h - Math.floor(h)) * 2 - 1;
}
function octave(x, y, period) {
  const X = x * period,
    Y = y * period,
    i = Math.floor(X),
    j = Math.floor(Y);
  const fx = X - i,
    fy = Y - j;
  const u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  return (
    (hash(i, j, period) * (1 - u) + hash(i + 1, j, period) * u) * (1 - v) +
    (hash(i, j + 1, period) * (1 - u) + hash(i + 1, j + 1, period) * u) * v
  );
}
function noise(x, y) {
  return (
    0.52 * octave(x, y, 4) +
    0.25 * octave(x, y, 11) +
    0.14 * octave(x, y, 29) +
    0.09 * octave(x, y, 71)
  );
}
async function diffuse(name, floor) {
  const pixels = new Uint8Array(size * size * 3);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = i / size,
        y = j / size;
      const n = noise(x, y),
        grit = noise(x * 7, y * 7);
      const row = (y + n * 0.003) * 12;
      const col = (x + ((Math.floor(row) % 2) * 0.5) / 6 + n * 0.006) * 6;
      const joint = Math.min(
        Math.abs(row - Math.round(row)) * 0.333,
        Math.abs(col - Math.round(col)) * 0.667
      );
      const relief = Math.min(1, joint / 0.025);
      const level = floor ? n * 16 + grit * 7 : n * 9 + grit * 5 - (1 - relief) * 19;
      const base = floor ? [166, 153, 124] : [196, 182, 153];
      for (let k = 0; k < 3; k++)
        pixels[(j * size + i) * 3 + k] = Math.max(0, Math.min(255, base[k] + level));
    }
  const image = await sharp(pixels, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 90 })
    .toBuffer();
  return doc.createTexture(name).setImage(new Uint8Array(image)).setMimeType('image/webp');
}
doc.createExtension(EXTTextureWebP).setRequired(true);
const floorTexture = await diffuse('Plaza_Dust', true);
const terraceTexture = await diffuse('Platform_Limestone', false);
const materials = [
  doc
    .createMaterial('Plaza_Dust')
    .setBaseColorTexture(floorTexture)
    .setMetallicFactor(0)
    .setRoughnessFactor(0.96),
  doc
    .createMaterial('Platform_Limestone')
    .setBaseColorTexture(terraceTexture)
    .setMetallicFactor(0)
    .setRoughnessFactor(0.96)
];
for (const n of root.listNodes()) {
  if (!/^Plaza_Floor\.00[1-4]$/.test(n.getName())) continue;
  const isGround = n.getName() === 'Plaza_Floor.001';
  const scale = n.getScale();
  const offset = n.getTranslation();
  const mesh = n.getMesh();
  for (const prim of mesh.listPrimitives()) {
    const p = prim.getAttribute('POSITION').getArray();
    const normals = prim.getAttribute('NORMAL').getArray();
    const uv = new Float32Array((p.length / 3) * 2);
    for (let i = 0; i < p.length / 3; i++) {
      const [x, y, z] = [0, 1, 2].map((k) => p[3 * i + k] * scale[k] + offset[k]);
      const nx = Math.abs(normals[3 * i]);
      const ny = Math.abs(normals[3 * i + 1]);
      const nz = Math.abs(normals[3 * i + 2]);
      const tile = isGround ? 17 : 4;
      uv[2 * i] = (ny >= nx && ny >= nz ? x : nx >= nz ? z : x) / tile;
      uv[2 * i + 1] = (ny >= nx && ny >= nz ? z : y) / tile;
    }
    // Old plaza COLOR_0 data is near-white. Without it ModelLoader leaves
    // texture colour intact and does not alter the vertex-colour guard.
    prim.setAttribute('COLOR_0', null).setAttribute('COLOR_1', null);
    prim.setAttribute(
      'TEXCOORD_0',
      doc.createAccessor().setType(Accessor.Type.VEC2).setArray(uv).setBuffer(buffer)
    );
    prim.setMaterial(materials[isGround ? 0 : 1]);
  }
}
for (const n of root.listNodes()) {
  // Both are imported scenic vegetation, not surveyed structures. Their
  // canopies and trunks were in front of the east temples at lesson camera.
  if (n.getName() === 'tree' || n.getName() === 'tree.001') {
    for (const child of n.listChildren()) child.dispose();
    n.dispose();
  }
}
await io.write(output, doc);
