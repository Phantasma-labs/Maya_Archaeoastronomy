import { NumberArt, CountReading } from './NumberArt';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import {
  LONG_COUNT_PLACES,
  dayCountFromGregorian,
  formatLongCount,
  longCount,
  type LongCount
} from '../../core/calendar/maya';
import { Pieces } from './Pieces';

const start = 359;
const staggerMs = 480;
const flashMs = 780;
const largest = LONG_COUNT_PLACES[0];
const maxDay = largest.days * largest.radix - 1;
const number = (n: number) => n.toLocaleString('en-US');

function localDay() {
  const now = new Date();
  return dayCountFromGregorian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  });
}

export function LongCountActivity({ en, mobile }: { en: boolean; mobile: boolean }) {
  const tr = (es: string, english: string) => (en ? english : es);
  const duration = (n: number) =>
    number(n) + ' ' + (n === 1 ? tr('día', 'day') : tr('días', 'days'));
  const [{ days, from }, setMove] = useState({ days: start, from: start });
  const help = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<keyof LongCount | null>(null);
  const Unit = mobile ? 'button' : 'div';
  const count = longCount(days);
  const previous = longCount(from);

  const move = (next: number) => {
    setSelected(null);
    if (next >= 0 && next <= maxDay && next !== days)
      setMove({
        days: next,
        from: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? next : days
      });
  };
  const single = Math.abs(days - from) === 1;
  const first = LONG_COUNT_PLACES.findIndex(({ key }) => count?.[key] !== previous?.[key]);
  const last = LONG_COUNT_PLACES.length - 1;
  const cascade = single && first < last;
  const backwards = days < from;

  // Clear the previous digits once the final tablet settles. A new tap cancels this reveal.
  useEffect(() => {
    if (!cascade) return;
    const finish = () => setMove({ days, from: days });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setTimeout(finish, (last - first) * staggerMs + flashMs);
    reduced.addEventListener('change', finish);
    return () => {
      window.clearTimeout(timer);
      reduced.removeEventListener('change', finish);
    };
  }, [cascade, days, first, last]);
  if (!count || !previous) throw new Error('Long Count requires a nonnegative day count');
  const prompt = cascade ? (
    tr(
      'Sigue la luz dorada. ¿En qué piedra termina?',
      'Follow the golden light. Which stone does it reach last?'
    )
  ) : days === 359 && mobile ? (
    <>
      {tr('Suma ', 'Add ')}
      <em>{duration(1)}</em>
      {tr(
        '. ¿Qué cambia en las dos piedras de la derecha?',
        '. What changes on the two stones on the right?'
      )}
    </>
  ) : days === 359 ? (
    <>
      {tr('¿Qué pasará cuando sumes ', 'What happens when you add ')}
      <em>{tr('un día', 'one day')}</em>
      {tr('? Observa las dos piedras de la derecha.', '? Watch the two stones on the right.')}
    </>
  ) : days === 360 ? (
    <>
      {tr('¡Completaste ', 'You completed ')}
      <em>{tr('un tun', 'one tun')}</em>
      {tr(
        '! Cada winal dura 20 días. 18 winales suman 360 días.',
        '! Each winal lasts 20 days. 18 winals make 360 days.'
      )}
    </>
  ) : days === 0 ? (
    tr(
      'Aquí comienza la cuenta. Cada concha representa un cero.',
      'The count starts here. Each shell stands for zero.'
    )
  ) : days === 20 ? (
    tr(
      '¡Un winal! El punto de la segunda piedra desde la derecha vale 20 días.',
      'One winal! The dot on the second stone from the right is worth 20 days.'
    )
  ) : (
    tr(
      'Cada piedra cuenta grupos de días. Suma un día y observa qué cambia.',
      'Each stone counts groups of days. Add one day and see what changes.'
    )
  );
  const summary = cascade
    ? LONG_COUNT_PLACES.slice(first)
        .map(({ label }) => label.replace(/'/g, '’'))
        .join(backwards ? ' → ' : ' ← ')
    : days === 360
      ? tr('18 × 20 días = 1 tun', '18 × 20 days = 1 tun')
      : days < 360
        ? count.winal + ' × ' + duration(20) + ' + ' + duration(count.kin) + ' = ' + duration(days)
        : tr('Días desde el inicio', 'Days since the start') + ' · ' + number(days);
  return (
    <>
      <aside className="lc-controls">
        <div className="number-prompt">
          <div className="tag">
            <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
              <circle cx="10" cy="7" r="3.5" />
              <circle cx="22" cy="7" r="3.5" />
              <rect x="2" y="14" width="28" height="5" rx="2" />
              <rect x="2" y="23" width="28" height="5" rx="2" />
            </svg>
            {tr('Contar los días', 'Counting days')}
          </div>
          <h1>
            {tr('La Cuenta', 'The Long')}
            <br /> {tr('Larga', 'Count')}
          </h1>
          <p>{prompt}</p>
        </div>
        <div className="number-actions">
          <div className="box">
            <div className="caps">{tr('Días desde el inicio', 'Days since the start')}</div>
            <output className={'val' + (days >= 100000 ? ' large-count' : '')}>
              {duration(days)}
            </output>
            <div className="row">
              <button disabled={days === 0} onClick={() => move(days - 1)}>
                −{duration(1)}
              </button>
              <button
                className="increase"
                disabled={days === maxDay}
                onClick={() => move(days + 1)}
              >
                +{duration(1)}
              </button>
            </div>
          </div>
          <div className="row">
            <button onClick={() => move(localDay())}>{tr('Ir a hoy', 'Go to today')}</button>
          </div>
          <button className="sub" onClick={() => help.current?.showModal()}>
            <Info />
            {tr('¿Qué significa cada nombre?', 'What do the names mean?')}
          </button>
        </div>
      </aside>
      <section className="long-count" aria-label={tr('Cuenta Larga', 'Long Count')}>
        <div className="caps">{tr('Cuenta Larga', 'Long Count')}</div>
        <CountReading count={count} selected={mobile ? selected : null} en={en}>
          {cascade ? number(from) + (backwards ? ' − 1' : ' + 1') : formatLongCount(count)}
        </CountReading>
        <NumberArt>
          <div className={'lc-stones' + (backwards ? ' backward' : '')}>
            {LONG_COUNT_PLACES.map(({ key, label, days: period }, i) => {
              const changed = count[key] !== previous[key];
              // Advance from the smallest unit. Subtracting borrows from the largest changed one.
              const order = backwards ? i - first : last - i;
              const active =
                days === 359
                  ? i >= last - 1
                  : days === 360
                    ? key === 'tun'
                    : single
                      ? i === first
                      : i === last;
              const rolling = changed && cascade;
              const style = {
                '--delay': (rolling ? order * staggerMs : 0) + 'ms',
                '--pos': i * 24 + '% ' + i * 13 + '%'
              } as CSSProperties;
              return (
                <Unit
                  key={key + count[key]}
                  aria-pressed={mobile ? selected === key : undefined}
                  onClick={
                    mobile && !cascade
                      ? () => setSelected(selected === key ? null : key)
                      : undefined
                  }
                  aria-disabled={(mobile && cascade) || undefined}
                  style={style}
                  className={'lc-unit' + (rolling ? ' rolling' : '') + (active ? ' lit' : '')}
                >
                  <div>{label.replace(/'/g, '’')}</div>
                  <small>{duration(period)}</small>
                  <div className="stone">
                    {rolling && (
                      <div className="outgoing">
                        <Pieces value={previous[key]} added={0} />
                      </div>
                    )}
                    <div className="incoming-count">
                      <Pieces
                        value={count[key]}
                        added={single && !cascade && changed && !backwards ? 1 : 0}
                      />
                    </div>
                  </div>
                  <div className="lc-digit">
                    {rolling && (
                      <span className="outgoing" aria-hidden="true">
                        {previous[key]}
                      </span>
                    )}
                    <span className="incoming-count">{count[key]}</span>
                  </div>
                </Unit>
              );
            })}
          </div>
        </NumberArt>
        <div className="rule">{summary}</div>
      </section>
      <dialog ref={help} className="lc-help" aria-labelledby="lc-help-title">
        <h2 id="lc-help-title">{tr('Las cinco unidades', 'The five units')}</h2>
        <p>
          {tr(
            'Empieza por la derecha. Cada punto vale lo que indica su piedra. La concha vale cero.',
            'Start on the right. Each dot has the value shown on its stone. A shell means zero.'
          )}
        </p>
        <dl>
          {LONG_COUNT_PLACES.map(({ key, days: period, label }) => (
            <div key={key}>
              <dt>{label.replace(/'/g, '’')}</dt>
              <dd>{duration(period)}</dd>
            </div>
          )).reverse()}
        </dl>
        <p>
          {tr(
            '20 k’ines forman un winal. Para formar un tun se necesitan 18 winales.',
            '20 k’ins make a winal. It takes 18 winals to make a tun.'
          )}
        </p>
        <div className="row">
          <button onClick={() => help.current?.close()}>{tr('Volver', 'Back')}</button>
          <button
            onClick={() => {
              move(start);
              help.current?.close();
            }}
          >
            {tr('Probar con 359', 'Try 359')}
          </button>
        </div>
        <Link className="practice" to="?topic=long-count">
          {tr('Más ejercicios en inglés', 'More exercises')}
        </Link>
      </dialog>
    </>
  );
}
