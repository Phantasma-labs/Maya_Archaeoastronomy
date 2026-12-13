/**
 * Low-precision solar geometry for teaching horizon astronomy. Accurate to a
 * fraction of a degree in declination (about a day in date), which is finer
 * than any alignment claim discussed in the lessons can resolve.
 *
 * Days use a fixed 365-day year (day 1 = 1 January) — the Haab' count, which
 * has no leap days, makes that a deliberate choice rather than an oversight.
 */

const DEG = Math.PI / 180;

export const OBLIQUITY = 23.44; // degrees
/** Sun's upper limb on the horizon: semi-diameter (0.27°) + refraction (0.57°). */
export const SUNRISE_ALTITUDE = -0.833;

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
] as const;

/** Day of year (1..365) for a month (1..12) and day. */
export function dayOfYear(month: number, day: number): number {
  let d = day;
  for (let m = 0; m < month - 1; m++) d += MONTH_DAYS[m];
  return d;
}

/** "21 Jun" for a (possibly fractional) day of year in 1..365. */
export function formatDayOfYear(day: number): string {
  let d = Math.round(day);
  if (d < 1) d += 365;
  if (d > 365) d -= 365;
  for (let m = 0; m < 12; m++) {
    if (d <= MONTH_DAYS[m]) return `${d} ${MONTH_NAMES[m]}`;
    d -= MONTH_DAYS[m];
  }
  return '31 Dec';
}

/** Solar declination in degrees for a day of year (fractional allowed). */
export function declination(day: number): number {
  const angle = 0.98565 * (day + 10) + 1.914 * Math.sin(0.98565 * (day - 2) * DEG);
  return -Math.asin(Math.sin(OBLIQUITY * DEG) * Math.cos(angle * DEG)) / DEG;
}

/**
 * Azimuth of sunrise in degrees clockwise from true north (east ≈ 90°) for an
 * observer at `latitude` (degrees north) with a horizon `horizonAltitude`
 * degrees above the mathematical horizon. Returns null if the Sun does not
 * rise (polar night) or never sets (midnight sun).
 */
export function sunriseAzimuth(latitude: number, decl: number, horizonAltitude = 0): number | null {
  const phi = latitude * DEG;
  const dec = decl * DEG;
  const h = (horizonAltitude + SUNRISE_ALTITUDE) * DEG;
  const c = (Math.sin(dec) - Math.sin(phi) * Math.sin(h)) / (Math.cos(phi) * Math.cos(h));
  if (c < -1 || c > 1) return null;
  return Math.acos(c) / DEG;
}

/** Sunset azimuth is the mirror image of sunrise about the meridian. */
export const sunsetAzimuth = (
  latitude: number,
  decl: number,
  horizonAltitude = 0
): number | null => {
  const a = sunriseAzimuth(latitude, decl, horizonAltitude);
  return a === null ? null : 360 - a;
};

/** Sun's altitude at local solar noon, degrees (can exceed 90 only conceptually; here folded to ≤ 90). */
export function noonAltitude(latitude: number, decl: number): number {
  return 90 - Math.abs(latitude - decl);
}

/**
 * Days of year (fractional) on which the Sun is at the zenith at local noon —
 * i.e. declination equals latitude. Empty outside the tropics; one day at the
 * tropic itself; otherwise two.
 */
export function zenithPassages(latitude: number): number[] {
  if (Math.abs(latitude) > OBLIQUITY) return [];
  const out: number[] = [];
  let prev = declination(1) - latitude;
  for (let d = 2; d <= 366; d++) {
    const cur = declination(((d - 1) % 365) + 1) - latitude;
    if (prev === 0 || prev * cur < 0) {
      // Linear interpolation between day d-1 and d.
      const t = prev === 0 ? 0 : prev / (prev - cur);
      out.push(d - 1 + t);
    }
    prev = cur;
  }
  // Keep within 1..365 and drop the wrap duplicate.
  return out.filter((x) => x >= 1 && x < 366).slice(0, 2);
}

/** The four standard moments, as days of year. */
export const KEY_DAYS = {
  marchEquinox: 79,
  juneSolstice: 172,
  septemberEquinox: 265,
  decemberSolstice: 355
} as const;

/**
 * Days of year when the sunrise azimuth equals `azimuth` (degrees), found by
 * scanning one year. Used to ask: on which dates does the Sun rise over a
 * given marker?
 */
export function datesOfSunriseAzimuth(
  latitude: number,
  azimuth: number,
  horizonAltitude = 0
): number[] {
  const out: number[] = [];
  const f = (d: number): number | null => {
    const a = sunriseAzimuth(latitude, declination(d), horizonAltitude);
    return a === null ? null : a - azimuth;
  };
  let prev = f(1);
  for (let d = 2; d <= 366; d++) {
    const cur = f(((d - 1) % 365) + 1);
    if (prev !== null && cur !== null && prev * cur <= 0 && prev !== cur) {
      out.push(d - 1 + prev / (prev - cur));
    }
    prev = cur;
  }
  return out.filter((x) => x >= 1 && x < 366);
}
