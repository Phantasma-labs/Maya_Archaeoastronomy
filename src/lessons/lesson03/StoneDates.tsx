import { NumberArt, CountReading } from './NumberArt';
import { useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import {
  LONG_COUNT_PLACES,
  GMT_CORRELATION,
  formatTzolkin,
  formatHaab,
  jdnToGregorian,
  mayaDateFromDayCount,
  type LongCount
} from '../../core/calendar/maya';
import { tzolkinOpening } from '../lesson02/config';
import { MONUMENT_DATES, parseLongCount } from './monuments';
import { Pieces } from './Pieces';

const examples = [
  {
    id: 'pakal-birth',
    title: ['Nacimiento de Pakal', 'Pakal’s birth'],
    place: ['Palenque, México', 'Palenque, Mexico'],
    question: [
      'En Palenque se registró el nacimiento de Pakal. Toca la piedra que tiene la concha.',
      'Pakal’s birth was recorded at Palenque. Tap the stone with the shell.'
    ],
    answer: 'kin',
    reason: [
      'La concha en la piedra del k’in representa cero días.',
      'The shell means zero days in the k’in place.'
    ]
  },
  {
    id: 'pakal-death',
    title: ['Muerte de Pakal', 'Pakal’s death'],
    place: ['Palenque, México', 'Palenque, Mexico'],
    question: [
      'El Templo de las Inscripciones registra la muerte de Pakal. Toca la piedra que muestra 5.',
      'The Temple of the Inscriptions records Pakal’s death. Tap the stone that shows 5.'
    ],
    answer: 'winal',
    reason: [
      'Una barra vale 5. Aquí son 5 grupos de 20 días.',
      'One bar means 5. Here it counts 5 groups of 20 days.'
    ]
  },
  {
    id: 'chiapa-stela-2',
    title: ['Chiapa de Corzo, estela 2', 'Chiapa de Corzo, Stela 2'],
    place: ['Chiapas, México', 'Chiapas, Mexico'],
    question: [
      'Una estela es una piedra con grabados. Toca la piedra que muestra 13.',
      'A stela is a carved stone. Tap the stone that shows 13.'
    ],
    answer: 'kin',
    reason: [
      'Dos barras y tres puntos suman 13 días.',
      'Two bars and three dots add up to 13 days.'
    ]
  },
  {
    id: 'tikal-stela-29',
    title: ['Tikal, estela 29', 'Tikal, Stela 29'],
    place: ['Petén, Guatemala', 'Petén, Guatemala'],
    question: [
      'En la fecha de esta estela de Tikal, toca la piedra que muestra 14.',
      'Look at this date from a stela at Tikal. Tap the stone that shows 14.'
    ],
    answer: 'tun',
    reason: [
      'Dos barras y cuatro puntos cuentan 14 grupos de 360 días.',
      'Two bars and four dots count 14 groups of 360 days.'
    ]
  }
] as const;

const dates = examples.map((example) => {
  const entry = MONUMENT_DATES.find((m) => m.id === example.id);
  if (!entry) throw new Error('Missing monument ' + example.id);
  const date = mayaDateFromDayCount(parseLongCount(entry.longCount));
  if (!date.longCount) throw new Error('Invalid Long Count ' + entry.longCount);
  return { ...example, reading: entry.longCount, date, count: date.longCount };
});

function civilDate(jdn: number, en: boolean) {
  const { day, month, year } = jdnToGregorian(jdn);
  const name = new Intl.DateTimeFormat(en ? 'en-US' : 'es-MX', {
    month: 'long',
    timeZone: 'UTC'
  }).format(Date.UTC(2000, month - 1, 1));
  const y = year > 0 ? year : 1 - year;
  const era = year > 0 ? (en ? 'CE' : 'd. C.') : en ? 'BCE' : 'a. C.';
  return en
    ? name + ' ' + day + ', ' + y + ' ' + era
    : day + ' de ' + name + ' de ' + y + ' ' + era;
}

export function StoneDates({ en, mobile }: { en: boolean; mobile: boolean }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<keyof LongCount | null>(null);
  const calendar = useRef<HTMLDialogElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const tr = (es: string, english: string) => (en ? english : es);
  const item = dates[index],
    lang = en ? 1 : 0;
  const { date, count, answer } = item;
  const correct = choice === answer;
  const title = item.title[lang];
  function move(delta: number) {
    setChoice(null);
    setIndex((i) => (i + delta + dates.length) % dates.length);
  }
  return (
    <>
      <aside className="monument-controls">
        <div className="number-prompt">
          <div className="tag">
            <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
              <circle cx="10" cy="7" r="3.5" />
              <circle cx="22" cy="7" r="3.5" />
              <rect x="2" y="14" width="28" height="5" rx="2" />
              <rect x="2" y="23" width="28" height="5" rx="2" />
            </svg>
            {item.place[lang]}
          </div>
          <h1>
            {tr('Fechas en', 'Dates in')}
            <br /> {tr('piedra', 'stone')}
          </h1>
          <p aria-live="polite">
            {correct ? (
              <>
                <em>{tr('¡Así es! ', 'That’s right! ')}</em>
                {item.reason[lang]}
              </>
            ) : choice ? (
              <>
                {tr('Esa piedra muestra ', 'That stone shows ')}
                {count[choice]}. {tr('Busca el ', 'Look for ')}
                {count[answer]}. {tr('Vuelve a intentarlo.', 'Try again.')}
              </>
            ) : mobile && index === 0 ? (
              tr(
                'Esta es la fecha en que nació Pakal. Toca la piedra que tiene la concha.',
                'This is the date Pakal was born. Tap the stone with the shell.'
              )
            ) : (
              item.question[lang]
            )}
          </p>
        </div>
        <div className="number-actions">
          <div className="box">
            <div className="caps">{tr('Elige una fecha', 'Choose a date')}</div>
            <div className={'val' + (title.length > 20 ? ' wide-title' : '')}>{title}</div>
            <div className="row">
              <button onClick={() => move(-1)}>
                <ChevronLeft />
                {tr('Anterior', 'Previous')}
              </button>
              <button className="increase" onClick={() => move(1)}>
                {tr('Siguiente', 'Next')}
                <ChevronRight />
              </button>
            </div>
          </div>
          <div className="row">
            <button onClick={() => calendar.current?.showModal()}>
              {tr('Ver la fecha gregoriana', 'Show Gregorian date')}
            </button>
          </div>
          <button className="sub" onClick={() => help.current?.showModal()}>
            <Info />
            {tr('¿Cómo leemos esta fecha?', 'How do we read this date?')}
          </button>
        </div>
      </aside>
      <section className="long-count stone-dates" aria-label={title}>
        <div className="caps">{mobile ? tr('Cuenta Larga', 'Long Count') : title}</div>
        <CountReading count={count} selected={mobile ? choice : null} en={en}>
          {item.reading}
        </CountReading>
        <NumberArt>
          <div className="lc-stones">
            {LONG_COUNT_PLACES.map(({ key, label, days }, i) => (
              <button
                key={key}
                className={'lc-unit' + (choice === key ? (correct ? ' lit' : ' try-again') : '')}
                style={
                  {
                    '--pos': i * 24 + '% ' + i * 13 + '%',
                    '--delay': i * 65 + 'ms'
                  } as CSSProperties
                }
                aria-pressed={mobile ? choice === key : undefined}
                onClick={() => setChoice(mobile && choice === key ? null : key)}
              >
                <span>{label.replace(/'/g, '’')}</span>
                <small>
                  {days.toLocaleString('en-US')}{' '}
                  {days === 1 ? tr('día', 'day') : tr('días', 'days')}
                </small>
                <span className="stone">
                  <span className="incoming-count">
                    <span className="date-turn" key={item.id}>
                      <Pieces value={count[key]} added={0} />
                    </span>
                  </span>
                </span>
                <span className="lc-digit">{count[key]}</span>
              </button>
            ))}
          </div>
        </NumberArt>
        <div className="rule">
          {tr('La misma fecha en los dos calendarios', 'The same date in both calendars')}
        </div>
        <div className="date-pair" aria-live="polite">
          <img src={tzolkinOpening.signs[date.tzolkin.nameIndex].url} alt="" draggable={false} />
          <div>
            {formatTzolkin(date.tzolkin).replace(/'/g, '’')}
            <small>Tzolk’in</small>
          </div>
          <i />
          <Pieces value={date.haab.day} added={0} />
          <div>
            {formatHaab(date.haab).replace(/'/g, '’')}
            <small>Haab’</small>
          </div>
        </div>
      </section>
      <dialog ref={calendar} aria-labelledby="gregorian-event" className="stone-note">
        <h2 id="gregorian-event">{title}</h2>
        <p>{item.reading}</p>
        <strong>{civilDate(date.jdn, en)}</strong>
        <p>
          {tr('Esta fecha se calcula con la correlación GMT', 'This date uses the GMT correlation')}{' '}
          ({GMT_CORRELATION}).{' '}
          {tr(
            'Es una forma de conectar ambos calendarios. Otras propuestas dan fechas distintas.',
            'It connects the two calendars. Other proposals give different dates.'
          )}
        </p>
        <div className="row">
          <button onClick={() => calendar.current?.close()}>{tr('Volver', 'Back')}</button>
        </div>
      </dialog>
      <dialog ref={help} aria-labelledby="stone-help" className="stone-note">
        <h2 id="stone-help">{tr('Lee la fecha', 'Read the date')}</h2>
        <p>
          {tr(
            'Empieza por la derecha. Cada punto vale 1 y cada barra vale 5. La concha vale cero. El nombre de cada piedra te dice qué unidad estás contando.',
            'Start on the right. A dot means 1, a bar means 5 and a shell means zero. Each stone names the unit you are counting.'
          )}
        </p>
        <p>
          {tr(
            'Las piedras son dibujos para practicar. Abajo puedes ver la misma fecha en el Tzolk’in y el Haab’.',
            'These stones are practice illustrations. Below them you can see the same date in the Tzolk’in and Haab’.'
          )}
        </p>
        <div className="row">
          <button onClick={() => help.current?.close()}>{tr('Volver', 'Back')}</button>
        </div>
        <Link className="practice" to="?topic=monuments">
          {tr('Más ejercicios en inglés', 'More exercises')}
        </Link>
      </dialog>
    </>
  );
}
