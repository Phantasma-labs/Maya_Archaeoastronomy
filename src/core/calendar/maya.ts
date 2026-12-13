/**
 * Maya calendar engine — pure integer arithmetic, no Date objects.
 *
 * Why no `Date`: `new Date('YYYY-MM-DD')` parses as UTC midnight but every
 * getter reads local time, which shifts the day by one in the Americas. All
 * conversions here go through a Julian Day Number instead.
 *
 * Correlation: the GMT constant 584283 (Goodman–Martínez–Thompson), the
 * correlation used by most Mayanists. A day count N is days since the Long
 * Count epoch 0.0.0.0.0 (4 Ajaw 8 Kumk'u); N = JDN − 584283. This is a
 * scholarly convention, not a measurement — other correlations (e.g. 584285)
 * exist and shift every Gregorian date by two days.
 *
 * Verified against known anchors in scripts/check-calendar.ts.
 */

/** Goodman–Martínez–Thompson correlation constant (JDN of 0.0.0.0.0). */
export const GMT_CORRELATION = 584283;

export const TZOLKIN_LENGTH = 260;
export const HAAB_LENGTH = 365;
/** 18,980 days = 52 Haab' years = 73 Tzolk'in rounds. */
export const CALENDAR_ROUND = 18980;

/** Tzolk'in day names, in cycle order (Yucatec Maya, colonial/modern spellings). */
export const TZOLKIN_NAMES = [
  'Imix',
  "Ik'",
  "Ak'b'al",
  "K'an",
  'Chikchan',
  'Kimi',
  "Manik'",
  'Lamat',
  'Muluk',
  'Ok',
  'Chuwen',
  "Eb'",
  "B'en",
  'Ix',
  'Men',
  "K'ib'",
  "Kab'an",
  "Etz'nab'",
  'Kawak',
  'Ajaw'
] as const;

/**
 * Conventional English glosses for the day names. Several are debated or
 * differ between sources and between the colonial names and Classic-period
 * readings, so treat them as common labels rather than settled translations.
 */
export const TZOLKIN_GLOSS = [
  'water-lily / crocodile (disputed)',
  'wind, breath',
  'night, darkness',
  'ripe, yellow',
  'serpent (uncertain)',
  'death',
  'deer',
  'star, Venus (conventional)',
  'water, rain (disputed)',
  'dog',
  'monkey, artisan',
  'stairs / tooth (disputed)',
  'reed',
  'jaguar',
  'eagle / ruler (disputed)',
  'owl / wax (disputed)',
  'earth',
  'flint',
  'storm',
  'lord, sun king'
] as const;

/** Haab' month names; the 19th, Wayeb', has only 5 days. */
export const HAAB_NAMES = [
  'Pop',
  "Wo'",
  'Sip',
  "Sotz'",
  'Sek',
  'Xul',
  "Yaxk'in",
  'Mol',
  "Ch'en",
  'Yax',
  "Sak'",
  'Keh',
  'Mak',
  "K'ank'in",
  "Muwan'",
  'Pax',
  "K'ayab'",
  "Kumk'u",
  "Wayeb'"
] as const;

/** Haab' day-of-year of 0.0.0.0.0 (8 Kumk'u = 17×20 + 8). */
const HAAB_EPOCH_OFFSET = 17 * 20 + 8;

const mod = (a: number, n: number): number => ((a % n) + n) % n;

// ── Gregorian / Julian ↔ Julian Day Number ───────────────────────────────

export interface CivilDate {
  year: number; // astronomical numbering: 1 BCE = 0, 2 BCE = −1
  month: number; // 1..12
  day: number; // 1..31
}

/** Julian Day Number of a proleptic Gregorian date (integer, noon-based). */
export function gregorianToJdn({ year, month, day }: CivilDate): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** Proleptic Gregorian date of a Julian Day Number. */
export function jdnToGregorian(jdn: number): CivilDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: 100 * b + d - 4800 + Math.floor(m / 10)
  };
}

/** Date in the Julian calendar (the one in use before 15 Oct 1582 Gregorian). */
export function jdnToJulian(jdn: number): CivilDate {
  const c = jdn + 32082;
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: d - 4800 + Math.floor(m / 10)
  };
}

/** First day of the Gregorian calendar: 15 Oct 1582 (= 5 Oct 1582 Julian). */
export const GREGORIAN_REFORM_JDN = gregorianToJdn({ year: 1582, month: 10, day: 15 });

/** Days in a proleptic Gregorian month (for input validation). */
export function daysInGregorianMonth(year: number, month: number): number {
  return (
    gregorianToJdn({ year: month === 12 ? year + 1 : year, month: (month % 12) + 1, day: 1 }) -
    gregorianToJdn({ year, month, day: 1 })
  );
}

// ── Day count ↔ calendar positions ───────────────────────────────────────

/** Days since 0.0.0.0.0 for a proleptic Gregorian date. */
export function dayCountFromGregorian(date: CivilDate): number {
  return gregorianToJdn(date) - GMT_CORRELATION;
}

export function dayCountToJdn(dayCount: number): number {
  return dayCount + GMT_CORRELATION;
}

export interface TzolkinDay {
  /** Coefficient 1..13. */
  number: number;
  /** Index into TZOLKIN_NAMES (0 = Imix … 19 = Ajaw). */
  nameIndex: number;
  /** Position in the 260-day round, 0..259 (0 = 1 Imix). */
  position: number;
}

