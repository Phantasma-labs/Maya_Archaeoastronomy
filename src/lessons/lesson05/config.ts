import { InstrumentLessonConfig } from '../../core/types/lesson.types';

export const horizonImage = '/assets/lesson_01/o1-horizon.webp';
export const plazaStone = '/assets/lesson_01/o1-limestone.webp';
export const sites = [
  { name: 'Copán', lat: 14.84 },
  { name: 'Tikal', lat: 17.22 },
  { name: 'Uaxactún', lat: 17.4 },
  { name: 'Uxmal', lat: 20.36 },
  { name: 'Chichén Itzá', lat: 20.68 }
];

/**
 * Lesson 05 — Horizon Observatories. Source text: LearningMaterial/lesson_05.md.
 * The solar geometry is modern astronomy (flat horizon, fixed 365-day year);
 * what ancient observers did with it is the contested part, and the claims say so.
 */
export const lesson05Config: InstrumentLessonConfig = {
  id: '05',
  slug: '05',
  kind: 'instrument',
  title: 'Horizon Observatories: Sunrise, E-Groups and Zenith Days',
  subtitle: 'Where the Sun rises, by date and latitude',
  tagline:
    'Move the date and the latitude and watch the sunrise swing along the horizon. Test the E-Group idea yourself, and find the two days a year when the Sun stands overhead.',
  thumbnail: '/assets/landing/lesson-05-thumb.webp',
  status: 'available',
  difficulty: 'Advanced',
  duration: '25 min interactive study',

  content: {
    defaultTopicId: 'sunrise',
    monumentName: 'Horizon Observatories',
    timePeriod: 'Preclassic to Classic (E-Groups); modern solar geometry',
    culture: 'Maya civilization',
    overview:
      'The Sun does not rise in the same place every day. Across the year the sunrise slides north and south along the horizon, and Maya cities built plazas, platforms and pyramids that may have been used to watch it. Test the geometry, then weigh how much the evidence really says.',
    topics: [
      {
        id: 'sunrise',
        title: 'The sliding sunrise',
        summary:
          'Over a year the Sun rises at a point that swings north and south of due east. The size of the swing depends on your latitude.',
        details: [
          'The swing is widest at the solstices and passes close to due east at the equinoxes.',
          'Raise the horizon to see how hills shift the point.'
        ],
        keyFact: 'At about 20°N the sunrise moves roughly 25° either side of east.',
        claims: [
          {
            status: 'documented',
            text: 'Seen from a flat horizon, the Sun rises close to due east at the equinoxes and furthest north and south of east at the June and December solstices. The north–south swing is the same every year, and this is shown here with a standard solar model.'
          },
          {
            status: 'documented',
            text: 'The solstice sunrise sits about 24° to 26° from due east at the latitudes of the Maya lowlands and Yucatán (roughly 14°–21°N). A hill or a tall building on the horizon moves the point where the Sun first appears and the date it appears there.'
          },
          {
            status: 'interpretation',
            text: 'Many scholars propose that Maya communities used the sunrise position to mark the seasons for agriculture and ritual. Direct written evidence for this from the Classic period is scarce, so the claim rests largely on alignments in the architecture.'
          }
        ]
      },
      {
        id: 'egroup',
        title: 'The E-Group test',
        summary:
          'An E-Group is a plaza with a pyramid on one side and a long platform on the other. Stand on the pyramid at the latitude of Uaxactún and see where the sunrise would fall along the platform.',
        details: [
          'Three idealized markers show the modeled sunrise at the June and December solstices and near the equinoxes, not surveyed building bearings.',
          'Slide the date: how many days does the Sun spend over a solstice marker?'
        ],
        keyFact:
          'At about 17°N the sunrise stays within half a sun-width of its solstice point for over two weeks.',
        claims: [
          {
            status: 'documented',
            text: 'An E-Group is a recurring Maya plan: a pyramid on the west side of a plaza facing a long, low platform on the east, often topped by three buildings. It is named after Group E at Uaxactún, Guatemala.'
          },
          {
            status: 'documented',
            text: 'Early twentieth-century excavators of Uaxactún reported that from the western pyramid the sunrise lines up roughly with the platform’s north building near the June solstice, its middle building near the equinoxes and its south building near the December solstice. Later work finds the fit approximate rather than exact.'
          },
          {
            status: 'interpretation',
            text: 'That E-Groups were solar observatories used to track the year is a long-standing hypothesis. Surveys of many E-Groups find that only some align well with the solstice and equinox sunrises, and other readings, such as ritual or cosmological meaning in the layout itself, are also proposed.'
          }
        ]
      },
      {
        id: 'zenith',
        title: 'Zenith days',
        summary:
          'Between the tropics the Sun passes straight overhead twice a year. On those days an upright post casts no shadow at noon.',
        details: [
          'The two days are set by latitude alone.',
          'North of 23.4° the Sun is never overhead.'
        ],
        keyFact:
          'At about 15°N the zenith days are near 30 April and 13 August — about 260 days apart the long way round (August to the following April).',
        claims: [
          {
            status: 'documented',
            text: 'The Sun is at the zenith at local noon whenever its declination equals the observer’s latitude. Within the tropics that happens twice a year; on the Tropic of Cancer once; farther north never. This is solar geometry, shown here with a standard model.'
          },
          {
            status: 'documented',
            text: 'At about 20.7°N (Chichén Itzá and nearby) the zenith days fall near 23 May and 21 July. At about 15°N (the Copán and Izapa region) they fall near 30 April and 13 August.'
          },
          {
            status: 'interpretation',
            text: 'It has been proposed that the 260-day Tzolk’in count arose from zenith days at around 15°N, since 13 August to 30 April is exactly 260 days. This is a hypothesis; other origins have been suggested, and no ancient text states it.'
          }
        ]
      }
    ],
    archaeologicalNotes:
      'The model uses a fixed 365-day year, a standard low-precision solar formula, and an adjustable horizon (flat by default) (declination accurate to about 0.2°). Real alignments depend on local terrain, the exact era (the obliquity of the ecliptic changes slowly) and on how a site was surveyed; treat the dates as approximations of a day or two.'
  }
};
