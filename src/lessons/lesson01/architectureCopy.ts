import type { Exploration } from './architecture';
const content = {
  es: {
    tabs: ['El Castillo', 'Terrazas', 'Escaleras', 'Calendario'],
    titles: ['El Castillo', 'Nueve\nterrazas', 'Cuatro\nescaleras', '¿Un calendario\nde piedra?'],
    descriptions: [
      '¿Ves el templo en la cima? Sigue la escalera norte hasta la cabeza de serpiente.',
      'Cada nivel de la pirámide se llama terraza. Sus esquinas proyectan las sombras que dan forma a la serpiente.',
      'Hay una escalera en cada lado. Según el conteo tradicional, cada una tiene 91 escalones.',
      'Si contamos la plataforma de arriba como uno más, llegamos a 365. Un año dura un poco más de 365 días.'
    ],
    labels: ['Templo', 'Escalera norte', 'Terrazas', 'Cabeza de serpiente'],
    parts: [
      'El templo está en la cima, sobre la plataforma a la que llegan las cuatro escaleras.',
      'Al pie de esta escalera hay dos cabezas de piedra. En uno de sus bordes aparece la serpiente de luz.',
      'Las nueve terrazas rodean la pirámide. Sus esquinas proyectan sombras sobre la escalera norte.',
      'La cabeza está tallada en piedra. Los triángulos de luz parecen formar el cuerpo de la serpiente.'
    ],
    prompts: [
      'Toca las partes de la pirámide para explorarlas.',
      'Toca la siguiente terraza.',
      'Toca las escaleras para sumar los escalones.',
      '¿Fue a propósito? Aún no lo sabemos.'
    ],
    slide: 'Desliza hacia arriba para contar las terrazas.',
    first: 'Empieza por la terraza 1.',
    last: 'Toca la última escalera.',
    done: ['¡Contaste las nueve terrazas!', '¡Sumaste las cuatro escaleras!'],
    again: 'Volver a contar',
    of: 'de',
    step: 'Escalera',
    level: 'Terraza',
    platform: '+1 plataforma',
    tryNext: 'Busca la terraza'
  },
  en: {
    tabs: ['El Castillo', 'Terraces', 'Stairways', 'Calendar'],
    titles: ['El Castillo', 'Nine\nterraces', 'Four\nstairways', 'A calendar\nin stone?'],
    descriptions: [
      'Can you see the temple at the top? Follow the north stairway down to the serpent head.',
      'Each level of the pyramid is a terrace. The shadows of their corners shape the serpent of light.',
      'Each side has a stairway. The traditional count is 91 steps on each one.',
      'Counting the top platform as one more gives us 365. A year lasts a little over 365 days.'
    ],
    labels: ['Temple', 'North stairway', 'Terraces', 'Serpent head'],
    parts: [
      'The temple sits on the platform where all four stairways meet.',
      'Two stone heads sit at the foot of this stairway. The serpent of light appears along one edge.',
      'Nine terraces wrap around the pyramid. Their corners cast shadows on the north stairway.',
      'The head is carved in stone. The triangles of light look like the body of a serpent.'
    ],
    prompts: [
      'Tap the parts of the pyramid to explore them.',
      'Tap the next terrace.',
      'Tap the stairways to add up the steps.',
      'Was that on purpose? We still don’t know.'
    ],
    slide: 'Slide up to count the terraces.',
    first: 'Start with terrace 1.',
    last: 'Tap the last stairway.',
    done: ['You counted all nine terraces!', 'You added all four stairways!'],
    again: 'Count again',
    of: 'of',
    step: 'Stairway',
    level: 'Terrace',
    platform: '+1 platform',
    tryNext: 'Find terrace'
  }
};
export function chapterText(
  lang: keyof typeof content,
  stop: number,
  state: Exploration,
  hint: boolean
) {
  const t = content[lang],
    n = state.stairs.filter(Boolean).length;
  const complete = (stop === 1 && state.count === 9) || (stop === 2 && n === 4);
  const title = t.titles[stop],
    description = stop === 0 && state.part >= 0 ? t.parts[state.part] : t.descriptions[stop];
  let prompt = t.prompts[stop];
  if (complete) prompt = t.done[stop - 1];
  else if (stop === 1 && hint) prompt = t.tryNext + ' ' + (state.count + 1) + '.';
  else if (stop === 1 && !state.count) prompt = t.first;
  else if (stop === 2 && n === 3) prompt = t.last;
  const equation = ['', state.count + ' ' + t.of + ' 9', n + ' × 91 = ' + n * 91, '4 × 91 = 364'][
    stop
  ];
  return { ...t, title, description, prompt, complete, equation };
}
