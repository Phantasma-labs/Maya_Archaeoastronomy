import { InstrumentLessonConfig } from '../../core/types/lesson.types';

export const numeralStone = '/assets/lesson_01/o1-limestone.webp';

/**
 * Lesson 03 — Counting Time: bar-and-dot numerals, place value and the Long
 * Count. Source text: LearningMaterial/lesson_03.md.
 */
export const lesson03Config: InstrumentLessonConfig = {
  id: '03',
  slug: '03',
  kind: 'instrument',
  title: 'Counting Time: Numerals, Zero and the Long Count',
  subtitle: "Base 20, the shell, and the b'ak'tun odometer",
  tagline:
    'Build numbers from bars and dots, discover why the Long Count rolls over at 18, and read the dates carved on real monuments.',
  thumbnail: '/assets/landing/lesson-03-thumb.webp',
  status: 'available',
  difficulty: 'Introductory',
  duration: '15 min interactive study',

  content: {
    defaultTopicId: 'numerals',
    monumentName: 'The Long Count',
    timePeriod: 'Late Preclassic to Postclassic (Long Count dates from c. 36 BCE)',
    culture: 'Maya civilization (and neighbouring Isthmian traditions)',
    overview:
      'Maya scribes wrote numbers with dots, bars and a shell for zero, in a positional base-20 system. The Long Count stacks those numerals into five places and counts days from a fixed starting point, so that one number names one day for thousands of years.',
    topics: [
      {
        id: 'numerals',
        title: 'Bars, dots & the shell',
        summary:
          'A dot is one, a bar is five, and a shell is zero. Stack the digits and each place is worth twenty times the one below.',
        details: [
          'Digits run 0–19: up to four dots over up to three bars.',
          'Stacked vertically, the places are worth 1, 20, 400, 8,000 …'
        ],
        keyFact: 'Zero needs a symbol of its own — otherwise 20 and 1 would look the same.',
        claims: [
          {
            status: 'documented',
            text: 'Maya numerals combine dots (1) and bars (5); a shell-like glyph writes zero. Together they cover the twenty digits 0–19.'
          },
          {
            status: 'documented',
            text: 'The system is positional: a numeral stacked above another is worth twenty times as much. The Long Count uses a shell as a placeholder zero in such stacks.'
          },
          {
            status: 'documented',
            text: 'Base 20 (vigesimal) is also visible in the Yucatec Maya number words, which are still spoken today.'
          },
          {
            status: 'interpretation',
            text: 'The usual explanation for base 20 is counting on fingers and toes; the texts do not state why the Maya chose it.'
          }
        ]
      },
      {
        id: 'long-count',
        title: 'The Long Count',
        summary:
          'Five places count days since a fixed starting point. Turn the places and watch the odometer carry — notice where it rolls at 18, not 20.',
        details: [
          "Places: b'ak'tun 144,000 days, k'atun 7,200, tun 360, winal 20, k'in 1.",
          'The winal place rolls over at 18, so 18 × 20 = 360 days make a tun.'
        ],
        keyFact:
          '13.0.0.0.0 = 1,872,000 days after 0.0.0.0.0 — an odometer reading, not a countdown.',
        claims: [
          {
            status: 'documented',
            text: "The Long Count writes a day as a count of b'ak'tuns, k'atuns, tuns, winals and k'ins elapsed since a fixed starting point, 0.0.0.0.0."
          },
          {
            status: 'documented',
            text: 'Each numeral is 0–19, except the winal, which only runs 0–17. 18 winals × 20 days = 360 days, a tun — close to a year.'
          },
          {
            status: 'documented',
            text: "The starting point falls in 3114 BCE in the common (GMT) correlation. It is a count's zero, not the date of any recorded event."
          },
          {
            status: 'documented',
            text: "Dates were usually followed by their Tzolk'in and Haab' names, so a reader could check the count against the Calendar Round (Lesson 02)."
          },
          {
            status: 'interpretation',
            text: 'What the starting date meant to the Maya — a mythological creation date is the usual reading — is inferred from texts, not stated in one.'
          }
        ]
      },
      {
        id: 'monuments',
        title: 'Dates in stone',
        summary:
          'Convert real monument dates and check them: the calendar names we compute must match what the scribes wrote.',
        details: [
          'Chiapa de Corzo Stela 2, Tikal Stela 29, and Palenque dates of K’inich Janaab’ Pakal.',
          'Each Long Count date is converted with the GMT correlation.'
        ],
        keyFact:
          "Our engine reproduces the Tzolk'in and Haab' names the scribes carved beside each Long Count.",
        claims: [
          {
            status: 'documented',
            text: "The historical monument dates are recorded with their Tzolk'in and Haab' names; those names agree with the Long Count. The 2012 count reading demonstrates the rollover rather than a newly carved inscription."
          },
          {
            status: 'mixed',
            text: 'The Gregorian equivalent depends on a correlation constant chosen by scholars (here GMT 584283); the Maya texts themselves only fix the relative counts.'
          }
        ]
      }
    ],
    archaeologicalNotes:
      'Equivalent dates use the GMT correlation (584283). Publications often quote the Julian date before October 1582, so both are shown. The count rolls from 12.19.19.17.19 to 13.0.0.0.0 on 21 December 2012 (GMT) and simply continues to 13.0.0.0.1 — no ancient text is known to predict an end of the world on that day.'
  }
};
