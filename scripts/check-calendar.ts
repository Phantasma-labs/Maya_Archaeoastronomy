// Dev-only sanity check for the Maya calendar engine — run with:
//   npm run check:calendar   (Node 24 executes .ts directly via type stripping;
// no test runner or new dependency — see the repo's "no test scripts" rule.)
import assert from 'node:assert/strict';
import {
  CALENDAR_ROUND,
  calendarRoundFromPair,
  dayCountFromGregorian,
  formatHaab,
  formatLongCount,
  formatTzolkin,
  gregorianToJdn,
  jdnToGregorian,
  jdnToJulian,
  longCount,
  longCountToDayCount,
  mayaDateFromDayCount,
  mayaDateFromGregorian,
  tzolkin,
  haab
} from '../src/core/calendar/maya.ts';
import {
  KEY_DAYS,
  dayOfYear,
  declination,
  noonAltitude,
  OBLIQUITY,
  sunriseAzimuth,
  zenithPassages
} from '../src/core/astro/sun.ts';
import {
  EARTH_PERIOD,
  SYNODIC_PERIOD,
  VENUS_PERIOD,
  conjunctionLongitude,
  keyMoments,
  venusSky
} from '../src/core/astro/venus.ts';

const g = (year: number, month: number, day: number) => ({ year, month, day });
const label = (d: ReturnType<typeof mayaDateFromGregorian>) =>
  `${formatLongCount(d.longCount!)} | ${formatTzolkin(d.tzolkin)} | ${formatHaab(d.haab)}`;

// ── Julian Day Number anchors ───────────────────────────────────────────
assert.equal(gregorianToJdn(g(2000, 1, 1)), 2451545, 'J2000 JDN');
assert.equal(gregorianToJdn(g(2012, 12, 21)), 2456283, '2012-12-21 JDN');
assert.deepEqual(jdnToGregorian(2456283), g(2012, 12, 21));
// Round trip over a wide range, including pre-Gregorian and BCE dates.
for (let jdn = 584283; jdn < 2500000; jdn += 997) {
  assert.equal(gregorianToJdn(jdnToGregorian(jdn)), jdn, `round-trip ${jdn}`);
}
// Gregorian reform: 15 Oct 1582 Gregorian == 5 Oct 1582 Julian.
assert.deepEqual(jdnToJulian(gregorianToJdn(g(1582, 10, 15))), g(1582, 10, 5));

// ── The 13.0.0.0.0 anchor (21 Dec 2012) ─────────────────────────────────
{
  const d = mayaDateFromGregorian(g(2012, 12, 21));
  assert.equal(label(d), "13.0.0.0.0 | 4 Ajaw | 3 K'ank'in");
  assert.equal(d.dayCount, 1872000);
}

// ── Epoch: 0.0.0.0.0 is 4 Ajaw 8 Kumk'u = 11 Aug 3114 BCE (proleptic Gregorian) = 6 Sep 3114 BCE (Julian). Astronomical year −3113 = 3114 BCE. ─
{
  const d = mayaDateFromDayCount(0);
  assert.equal(label(d), "0.0.0.0.0 | 4 Ajaw | 8 Kumk'u");
  assert.deepEqual(jdnToGregorian(d.jdn), g(-3113, 8, 11), 'Gregorian equivalent of the epoch');
  assert.deepEqual(jdnToJulian(d.jdn), g(-3113, 9, 6), 'Julian equivalent');
}

// ── Oracle: values read from the independent reference instrument for 2026-12-13 ──
{
  const d = mayaDateFromGregorian(g(2026, 12, 13));
  assert.equal(formatLongCount(d.longCount!), '13.0.14.3.5', 'Long Count');
  assert.equal(formatTzolkin(d.tzolkin), '13 Chikchan', "Tzolk'in");
  assert.equal(formatHaab(d.haab), '18 Mak', "Haab'");
  assert.equal(
    d.roundPosition + 1,
    17066,
    'Calendar Round day-of-round (reference shows it 1-based)'
  );
}

// ── Independent historical anchors: Calendar Round dates recorded on the monuments ──
// (the Calendar Round names are what the inscriptions state; the Long Count → name
// agreement is therefore a check of the engine against ancient evidence, not our own maths)
{
  const lc = (s: string) => {
    const [baktun, katun, tun, winal, kin] = s.split('.').map(Number);
    return mayaDateFromDayCount(longCountToDayCount({ baktun, katun, tun, winal, kin }));
  };
  const cr = (d: ReturnType<typeof lc>) => `${formatTzolkin(d.tzolkin)} ${formatHaab(d.haab)}`;
  assert.equal(cr(lc('9.8.9.13.0')), '8 Ajaw 13 Pop', 'Pakal birth (Palenque)');
  assert.equal(cr(lc('9.9.2.4.8')), '5 Lamat 1 Mol', 'Pakal accession (Palenque)');
  assert.equal(cr(lc('9.12.11.5.18')), "6 Etz'nab' 11 Yax", 'Pakal death (Palenque)');
  assert.equal(cr(lc('8.12.14.8.15')), '13 Men 3 Sip', 'Tikal Stela 29');
  assert.equal(cr(lc('7.16.3.2.13')), "6 B'en 16 Xul", 'Chiapa de Corzo Stela 2');
}

