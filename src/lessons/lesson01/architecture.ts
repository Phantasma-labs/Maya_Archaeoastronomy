import { OrthographicCamera, Vector3 } from 'three';

export interface Exploration {
  part: number;
  count: number;
  stairs: boolean[];
}
export const initialExploration: Exploration = {
  part: -1,
  count: 0,
  stairs: [false, false, false, false]
};
export type Picker = (stop: number, x: number, y: number) => number | undefined;

// Layout_v003 is rotated relative to the site axes. Keep the DOM anchors,
// hit tests and orthographic framing in the same local coordinate system.
export function local(x: number, y: number, z: number) {
  return new Vector3(-1 + 0.957826 * x - 0.287348 * z, y, 1 + 0.287348 * x + 0.957826 * z);
}
export const poses = [
  [-0.64, 0.43, 100, 12],
  [-0.23, 0.16, 104, 13],
  [-0.38, 1.17, 137, 4],
  [-Math.PI, Math.PI / 2, 119, 0]
];
export const views = poses.map(([az, el, span, height], index) => {
  const half = (span * 430) / 1300;
  const camera = new OrthographicCamera(-span / 2, span / 2, half, -half, 0.1, 500);
  camera.position.copy(
    local(
      130 * Math.sin(az) * Math.cos(el),
      height + 130 * Math.sin(el),
      -130 * Math.cos(az) * Math.cos(el)
    )
  );
  if (index === 3) {
    camera.position.copy(local(0, 150, 0));
    camera.up.set(0.287348, 0, -0.957826);
  }
  camera.lookAt(local(0, height, 0));
  camera.updateMatrixWorld();
  function project(x: number, y: number, z: number) {
    const a = local(x, y, z).project(camera);
    return { x: 1260 + 650 * a.x, y: 512 - 430 * a.y };
  }
  const shadow = [
    [-30, -30],
    [30, -30],
    [30, 30],
    [-30, 30]
  ]
    .map(([x, z]) => {
      const p = project(x, 0.5, z);
      return p.x + ',' + p.y;
    })
    .join(' ');
  return { camera, project, shadow };
});
const parts = [
  [0, 30, 0, 1480, 159],
  [0, 13, -21, 812, 380],
  [-19, 13, 16, 1715, 360],
  [5, 1.6, -36, 842, 861]
];
// Horizontal intersections measured on the v003 body at each tier center.
const levels = [
  [2, 27.973],
  [4.75, 25.779],
  [7.2, 23.588],
  [9.9, 21.271],
  [12.6, 19.059],
  [15.35, 16.795],
  [18.1, 14.502],
  [20.83, 12.149],
  [23.87, 9.851]
];
export function anchors(stop: number) {
  const { project } = views[stop];
  if (stop === 0) return parts.map(([x, y, z, left, top]) => ({ ...project(x, y, z), left, top }));
  if (stop === 1)
    return levels.map(([height, radius], i) => ({
      ...project(radius - 1.9, height, -radius),
      left: 678 + i * 23,
      top: 814 - i * 74
    }));
  return [
    [0, -22],
    [-22, 0],
    [0, 22],
    [22, 0]
  ].map(([x, z]) => {
    const pt = project(x, 13, z);
    return { ...pt, left: pt.x, top: pt.y };
  });
}

export function featureAt(stop: number, name: string, point: Vector3) {
  const x = 0.957826 * (point.x + 1) + 0.287348 * (point.z - 1);
  const z = -0.287348 * (point.x + 1) + 0.957826 * (point.z - 1);
  if (name !== 'PyramidBase') return stop === 0 ? (name === 'PyramidTop' ? 0 : 3) : undefined;
  if (Math.min(Math.abs(x), Math.abs(z)) < 6) {
    const side = Math.abs(x) > Math.abs(z) ? (x < 0 ? 1 : 3) : z < 0 ? 0 : 2;
    if (stop === 2) return side;
    if (stop === 0 && side === 0) return 1;
  } else if (stop === 1) {
    return [3.4, 5.87, 8.46, 11.12, 13.82, 16.6, 19.33, 22.29, Infinity].findIndex(
      (h) => point.y < h
    );
  } else if (stop === 0) return 2;
  return undefined;
}