/** Tzolk'in position of a day count. 0.0.0.0.0 is 4 Ajaw. */
export function tzolkin(dayCount: number): TzolkinDay {
  const number = mod(dayCount + 3, 13) + 1;
  const nameIndex = mod(dayCount + 19, 20);
  // CRT of (number-1 mod 13, nameIndex mod 20) → position mod 260.
  // 260 = 13 × 20 and gcd(13, 20) = 1, so this is unique.
  let position = 0;
  for (let p = nameIndex; p < TZOLKIN_LENGTH; p += 20) {
    if (p % 13 === number - 1) {
      position = p;
      break;
    }
  }
  return { number, nameIndex, position };
}

export interface HaabDay {
  /** Index into HAAB_NAMES (0 = Pop … 18 = Wayeb'). */
  monthIndex: number;
  /** Day within the month, 0..19 (0..4 for Wayeb'). */
  day: number;
  /** Day of the 365-day year, 0..364 (0 = 0 Pop). */
  position: number;
}

/** Haab' position of a day count. 0.0.0.0.0 is 8 Kumk'u. */
export function haab(dayCount: number): HaabDay {
  const position = mod(dayCount + HAAB_EPOCH_OFFSET, HAAB_LENGTH);
  return { monthIndex: Math.floor(position / 20), day: position % 20, position };
}

export interface LongCount {
  baktun: number;
  katun: number;
  tun: number;
  winal: number;
  kin: number;
}

/** Day-length of each Long Count place, largest first. */
export const LONG_COUNT_PLACES = [
  { key: 'baktun', days: 144000, radix: 20, label: "B'ak'tun" },
  { key: 'katun', days: 7200, radix: 20, label: "K'atun" },
  { key: 'tun', days: 360, radix: 20, label: 'Tun' },
  { key: 'winal', days: 20, radix: 18, label: 'Winal' },
  { key: 'kin', days: 1, radix: 20, label: "K'in" }
] as const;

/** Long Count of a non-negative day count. Returns null before 0.0.0.0.0. */
export function longCount(dayCount: number): LongCount | null {
  if (!Number.isInteger(dayCount) || dayCount < 0) return null;
  const baktun = Math.floor(dayCount / 144000);
  let rest = dayCount % 144000;
  const katun = Math.floor(rest / 7200);
  rest %= 7200;
  const tun = Math.floor(rest / 360);
  rest %= 360;
  const winal = Math.floor(rest / 20);
  const kin = rest % 20;
  return { baktun, katun, tun, winal, kin };
}

export function longCountToDayCount(lc: LongCount): number {
  return lc.baktun * 144000 + lc.katun * 7200 + lc.tun * 360 + lc.winal * 20 + lc.kin;
}

export const formatLongCount = (lc: LongCount): string =>
  `${lc.baktun}.${lc.katun}.${lc.tun}.${lc.winal}.${lc.kin}`;

/** "13 Chikchan" */
export const formatTzolkin = (t: TzolkinDay): string => `${t.number} ${TZOLKIN_NAMES[t.nameIndex]}`;

/** "18 Mak" (the 0th day of a month is conventionally written "Seating of …"). */
export const formatHaab = (h: HaabDay): string =>
  `${h.day === 0 ? 'Seating of' : h.day} ${HAAB_NAMES[h.monthIndex]}`;

/**
 * Position within the 18,980-day Calendar Round, 0..18979, counted from the
 * round that started at 4 Ajaw 8 Kumk'u. Tzolk'in and Haab' both depend only
 * on this value, so it identifies the (Tzolk'in, Haab') pair uniquely.
 */
export const calendarRoundPosition = (dayCount: number): number => mod(dayCount, CALENDAR_ROUND);

/**
 * Day count (0..18979 within the round that starts at 4 Ajaw 8 Kumk'u) of a
 * Tzolk'in/Haab' pair, or null if the pair never occurs. Only pairs whose
 * positions agree mod gcd(260, 365) = 5 exist: 18,980 of the 94,900 possible
 * pairs are real dates.
 */
export function calendarRoundFromPair(
  tzolkinPosition: number,
  haabPosition: number
): number | null {
  for (let n = 0; n < CALENDAR_ROUND; n++) {
    if (
      mod(tzolkin(n).position, TZOLKIN_LENGTH) === tzolkinPosition &&
      haab(n).position === haabPosition
    ) {
      return n;
    }
  }
  return null;
}

export interface MayaDate {
  dayCount: number;
  jdn: number;
  longCount: LongCount | null;
  tzolkin: TzolkinDay;
  haab: HaabDay;
  /** Position within the Calendar Round, 0..18979. */
  roundPosition: number;
}

export function mayaDateFromDayCount(dayCount: number): MayaDate {
  return {
    dayCount,
    jdn: dayCountToJdn(dayCount),
    longCount: longCount(dayCount),
    tzolkin: tzolkin(dayCount),
    haab: haab(dayCount),
    roundPosition: calendarRoundPosition(dayCount)
  };
}

export const mayaDateFromGregorian = (date: CivilDate): MayaDate =>
  mayaDateFromDayCount(dayCountFromGregorian(date));

/** Human label for a civil date: ISO-like, with an era suffix for BCE. */
export function formatCivil({ year, month, day }: CivilDate): string {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  if (year <= 0) return `${1 - year} BCE-${mm}-${dd}`;
  return `${String(year).padStart(4, '0')}-${mm}-${dd}`;
}
