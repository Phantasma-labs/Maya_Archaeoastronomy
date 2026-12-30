import * as T from 'three';
import hits from './plazaHits.json';

// One seeded field for stone pores and turf breakup. Repeated noise stays
// in linear space, unlike the sRGB detail photographs.
export function makeNoise() {
  let seed = 678;
  const img = new Uint8Array(512 * 512 * 4);
  for (let i = 0; i < img.length; i++)
    img[i] = (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 24;
  const tex = new T.DataTexture(img, 512, 512);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// v003 foundation distance and ground height, in seeded clump order.
// Re-bake with scripts/bake-plaza.ts when geometry or random consumption changes.
type Sample = (index: number, origin: T.Vector3, direction: T.Vector3, distance: number) => number[];

// Drop seeded clumps onto the plaza beside the foundation. One batch,
// receiving shadows only. No animation or per-frame raycasting.
export function makeGrass(sample: Sample = (index) => hits[index]) {
  let index = 0;
  let seed = 374;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const verts: number[] = [],
    colors: number[] = [],
    direction = new T.Vector3(-0.287348, 0, 0.957826),
    mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1 });

  const tri = (a: number[], b: number[], c: number[]) => {
    for (const [x, y, z, r, g, blue] of [a, b, c]) {
      verts.push(x, y, z);
      colors.push(r, g, blue);
    }
  };
  for (let i = 0; i < 81; i++) {
    const center = -6.78 - rand() * 22.98,
      spread = 0.13 + rand() * 0.63,
      dist = 0.03 + rand() ** 3 * 1.85;
    const count = 2 + Math.floor(rand() ** 2 * 20),
      dry = rand(),
      ht = 0.055 + rand() ** 1.7 * 0.24;
    for (let k = 0; k < count; k++) {
      const u = center + (rand() + rand() - 1) * spread;
      if (u > -6.6) continue;
      const w = new T.Vector3(0.957826 * u + 0.287348 * 36, 0.38, 0.287348 * u - 0.957826 * 36);
      const d = 0.02 + Math.abs(dist + (rand() + rand() - 1) * spread * 0.72);
      const [depth, height] = sample(index++, w, direction, d);
      w.addScaledVector(direction, depth - d);
      const size = (ht * (0.58 + rand() * 0.68)) / (1 + 0.33 * d),
        broad = rand() < 0.17,
        n = 8 + Math.floor(rand() * 17);
      for (let j = 0; j < n; j++) {
        const a = rand() * 6.28,
          dx = Math.cos(a),
          dz = Math.sin(a),
          x = w.x + 0.14 * (rand() - 0.5),
          z = w.z + 0.14 * (rand() - 0.5),
          y = height - 0.019;
        let H = size * (0.5 + 0.75 * rand()),
          b = (0.004 + 0.007 * rand()) * (broad ? 1.87 : 1),
          sl = 0.27 + rand() * 0.98;
        const lum = 0.52 + rand() * 0.72;
        let t = dry * 0.72 + rand() * 0.28;
        const pt = (l: number, o: number, q: number) => [
          x + H * dx * l * l * sl - b * dz * o,
          y + H * l * (1.25 - 0.39 * l * sl),
          z + H * dz * l * l * sl + b * dx * o,
          lum * q * (0.067 + 0.32 * t),
          lum * q * (0.17 + 0.13 * t),
          lum * q * (0.024 + 0.069 * t)
        ];
        const A = pt(0, -1, 0.24),
          B = pt(0, 1, 0.24),
          C = pt(0.52, -0.77, 0.72),
          D = pt(0.52, 0.77, 0.72),
          E = pt(1, 0, 1.24);
        tri(A, B, C);
        tri(C, B, D);
        tri(C, D, E);
        if (rand() < 0.048 && size > 0.126) {
          sl = 0.09;
          H *= 1.39;
          t = 0.96;
          b = 0.0036;
          tri(pt(0, -1, 0.44), pt(0, 1, 0.44), pt(1, 0, 1.2));
          tri(pt(0.76, 0, 1), pt(0.88, 2, 1.3), pt(1.07, 0, 1.6));
        }
      }
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  const tufts = new T.Mesh(geom, mat);
  tufts.receiveShadow = true;
  return tufts;
}
