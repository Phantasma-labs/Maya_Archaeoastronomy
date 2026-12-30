import { Camera, MathUtils, Matrix4, PerspectiveCamera, Quaternion, Vector3, Vector4 } from 'three';
import { local, poses } from './architecture';
import { openingConfig } from './config';

// Preview A timings are in seconds, relative to the tap on each chapter.
// The exit and entry ramps are independent so the labels never track a moving edge.
export function timing(from: number, to: number) {
  if (from < 0) return { duration: 3.29, start: 0.93, end: 3.07, fadeOut: 0.75, fadeIn: 2.86 };
  const high = Math.max(from, to);
  const [duration, start, end] =
    high === 3 ? [3.22, 0.21, 2.92] : high === 2 ? [2.19, 0.23, 1.99] : [1.72, 0.24, 1.48];
  return { duration, start, end, fadeOut: 0.35, fadeIn: duration - 0.42 };
}
const mix = MathUtils.lerp;
function ease(a: number, b: number, time: number) {
  const f = MathUtils.clamp((time - a) / (b - a), 0, 1);
  return f * f * f * (10 + f * (-15 + 6 * f));
}

export function flight(from: number, to: number) {
  const intro = from < 0;
  const { start, end, duration, fadeIn, fadeOut } = timing(from, to);
  const source = poses[intro ? 0 : from],
    dest = poses[to];
  const spin = Math.max(from, to) === 3;
  const real = new PerspectiveCamera(openingConfig.camera.fov);
  real.position.fromArray(openingConfig.camera.eye);
  real.lookAt(new Vector3().fromArray(openingConfig.camera.target));
  const forward = real.getWorldDirection(new Vector3());
  const distance = local(0, 12, 0).sub(real.position).dot(forward);
  const pivot = real.position.clone().addScaledVector(forward, distance);
  const camera = new Camera(),
    depthFit = new Vector4(),
    weights = new Vector4();
  const rotation = new Matrix4(),
    goal = new Quaternion();
  const corners = [
    [-30, -30],
    [30, -30],
    [30, 30],
    [-30, 30]
  ].map(([x, z]) => local(x, 0.5, z));
  const eye = new Vector3(),
    point = new Vector3();
  function sample(t: number) {
    const p = spin
      ? 0.5 - 0.5 * Math.cos(Math.PI * MathUtils.clamp((t - start) / (end - start), 0, 1))
      : ease(start, end, t);
    const pull = intro ? p : 1;
    const az = mix(source[0], dest[0], p),
      el = mix(source[1], dest[1], p);
    // Allow clearance for the two diagonal corners as the plan turns north.
    const span =
      mix(source[2], dest[2], p) + 4 * p * (1 - p) * (spin ? 27 : Math.max(from, to) === 2 ? 6 : 0);
    const center = local(0, mix(source[3], dest[3], p), 0);
    const up = local(-Math.sin(az) * Math.sin(el), Math.cos(el), Math.cos(az) * Math.sin(el)).sub(
      local(0, 0, 0)
    );
    const offset = local(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    goal.setFromRotationMatrix(rotation.lookAt(offset, local(0, 0, 0), up));
    const d = mix(distance, 130, pull);
    camera.quaternion.copy(real.quaternion).slerp(goal, pull);
    camera.position
      .copy(pivot)
      .lerp(center, pull)
      .addScaledVector(eye.set(0, 0, 1).applyQuaternion(camera.quaternion), d);
    // Blend perspective into parallel projection around the same focal plane.
    // w = k * viewDepth + w0. Pass the inverse depth relation to the ink shader.
    const k = (1 - pull) / d,
      w0 = 1 - k * d,
      near = 0.1,
      far = 500;
    const alpha = (k * (far + near) + 2 * w0) / (far - near),
      beta = -(k * near + w0) - alpha * near;
    const scale = mix(504 / Math.tan((real.fov * Math.PI) / 360) / distance, 1300 / span, pull);
    const dx = intro ? (pull * 300) / 960 : 0,
      dy = intro ? mix(-36, 28, pull) / 540 : 0;
    const halfX = intro ? 960 : 650,
      halfY = intro ? 540 : 430;
    camera.projectionMatrix.set(
      scale / halfX,
      0,
      -dx * k,
      dx * w0,
      0,
      scale / halfY,
      -dy * k,
      dy * w0,
      0,
      0,
      -alpha,
      beta,
      0,
      0,
      -k,
      w0
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    depthFit.set(alpha, beta, k, w0);
    const shadow = corners
      .map((c) => {
        point.copy(c).project(camera);
        return [(intro ? 960 : 1260) + halfX * point.x, (intro ? 540 : 512) - halfY * point.y].join(
          ','
        );
      })
      .join(' ');
    weights.set(0, 0, 0, 0);
    if (!intro)
      weights.setComponent(from, 1 - ease(start, start + (end - start) * (spin ? 0.41 : 0.48), t));
    weights.setComponent(
      to,
      intro ? 1 : ease(start + (end - start) * (spin ? 0.61 : 0.53), end + 0.06, t)
    );
    return {
      camera,
      depthFit,
      weights,
      shadow,
      pull,
      intro,
      plate: 1 - ease(0.15, 1.09, t),
      drawing: intro ? ease(0.15, 1.03, t) : 1,
      enter: ease(fadeIn, duration, t),
      exit: 1 - ease(0, fadeOut, t),
      tabs: intro ? ease(2.03, 2.85, t) : 1
    };
  }
  return { sample, duration };
}
export type MotionFrame = ReturnType<ReturnType<typeof flight>['sample']>;
