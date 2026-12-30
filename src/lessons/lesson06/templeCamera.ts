import { Matrix4, PerspectiveCamera, Vector3, MathUtils, type Texture } from 'three';
import { BUILDINGS } from './site';
import { dawn } from './config';

type View = { depth: number; offset: number };
export const observer = { depth: 0, offset: 0 };

// Match the Version C Blender camera and film shift. Each projector stays
// anchored in world space as the observer moves between viewpoints.
function pose(camera: PerspectiveCamera, { depth, offset }: View) {
  const [x, y, z] = dawn.camera.position;
  camera.position.set(
    MathUtils.lerp(x, 12, depth),
    MathUtils.lerp(y, 6, depth),
    z + offset + 13 * depth
  );
  camera.lookAt(35 - depth, 10.4 - 3.4 * depth, offset);
  camera.fov = dawn.camera.fov - 9 * depth;
  if (depth > 0) camera.setViewOffset(1440, 810, 225 * depth, -58 * depth, 1440, 810);
  else {
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
}
function projector(view: View) {
  const camera = new PerspectiveCamera(40, 16 / 9, 0.2, 200);
  pose(camera, view);
  return new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
}
const closeViews = BUILDINGS.map(({ xz }) => ({ depth: 1, offset: xz[1] }));
const matrices = closeViews.map(projector);

export function tourUniforms() {
  return {
    overview: { value: projector(observer) },
    detail: { value: matrices[1] },
    closeMap: { value: null as Texture | null },
    canopy: { value: null as Texture | null },
    visit: { value: 0 },
    // A display-referred limestone swatch for faces hidden from the two projectors.
    sunlit: { value: new Vector3(0.99, 0.89, 0.72) }
  };
}

export function travel(
  camera: PerspectiveCamera,
  current: { current: View },
  target: number | null,
  maps: Texture[],
  uniforms: ReturnType<typeof tourUniforms>,
  invalidate: () => void
) {
  const from = current.current;
  const to = target === null ? observer : closeViews[target];
  const lateral = to.depth === 1 && from.depth > 0.5 && Math.abs(to.offset - from.offset) > 1;
  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (from.depth === to.depth && from.offset === to.offset);
  const duration = lateral ? 1800 : 2500;
  const start = performance.now();
  let frame = 0;
  function update(time: number) {
    const p = reduced ? 1 : MathUtils.clamp((time - start) / duration, 0, 1);
    const f = p * p * (3 - 2 * p);
    // Pull out over the plaza so the next temple enters the frame before
    // the first disappears. The study cameras themselves are never animated.
    const depth = Math.max(
      0,
      MathUtils.lerp(from.depth, to.depth, f) - (lateral ? 0.63 * Math.sin(Math.PI * f) : 0)
    );
    // Keep each close-up within its own projector until the wider view
    // has taken over, including jumps across both outer buildings.
    const offset = MathUtils.lerp(from.offset, to.offset, MathUtils.smoothstep(f, 0.12, 0.88));
    const index = closeViews.reduce(
      (best, view, i) =>
        Math.abs(view.offset - offset) < Math.abs(closeViews[best].offset - offset) ? i : best,
      1
    );
    uniforms.detail.value = matrices[index];
    uniforms.closeMap.value = maps[index];
    uniforms.canopy.value = maps[index + closeViews.length];
    uniforms.visit.value = depth;
    current.current = { depth, offset };
    pose(camera, current.current);
    invalidate();
    if (p < 1) frame = requestAnimationFrame(update);
  }
  update(start);
  return () => cancelAnimationFrame(frame);
}
