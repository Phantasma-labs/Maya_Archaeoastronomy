/**
 * A deliberately simple Earth–Venus model for teaching: circular, coplanar,
 * heliocentric orbits at constant speed. It reproduces the synodic period and
 * the character of Venus's visibility cycle (morning star, evening star, two
 * conjunctions) but not the small variations of the real, slightly elliptical
 * and inclined orbits. Time `t` is in days from an inferior conjunction.
 *
 * This is modern astronomy used to explain what the Maya observed; it is not a
 * model the Maya used, and the lessons label it that way.
 */

/** Sidereal orbital periods, days. */
export const EARTH_PERIOD = 365.256363;
export const VENUS_PERIOD = 224.700691;
/** Orbital radii in AU (Earth = 1). */
export const EARTH_RADIUS = 1;
export const VENUS_RADIUS = 0.723332;

/** Synodic period: the time for Venus to return to the same configuration seen from Earth. */
export const SYNODIC_PERIOD = 1 / (1 / VENUS_PERIOD - 1 / EARTH_PERIOD);

/** The Maya (Dresden Codex) round value for the synodic period. */
export const MAYA_VENUS_CYCLE = 584;

/** Dresden table counts, distinct from the visibility windows in venusSky. */
export const DRESDEN_INTERVALS = [236, 90, 250, 8] as const;

export interface Vec2 {
  x: number;
  y: number;
}

/** Heliocentric position at angle θ (counter-clockwise seen from above the north pole). */
const polar = (radius: number, angle: number): Vec2 => ({
  x: radius * Math.cos(angle),
  y: radius * Math.sin(angle)
});

export const earthAngle = (t: number): number => (2 * Math.PI * t) / EARTH_PERIOD;
export const venusAngle = (t: number): number => (2 * Math.PI * t) / VENUS_PERIOD;

export const earthPosition = (t: number): Vec2 => polar(EARTH_RADIUS, earthAngle(t));
export const venusPosition = (t: number): Vec2 => polar(VENUS_RADIUS, venusAngle(t));

export type VenusPhase =
  | 'inferior-conjunction' // Venus between Earth and Sun: lost in the glare
  | 'superior-conjunction' // Venus behind the Sun: lost in the glare
  | 'morning-star' // west of the Sun: rises before it
  | 'evening-star'; // east of the Sun: sets after it

export interface VenusSky {
  /** Signed angle Sun–Earth–Venus in degrees: negative = west of the Sun (morning), positive = east (evening). */
  elongation: number;
  phase: VenusPhase;
  /** Distance Earth–Venus in AU. */
  distance: number;
}

/** Angular separation below which Venus is treated as lost in the Sun's glare. */
export const GLARE_DEGREES = 8;

export function venusSky(t: number): VenusSky {
  const e = earthPosition(t);
  const v = venusPosition(t);
  const toSun = { x: -e.x, y: -e.y };
  const toVenus = { x: v.x - e.x, y: v.y - e.y };
  const dot = toSun.x * toVenus.x + toSun.y * toVenus.y;
  const cross = toSun.x * toVenus.y - toSun.y * toVenus.x;
  const distance = Math.hypot(toVenus.x, toVenus.y);
  const magnitude = (Math.atan2(Math.abs(cross), dot) * 180) / Math.PI;
  // cross < 0 → Venus west of the Sun (counter-clockwise orbits, north-up view).
  const elongation = cross < 0 ? -magnitude : magnitude;
  let phase: VenusPhase;
  if (magnitude < GLARE_DEGREES) {
    // Same side of the Sun as Earth → between us and the Sun (inferior).
    phase = v.x * e.x + v.y * e.y > 0 ? 'inferior-conjunction' : 'superior-conjunction';
  } else {
    phase = elongation < 0 ? 'morning-star' : 'evening-star';
  }
  return { elongation, phase, distance };
}

/** Days (within one synodic period from inferior conjunction) of the four key moments. */
export function keyMoments(): {
  inferiorConjunction: number;
  greatestWestern: number;
  superiorConjunction: number;
  greatestEastern: number;
} {
  let west = { t: 0, e: 0 };
  let east = { t: 0, e: 0 };
  const steps = Math.ceil(SYNODIC_PERIOD * 4);
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * SYNODIC_PERIOD;
    const { elongation } = venusSky(t);
    if (elongation < west.e) west = { t, e: elongation };
    if (elongation > east.e) east = { t, e: elongation };
  }
  return {
    inferiorConjunction: 0,
    greatestWestern: west.t,
    superiorConjunction: SYNODIC_PERIOD / 2,
    greatestEastern: east.t
  };
}

/** Earth's heliocentric longitude (radians, wrapped to [0, 2π)) at the n-th inferior conjunction. */
export function conjunctionLongitude(n: number): number {
  const a = earthAngle(n * SYNODIC_PERIOD) % (2 * Math.PI);
  return a < 0 ? a + 2 * Math.PI : a;
}