// ── Structural invariants ───────────────────────────────────────────────
// Long Count round trip, including the winal radix of 18.
for (let n = 0; n < 2_000_000; n += 313) {
  assert.equal(longCountToDayCount(longCount(n)!), n);
}
assert.equal(formatLongCount(longCount(360)!), '0.0.1.0.0', '360 days is one tun, not 18.0');
assert.equal(formatLongCount(longCount(359)!), '0.0.0.17.19', 'winal tops out at 17');
assert.equal(longCount(-1), null, 'before the epoch');

// Tzolk'in repeats every 260, Haab' every 365, both every 18,980.
for (const n of [0, 1, 259, 1000, 123456]) {
  assert.deepEqual(tzolkin(n + 260), { ...tzolkin(n) });
  assert.deepEqual(haab(n + 365), { ...haab(n) });
  assert.deepEqual(tzolkin(n + CALENDAR_ROUND), tzolkin(n));
  assert.deepEqual(haab(n + CALENDAR_ROUND), haab(n));
}
// The first time both repeat together is exactly 18,980 days later (no earlier return).
{
  const t0 = tzolkin(5000).position;
  const h0 = haab(5000).position;
  let first = 0;
  for (let k = 1; k <= CALENDAR_ROUND; k++) {
    if (tzolkin(5000 + k).position === t0 && haab(5000 + k).position === h0) {
      first = k;
      break;
    }
  }
  assert.equal(first, CALENDAR_ROUND);
}
// Pair → day inverse agrees with the forward functions, and impossible pairs return null.
{
  const n = 12345;
  assert.equal(calendarRoundFromPair(tzolkin(n).position, haab(n).position), n % CALENDAR_ROUND);
  // 1 Imix (position 0) with 1 Pop (position 1): 0 mod 5 ≠ 1 mod 5 → never occurs.
  assert.equal(calendarRoundFromPair(0, 1), null);
}
// Day numbering of the Tzolk'in: one full run through every coefficient and name.
{
  const seen = new Set<number>();
  for (let n = 0; n < 260; n++) seen.add(tzolkin(n).position);
  assert.equal(seen.size, 260);
}
// Haab': Wayeb' has exactly 5 days (0..4).
{
  const wayeb = new Set<number>();
  for (let n = 0; n < 365; n++) {
    const h = haab(n);
    if (h.monthIndex === 18) wayeb.add(h.day);
  }
  assert.deepEqual([...wayeb].sort(), [0, 1, 2, 3, 4]);
}
// Birthday-style input: same calendar day regardless of local time zone.
assert.equal(
  dayCountFromGregorian(g(2000, 3, 1)) - dayCountFromGregorian(g(2000, 2, 28)),
  2,
  '2000 is a leap year'
);

// ── Venus: synodic period, conjunction geometry, Maya 584 / 8-year / 65-cycle arithmetic ──
{
  const near2 = (a: number, b: number, eps: number, msg: string) =>
    assert.ok(Math.abs(a - b) < eps, `${msg}: ${a} !≈ ${b}`);
  near2(SYNODIC_PERIOD, 583.92, 0.01, 'synodic period');
  assert.ok(Math.round(SYNODIC_PERIOD) === 584);
  near2(1 / (1 / VENUS_PERIOD - 1 / EARTH_PERIOD), SYNODIC_PERIOD, 1e-9, 'synodic definition');
  // Inferior conjunction at t = 0: Venus between Earth and the Sun, lost in the glare.
  assert.equal(venusSky(0).phase, 'inferior-conjunction');
  assert.equal(venusSky(SYNODIC_PERIOD / 2).phase, 'superior-conjunction');
  // Just after inferior conjunction Venus is west of the Sun (morning star); just before, east.
  assert.equal(venusSky(60).phase, 'morning-star');
  assert.equal(venusSky(SYNODIC_PERIOD - 60).phase, 'evening-star');
  // Greatest elongation of a circular orbit = asin(0.7233) ≈ 46.3°
  const km = keyMoments();
  near2(Math.abs(venusSky(km.greatestWestern).elongation), 46.3, 0.2, 'greatest elongation');
  assert.ok(km.greatestWestern < SYNODIC_PERIOD / 2 && km.greatestEastern > SYNODIC_PERIOD / 2);
  // Five synodic periods ≈ eight years (2920 days = 8 × 365 = 5 × 584).
  assert.equal(5 * 584, 2920);
  assert.equal(8 * 365, 2920);
  near2(5 * SYNODIC_PERIOD, 2920, 0.5, 'five synodic periods ≈ 8 × 365 days');
  // Conjunctions step round Earth's orbit by ≈ 144° — the pentagram.
  const step =
    ((conjunctionLongitude(1) - conjunctionLongitude(0) + 2 * Math.PI) % (2 * Math.PI)) *
    (180 / Math.PI);
  near2(step, 215.5, 0.1, 'conjunction step (= −144.5°)');
  // Dresden Codex arithmetic
  assert.equal(236 + 90 + 250 + 8, 584);
  assert.equal(65 * 584, 37960);
  assert.equal(37960, 2 * CALENDAR_ROUND, '65 Venus cycles = 2 Calendar Rounds');
  assert.equal(37960 % 260, 0);
  assert.equal(37960 % 365, 0);
  assert.equal(584, 8 * 73, '584 = 8 × 73');
  assert.equal(365, 5 * 73, '365 = 5 × 73');
}

