// Lesson 06 site geometry (Uaxactún Group E). World frame: north = −Z, east = +X.
// Lesson-owned data; the observer sits on the E-II bearing so each building
// lies exactly on a key sunrise azimuth (65.36° / 90° / 114.64°).

export const LATITUDE_DEG = 17.394;

export const OBSERVER_XZ: [number, number] = [-40, 0];

/** Observer eye height (m); the fixed camera and the sun disc both use it. */
export const OBSERVER_Y = 11.5;

export type BuildingId = 'E-I' | 'E-II' | 'E-III';

// Approximate footprints of the illustrative asset, including west stairs.
// The x/z values are the original sightline anchors, not survey centroids.
export const BUILDINGS: {
  id: BuildingId;
  xz: [number, number];
  footprint: { west: number; east: number; depth: number };
}[] = [
  { id: 'E-I', xz: [35, -34.4], footprint: { west: 6.8, east: 5.82, depth: 10.64 } },
  { id: 'E-II', xz: [35, 0], footprint: { west: 12.1, east: 8.82, depth: 17.04 } },
  { id: 'E-III', xz: [35, 34.4], footprint: { west: 6.9, east: 5.92, depth: 11.24 } }
];
