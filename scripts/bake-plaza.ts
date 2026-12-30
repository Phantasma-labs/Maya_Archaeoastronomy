import * as T from 'three';
import { makeGrass } from '../src/lessons/lesson01/plaza';

// Run in Vite with the mounted Lesson01_Root after changing v003 geometry or the seed.
// Save hits as plazaHits.json and encode the canvas as lossless grayscale o1-contact.webp.
export function bakePlaza(root: T.Group) {
  root.updateWorldMatrix(true, true);
  const [base, floor, near, far] = ['PyramidBase', 'Floor', 'Snake', 'Snake001'].map((name) => {
    const mesh = root.getObjectByName(name);
    if (!(mesh instanceof T.Mesh)) throw new Error(name);
    return mesh;
  });
  const hits: number[][] = [];
  const ray = new T.Raycaster();
  const grass = makeGrass((_, origin, direction, distance) => {
    ray.set(origin, direction);
    const hit = ray.intersectObject(base)[0];
    if (!hit || hit.distance > 8) throw new Error('Check foundation bounds');
    const point = hit.point.clone().addScaledVector(direction, -distance);
    point.y = 1.8;
    ray.set(point, new T.Vector3(0, -1, 0));
    const ground = ray.intersectObject(floor)[0];
    if (!ground) throw new Error('Check floor bounds');
    const pair = [hit.distance, ground.point.y].map((value) => +value.toFixed(6));
    hits.push(pair);
    return pair;
  });
  grass.geometry.dispose();
  grass.material.dispose();
  return { hits, contact: makeContact([base, near, far]) };
}

// Project the footprint into a top-down mask. Three blur radii approximate
// tight contact and broad occlusion without baking the moving sunlight.
export function makeContact(occluders: T.Mesh[]) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 2048;
  const ctx = cv.getContext('2d');
  if (!ctx) throw new Error('Missing 2D context');
  ctx.fillStyle = 'white';
  ctx.setTransform(20, 0, 0, 20, 1024, 1024);
  for (const m of occluders) {
    const a = m.geometry.attributes.position,
      idx = m.geometry.index;
    if (!idx) continue;
    for (let i = 0; i < idx.count; i += 3) {
      const ids = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)];
      if (Math.min(...ids.map((j) => a.getY(j))) > 1.7) continue;
      ctx.beginPath();
      ids.forEach((j) => ctx.lineTo(a.getX(j), a.getZ(j)));
      ctx.closePath();
      ctx.fill();
    }
  }
  const dst = document.createElement('canvas');
  dst.width = dst.height = 2048;
  const d = dst.getContext('2d');
  if (!d) throw new Error('Missing 2D context');
  d.fillStyle = 'black';
  d.fillRect(0, 0, 2048, 2048);
  d.globalCompositeOperation = 'lighter';
  for (const [px, w] of [
    [2, 0.58],
    [8, 0.28],
    [23, 0.14]
  ]) {
    d.filter = 'blur(' + px + 'px)';
    d.globalAlpha = w;
    d.drawImage(cv, 0, 0);
  }
  return dst;
}
