import {
  calendarRoundFromPair,
  tzolkin,
  haab,
  HAAB_NAMES,
  TZOLKIN_NAMES
} from '../../core/calendar/maya';

// Both renderers and the hit targets use the same 1920-wide artboard.
export const layouts = {
  tzolkin: [
    { n: 13, x: 894, dir: 1, radius: 234, inner: 106, labels: 153 },
    { n: 20, x: 1488, dir: -1, radius: 360, inner: 171, labels: 276 }
  ],
  round: [
    { n: 20, x: 921, dir: 1, radius: 284, inner: 146, labels: 212 },
    { n: 19, x: 1558, dir: -1, radius: 302, inner: 157, labels: 223 }
  ],
  haab: [
    { n: 20, x: 921, dir: 1, radius: 284, inner: 146, labels: 205 },
    { n: 19, x: 1558, dir: -1, radius: 302, inner: 157, labels: 223 }
  ]
};
export type Calendar = keyof typeof layouts;

export function slotName(calendar: Calendar, index: number) {
  return (calendar === 'haab' ? HAAB_NAMES : TZOLKIN_NAMES)[index].replace(/'/g, '’');
}

// Resolve the starting pair (8 Lamat, 11 Pop) through the calendar engine.
const pair = calendarRoundFromPair(7, 11);
if (pair === null) throw new Error('Invalid starting pair');
export const roundOrigin = pair;
export function roundDate(elapsed: number) {
  const day = roundOrigin + elapsed;
  return { sacred: tzolkin(day), solar: haab(day) };
}

// At position zero both teaching wheels should point at 0 Pop.
export function yearDay(position: number) {
  return haab(position - haab(0).position);
}

// Interpolate between adjacent calendar dates. Only turn the month when it changes.
// Take the short arc across the 19→0 seam and back through the five Wayeb’ slots.
export function dialState(calendar: Calendar, position: number) {
  if (calendar === 'tzolkin') return { day: position, month: position, wayeb: false };
  const i = Math.floor(position),
    fraction = position - i;
  if (calendar === 'round') {
    const { sacred, solar } = roundDate(i);
    const carry = solar.monthIndex !== roundDate(i + 1).solar.monthIndex;
    return {
      day: sacred.nameIndex + fraction,
      month: solar.monthIndex + (carry ? fraction : 0),
      wayeb: false
    };
  }
  const a = yearDay(i),
    b = yearDay(i + 1);
  const to = b.day === 0 && a.day === 19 ? 20 : b.day;
  return {
    day: a.day + (to - a.day) * fraction,
    month: a.monthIndex + (a.monthIndex === b.monthIndex ? 0 : fraction),
    wayeb: yearDay(Math.round(position)).monthIndex === 18
  };
}

export function pairAt(day: number) {
  const { sacred, solar } = roundDate(day);
  return {
    sacred,
    solar,
    left: sacred.number + ' ' + slotName('tzolkin', sacred.nameIndex),
    right: solar.day + ' ' + slotName('haab', solar.monthIndex)
  };
}
