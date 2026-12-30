import type { Claim } from '../../core/types/lesson.types';
import { longCountToDayCount } from '../../core/calendar/maya';

export const parseLongCount = (s: string): number => {
  const [baktun, katun, tun, winal, kin] = s.split('.').map(Number);
  return longCountToDayCount({ baktun, katun, tun, winal, kin });
};

/**
 * Long Count dates recorded on monuments, used by the "Dates in stone" topic.
 * `longCount` is what the inscription records; every other field shown to the
 * learner (Gregorian/Julian date, Tzolk'in, Haab') is computed by the engine.
 * scripts/check-calendar.ts verifies the computed Calendar Round names against
 * the names the scribes carved, so a drift in the engine fails loudly.
 */
export interface MonumentDate {
  id: string;
  title: string;
  place: string;
  longCount: string;
  /** What the inscription records. */
  summary: string;
  claims: Claim[];
}

export const MONUMENT_DATES: MonumentDate[] = [
  {
    id: 'chiapa-stela-2',
    title: 'Chiapa de Corzo, Stela 2',
    place: 'Chiapas, Mexico',
    longCount: '7.16.3.2.13',
    summary: 'One of the earliest Long Count dates known, from the first century BCE.',
    claims: [
      {
        status: 'documented',
        text: "The stela carries the Long Count 7.16.3.2.13, with the Tzolk'in/Haab' names 6 B'en 16 Xul."
      },
      {
        status: 'interpretation',
        text: 'Early Long Count dates occur outside the Classic Maya heartland, so which people first devised the system is debated.'
      }
    ]
  },
  {
    id: 'tikal-stela-29',
    title: 'Tikal, Stela 29',
    place: 'Petén, Guatemala',
    longCount: '8.12.14.8.15',
    summary: 'The earliest Long Count date recorded at Tikal.',
    claims: [
      {
        status: 'documented',
        text: 'Stela 29 records 8.12.14.8.15, 13 Men 3 Sip, in the Early Classic period (third century CE).'
      }
    ]
  },
  {
    id: 'pakal-birth',
    title: "K'inich Janaab' Pakal — birth",
    place: 'Palenque, Mexico',
    longCount: '9.8.9.13.0',
    summary: "Palenque's inscriptions record the birth of its long-reigning ruler.",
    claims: [
      {
        status: 'documented',
        text: 'The Palenque texts give his birth as 9.8.9.13.0, 8 Ajaw 13 Pop, and his accession as 9.9.2.4.8, 5 Lamat 1 Mol.'
      }
    ]
  },
  {
    id: 'pakal-death',
    title: "K'inich Janaab' Pakal — death",
    place: 'Palenque, Mexico',
    longCount: '9.12.11.5.18',
    summary: "The date of Pakal's death, recorded in the Temple of the Inscriptions.",
    claims: [
      {
        status: 'documented',
        text: "His death is recorded as 9.12.11.5.18, 6 Etz'nab' 11 Yax."
      },
      {
        status: 'documented',
        text: 'From birth to death is roughly 80 years by our reckoning — and the Long Count lets us measure the gap to the exact day.'
      }
    ]
  },
  {
    id: 'thirteen-baktun',
    title: "End of the 13th b'ak'tun",
    place: 'Count reading',
    longCount: '13.0.0.0.0',
    summary: 'The odometer reads 13.0.0.0.0 — then keeps counting.',
    claims: [
      {
        status: 'documented',
        text: "The Long Count reached 13.0.0.0.0 (4 Ajaw 3 K'ank'in) on 21 December 2012 in the GMT correlation, and continued to 13.0.0.0.1 the next day."
      },
      {
        status: 'documented',
        text: 'No surviving Maya text is known to say that the world would end on this date.'
      }
    ]
  }
];