// ── Sun: declination, sunrise azimuth, zenith passages ──
{
  const near3 = (a: number, b: number, eps: number, msg: string) =>
    assert.ok(Math.abs(a - b) < eps, `${msg}: ${a} !≈ ${b}`);
  near3(declination(KEY_DAYS.juneSolstice), 23.44, 0.1, 'June solstice declination');
  near3(declination(KEY_DAYS.decemberSolstice), -23.44, 0.1, 'December solstice declination');
  near3(declination(KEY_DAYS.marchEquinox), 0, 0.6, 'March equinox declination');
  near3(declination(KEY_DAYS.septemberEquinox), 0, 0.6, 'September equinox declination');
  // At the equator on an equinox the Sun rises due east (minus refraction effect < 1°).
  near3(sunriseAzimuth(0, 0) ?? NaN, 90, 1, 'equatorial equinox sunrise');
  // Solstice sunrise at 20°N: geometric 64.9°; upper limb at −0.833° rises slightly further north → 64.6°
  near3(sunriseAzimuth(20, 23.44) ?? NaN, 64.62, 0.05, 'sunrise azimuth 20°N June solstice');
  // Symmetry about east, up to the −0.833° limb/refraction offset (which shifts both sunrises north)
  near3(
    (sunriseAzimuth(20, 23.44) ?? NaN) + (sunriseAzimuth(20, -23.44) ?? NaN),
    180,
    1,
    'solstice sunrise azimuths symmetric about east'
  );
  assert.equal(sunriseAzimuth(80, 23.44), null, 'midnight sun at 80°N in June');
  // Noon altitude 90° exactly at the zenith
  near3(noonAltitude(20.68, 20.68), 90, 1e-9, 'zenith altitude');
  // Zenith passages published for Chichén Itzá (≈ 20.7°N): ~23 May and ~21 Jul
  const chi = zenithPassages(20.68);
  assert.equal(chi.length, 2);
  near3(chi[0], dayOfYear(5, 23), 2.5, 'Chichén Itzá first zenith passage');
  near3(chi[1], dayOfYear(7, 21), 2.5, 'Chichén Itzá second zenith passage');
  // Malmström: at ≈ 14.9°N zenith passages 30 Apr and 13 Aug lie 260 days apart (Aug 13 → Apr 30)
  const cop = zenithPassages(14.9);
  assert.equal(cop.length, 2);
  near3(cop[0], dayOfYear(4, 30), 2, 'Izapa/Copán first zenith passage');
  near3(cop[1], dayOfYear(8, 13), 2, 'Izapa/Copán second zenith passage');
  near3(365 - cop[1] + cop[0], 260, 2.5, '260 days from 13 Aug to 30 Apr');
  // Tangent root at each tropic, and narrow pairs immediately inside it.
  for (const latitude of [OBLIQUITY, -OBLIQUITY, OBLIQUITY - 1e-6, -OBLIQUITY + 1e-6]) {
    const days = zenithPassages(latitude);
    assert.equal(days.length, Math.abs(latitude) === OBLIQUITY ? 1 : 2);
    for (const day of days) near3(declination(day), latitude, 1e-8, 'near-tropic zenith');
  }
  assert.equal(zenithPassages(-23.01).length, 2, 'fixed-year wrap keeps both passages');
  assert.equal(zenithPassages(30).length, 0, 'no zenith passage outside the tropics');
}

console.log('check-calendar: all assertions passed');
