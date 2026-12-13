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
  assert.equal(cr(lc('9.8.9.13.0')), "8 Ajaw 13 Pop", 'Pakal birth (Palenque)');
  assert.equal(cr(lc('9.9.2.4.8')), "5 Lamat 1 Mol", 'Pakal accession (Palenque)');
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

console.log('check-calendar: all assertions passed');
