import { InstrumentLessonConfig } from '../../core/types/lesson.types';

// Source filenames use older spellings. Preserve the core's day order and display names.
export const tzolkinOpening = {
  limestone: '/assets/lesson_01/o1-limestone.webp',
  signs: [
    'Imix',
    'Ik',
    'Akbal',
    'Kan',
    'Chikchan',
    'Kimi',
    'Manik',
    'Lamat',
    'Muluk',
    'Ok',
    'Chuwen',
    'Eb',
    'Ben',
    'Ix',
    'Men',
    'Kib',
    'Kaban',
    'Etznab',
    'Kawak',
    'Ajaw'
  ].map((sign, index) => {
    const file = 'MAYA-g-log-cal-D' + String(index + 1).padStart(2, '0') + '-' + sign + '.png';
    return {
      url: '/assets/lesson_02/' + file,
      source: 'https://commons.wikimedia.org/wiki/File:' + file
    };
  })
};

/**
 * Lesson 02 — the Calendar Machine. Source text: LearningMaterial/lesson_02.md.
 * Every claim carries an evidence status (see lesson_01 tone rule); documented claims show no chip, interpretations do.
 */
export const lesson02Config: InstrumentLessonConfig = {
  id: '02',
  slug: '02',
  kind: 'instrument',
  title: 'The Calendar Machine: Two Wheels, One Date',
  subtitle: "Tzolk'in, Haab' and the Calendar Round",
  tagline:
    'Turn the cogs of the 260-day and 365-day counts, watch a date return after 18,980 days, and find your own birthday in the Maya calendar.',
  thumbnail: '/assets/landing/lesson-02-thumb.webp',
  status: 'available',
  difficulty: 'Introductory',
  duration: '15 min interactive study',

  content: {
    defaultTopicId: 'tzolkin',
    monumentName: 'The Calendar Round',
    timePeriod: 'Preclassic origins; in use through the Classic and Postclassic periods',
    culture: 'Maya civilization (a shared Mesoamerican calendrical tradition)',
    overview:
      "The Maya kept two counts side by side: a 260-day sacred count (Tzolk'in) and a 365-day year (Haab'). Every day carries a name from each. Because the counts are different lengths, a given pair of names comes back only after 18,980 days — the Calendar Round, about 52 years.",
    topics: [
      {
        id: 'tzolkin',
        title: "Tzolk'in · 260 days",
        summary:
          'Thirteen numbers and twenty day names turn together. Each day advances both cogs by one tooth.',
        details: [
          'The coefficient cog has 13 teeth and the day-name cog has 20.',
          '13 and 20 share no common factor, so a pair repeats only after 13 × 20 = 260 days.'
        ],
        keyFact: '13 × 20 = 260 distinct days before any pair repeats.',
        claims: [
          {
            status: 'documented',
            text: "The Tzolk'in pairs a number from 1 to 13 with one of 20 day names. Both advance by one each day, so 1 Imix is followed by 2 Ik', then 3 Ak'b'al."
          },
          {
            status: 'documented',
            text: '13 and 20 share no common factor, so a given pair does not return for 13 × 20 = 260 days.'
          },
          {
            status: 'documented',
            text: 'The 260-day count appears in Maya inscriptions and codices, and daykeepers in some Maya communities still keep it today.'
          },
          {
            status: 'interpretation',
            text: 'Why 260? Proposals include the length of human gestation, intervals in the agricultural year, and astronomical cycles. No single origin is established.'
          },
          {
            status: 'documented',
            text: 'Day names here are Yucatec Maya forms. Classic-period inscriptions used other readings, and the English glosses are conventional and in some cases disputed.'
          }
        ]
      },
      {
        id: 'haab',
        title: "Haab' · 365 days",
        summary:
          'Eighteen months of twenty days plus a five-day Wayeb’. The day cog carries into the month cog like an odometer.',
        details: [
          'The day cog counts 0–19; when it wraps, the month cog advances one position.',
          "The nineteenth month, Wayeb', has only five days."
        ],
        keyFact:
          '18 × 20 + 5 = 365 — and no leap day, so the Haab’ slowly drifts against the seasons.',
        claims: [
          {
            status: 'documented',
            text: "The Haab' has 18 months of 20 days (numbered 0–19) and a 5-day period, Wayeb', for 365 days."
          },
          {
            status: 'documented',
            text: "Day 0 of a month is its 'seating' (for example, the Seating of Pop); Classic inscriptions use this notation."
          },
          {
            status: 'documented',
            text: "No leap-day correction is attested for the Haab'. Against a tropical year of about 365.2422 days it slips roughly one day every four years."
          },
          {
            status: 'mixed',
            text: "Sixteenth-century Spanish sources report that the five Wayeb' days were thought unlucky. How far that reflects Classic-period belief is uncertain."
          },
          {
            status: 'interpretation',
            text: 'The 365 stairs-and-platform count read into El Castillo (Lesson 01) is an interpretation, not a documented design intent.'
          }
        ]
      },
      {
        id: 'calendar-round',
        title: 'Calendar Round · 18,980',
        summary:
          'Run both machines together. A Tzolk’in–Haab’ pair returns only after 18,980 days — 52 Haab’ years.',
        details: [
          '18,980 = 52 × 365 = 73 × 260.',
          'Only 18,980 of the 94,900 imaginable pairs are real dates, because 260 and 365 share a factor of 5.'
        ],
        keyFact: 'Same pair of names every 18,980 days ≈ 51.97 solar years.',
        claims: [
          {
            status: 'documented',
            text: "The least common multiple of 260 and 365 is 18,980 = 52 × 365 = 73 × 260. The same Tzolk'in–Haab' combination recurs every 18,980 days."
          },
          {
            status: 'documented',
            text: "This is the same pair of names coming back, not the calendars 'realigning'. Nothing new begins after 18,980 days; the combination simply repeats."
          },
          {
            status: 'documented',
            text: '260 and 365 share a factor of 5, so only one pair in five is a real date: 18,980 of the 94,900 combinations ever occur.'
          },
          {
            status: 'documented',
            text: 'Calendar Round dates are common in Maya texts. Because a date repeats about every 52 years, long-range dating used the Long Count (Lesson 03).'
          },
          {
            status: 'interpretation',
            text: 'Whether the recurrence of the number 52 in El Castillo (Lesson 01) was meant to echo the Calendar Round cannot be demonstrated archaeologically.'
          }
        ]
      }
    ],
    archaeologicalNotes:
      "Dates here use the GMT correlation (584283), the convention most Mayanists follow. It is a scholarly correlation between the Maya count and our calendar, supported by converging evidence but not a measurement; other correlations differ by a few days. The 'Today' button and the date lookup convert proleptic Gregorian dates."
  }
};
