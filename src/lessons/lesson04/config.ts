import { InstrumentLessonConfig } from '../../core/types/lesson.types';

export const skyHorizon = '/assets/lesson_01/o1-horizon.webp';
export const codexStone = '/assets/lesson_01/o1-limestone.webp';

/**
 * Lesson 04 — the Venus Machine. Source text: LearningMaterial/lesson_04.md.
 * The orbit model is modern astronomy used to explain what the Maya observed.
 */
export const lesson04Config: InstrumentLessonConfig = {
  id: '04',
  slug: '04',
  kind: 'instrument',
  title: 'The Venus Machine: 584 Days, Five Cycles, Eight Years',
  subtitle: 'The synodic cycle and the Dresden Codex Venus table',
  tagline:
    'Watch Earth and Venus chase each other round the Sun, see why Venus vanishes twice per cycle, and discover how the Maya fitted 584 days into their calendar.',
  thumbnail: '/assets/landing/lesson-04-thumb.webp',
  status: 'available',
  difficulty: 'Intermediate',
  duration: '20 min interactive study',

  content: {
    defaultTopicId: 'orbits',
    monumentName: 'The Venus Cycle',
    timePeriod: 'Dresden Codex (Postclassic, copying older material); Classic inscriptions',
    culture: 'Maya civilization',
    overview:
      'Venus is the brightest planet and it keeps a precise rhythm: about 584 days from one appearance as morning star to the next. The Maya tracked it carefully; the Dresden Codex contains a table that fits Venus into the same day counts as the rest of the calendar.',
    topics: [
      {
        id: 'orbits',
        title: 'Two planets, one rhythm',
        summary:
          'Earth and Venus orbit at different speeds, so Venus keeps overtaking us. Seen from Earth that makes a morning star, an evening star, and two disappearances.',
        details: [
          'Synodic period ≈ 583.92 days.',
          'Venus is lost in the Sun’s glare near both conjunctions: about a week at inferior, several weeks at superior.'
        ],
        keyFact: 'One full cycle of appearances = 583.92 days ≈ 584.',
        claims: [
          {
            status: 'documented',
            text: 'Seen from Earth, Venus returns to the same configuration with the Sun about every 583.92 days (its synodic period). This is modern astronomy, shown here with simple circular orbits.'
          },
          {
            status: 'documented',
            text: 'In each cycle Venus is a morning star, vanishes near the Sun, reappears as an evening star, and vanishes again briefly when it passes between Earth and the Sun.'
          },
          {
            status: 'documented',
            text: 'The Maya tracked these appearances: the Dresden Codex Venus table (pages 46–50) is a calendar of them.'
          },
          {
            status: 'interpretation',
            text: 'Some Classic inscriptions record warfare on dates when Venus held a particular position (so-called star-war events). Whether Venus caused the timing is debated.'
          }
        ]
      },
      {
        id: 'pentagram',
        title: 'Five cycles, eight years',
        summary:
          'Five Venus cycles last almost exactly eight 365-day Haab’ years. Mark where Earth stands at each inferior conjunction and a five-pointed star appears.',
        details: [
          '5 × 584 = 2,920 = 8 × 365.',
          'Each conjunction falls about 144.5° back round Earth’s orbit from the last.'
        ],
        keyFact: '5 × 583.92 = 2,919.6 days — within half a day of 8 × 365.',
        claims: [
          {
            status: 'documented',
            text: '5 × 584 = 2,920 = 8 × 365. In the real sky 5 synodic periods are 2,919.6 days, only about 0.4 days short of eight 365-day years.'
          },
          {
            status: 'documented',
            text: 'Because each conjunction falls about 144.5° from the last, five of them mark the points of a five-pointed star on Earth’s orbit. This is a feature of the geometry that you can reproduce here.'
          },
          {
            status: 'documented',
            text: '584 = 8 × 73 and 365 = 5 × 73; this arithmetic relationship is why the 8-to-5 ratio works.'
          },
          {
            status: 'interpretation',
            text: 'Whether Maya astronomers saw the five-pointed pattern is not shown by any text; the figure is a modern way of seeing the 8:5 ratio.'
          }
        ]
      },
      {
        id: 'dresden',
        title: 'The Dresden table',
        summary:
          'The codex splits 584 days into four named intervals and chains 65 cycles together into exactly two Calendar Rounds.',
        details: ['236 + 90 + 250 + 8 = 584.', '65 × 584 = 37,960 = 2 × 18,980.'],
        keyFact: '65 Venus cycles = 37,960 days = 2 Calendar Rounds = 104 Haab’ years.',
        claims: [
          {
            status: 'documented',
            text: 'The Dresden Codex Venus table divides each 584-day cycle into intervals of 236, 90, 250 and 8 days (morning star, absence at superior conjunction, evening star, absence at inferior conjunction).'
          },
          {
            status: 'documented',
            text: 'Those intervals are canonical values: they sum to 584, but they are not the durations Venus actually spends in each phase, which vary from cycle to cycle and differ from the codex values. The table also carries correction values.'
          },
          {
            status: 'documented',
            text: '65 cycles × 584 days = 37,960 days = 2 × 18,980. The table therefore returns to the same Tzolk’in and Haab’ names after two Calendar Rounds (Lesson 02).'
          },
          {
            status: 'documented',
            text: 'The Dresden Codex dates from the Postclassic period and is thought to copy older astronomical material.'
          },
          {
            status: 'interpretation',
            text: 'Proposals that El Caracol at Chichén Itzá has sightlines to Venus’s extreme risings and settings are debated; the evidence is not conclusive.'
          }
        ]
      }
    ],
    archaeologicalNotes:
      'Orbits here are simplified circles, so greatest elongation is a constant 46.3° and visibility windows are approximate; real values vary slightly from cycle to cycle. The Maya observations behind the codex table were naked-eye sky-watching, not a heliocentric model.'
  }
};
