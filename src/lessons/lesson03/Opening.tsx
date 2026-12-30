import { NumberArt } from './NumberArt';
import { HomeLink } from '../HomeLink';
import { NextLesson } from '../NextLesson';
import { useEnglish } from '../../core/utils/useEnglish';
import { useRef, useState, useLayoutEffect, useSyncExternalStore, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Info, RotateCcw, Layers, Columns3, CalendarDays } from 'lucide-react';
import { Pieces, Shell } from './Pieces';
import { PlaceValue } from './PlaceValue';
import { LongCountActivity } from './LongCountActivity';
import { StoneDates } from './StoneDates';
import { numeralStone } from './config';
import './numbers.css';
import './placeValue.css';
import './longCount.css';
import './stoneDates.css';
import './mobile.css';

const compact = window.matchMedia('(max-width: 959px), (max-height: 539px)');
function subscribe(notify: () => void) {
  compact.addEventListener('change', notify);
  return () => compact.removeEventListener('change', notify);
}

const initial = [12];
const ticks = Array.from({ length: 100 }, (_, i) => (
  <span
    key={i}
    className="tick"
    style={{ transform: 'rotate(' + i * 3.6 + 'deg)', height: i % 5 ? 6 : 14 }}
  />
));

export default function Opening() {
  const [params] = useSearchParams();
  const mobile = useSyncExternalStore(subscribe, () => compact.matches);
  const positions = params.get('activity') === 'positions';
  const countingDays = params.get('activity') === 'long-count';
  const monuments = params.get('activity') === 'monuments';
  const numbers = !positions && !countingDays && !monuments;
  const [restart, setRestart] = useState(0);
  const [en, setEn] = useEnglish();
  const [{ history, animate }, setTurn] = useState({ history: initial, animate: false });
  const info = useRef<HTMLDialogElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const tr = (es: string, english: string) => (en ? english : es);
  const value = history[history.length - 1];
  const added = value - (history[history.length - 2] ?? value);
  const bars = Math.floor(value / 5),
    dots = value % 5;
  const sum = [...Array(bars).fill(5), ...(dots ? [dots] : [])].join(' + ');
  function add(n: number) {
    if (value + n <= 19) setTurn({ history: [...history, value + n], animate: true });
  }
  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    function fit() {
      if (!el) return;
      if (mobile) {
        el.style.transform = '';
        if (el.parentElement) el.parentElement.style.width = el.parentElement.style.height = '';
        return;
      }
      const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
      el.style.transform = 'scale(' + scale + ')';
      if (el.parentElement) {
        el.parentElement.style.width = el.offsetWidth * scale + 'px';
        el.parentElement.style.height = el.offsetHeight * scale + 'px';
      }
    }
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [mobile]);
  const prompt =
    value === 13
      ? tr(
          '¡Formaste el 13! Dos barras y tres puntos. ¿Puedes llegar a 19?',
          'You made 13! Two bars and three dots. Can you reach 19?'
        )
      : value === 19
        ? tr(
            '¡Llegaste a 19! Para escribir 20 necesitas otro nivel.',
            'You reached 19! To write 20 you need another level.'
          )
        : value > 13 && history.includes(13)
          ? tr(
              '¿Cuántos puntos te faltan para llegar a 19?',
              'How many more dots do you need to reach 19?'
            )
          : value > 13
            ? tr(
                'Te pasaste del 13. Deshaz el último paso o sigue hasta 19.',
                'You passed 13. Undo the last step or keep going to 19.'
              )
            : value === 0
              ? tr(
                  'La concha representa el cero. Usa puntos y barras para formar el 13.',
                  'The shell stands for zero. Use dots and bars to make 13.'
                )
              : animate && added === 1 && !dots
                ? tr(
                    '¡Cinco puntos forman una barra! Sigue hasta llegar a 13.',
                    'Five dots make a bar! Keep going until you reach 13.'
                  )
                : tr(
                    'Forma el 13. Cada punto vale 1 y cada barra vale 5.',
                    'Make 13. Each dot is worth 1 and each bar is worth 5.'
                  );
  return (
    <main className="counting" lang={en ? 'en' : 'es'}>
      <div className="number-wrap">
        <div
          ref={board}
          className="number-board"
          style={{ '--tex': 'url(' + numeralStone + ')' } as CSSProperties}
        >
          <header>
            <HomeLink en={en} />
            <i />
            <span className="gold">03</span>
            <span className="title">{tr('Contar el tiempo', 'Counting Time')}</span>
            <nav aria-label={tr('Temas', 'Topics')}>
              <Link to="." aria-current={numbers ? 'page' : undefined}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <circle cx="9" cy="6" r="2" />
                  <circle cx="15" cy="6" r="2" />
                  <rect x="3" y="11" width="18" height="3" rx="1" />
                  <rect x="3" y="17" width="18" height="3" rx="1" />
                </svg>
                {tr('Números', 'Numbers')}
              </Link>
              <Link to="?activity=positions" aria-current={positions ? 'page' : undefined}>
                <Layers />
                {tr('Posiciones', 'Place value')}
              </Link>
              <Link to="?activity=long-count" aria-current={countingDays ? 'page' : undefined}>
                <Columns3 />
                {tr('Cuenta Larga', 'Long Count')}
              </Link>
              <Link to="?activity=monuments" aria-current={monuments ? 'page' : undefined}>
                <CalendarDays />
                {mobile ? tr('Fechas', 'Dates') : tr('Fechas en piedra', 'Dates in stone')}
              </Link>
            </nav>
            <i />
            <button
              className="reset"
              aria-label={tr('Reiniciar', 'Reset')}
              onClick={() =>
                numbers ? setTurn({ history: initial, animate: false }) : setRestart((r) => r + 1)
              }
            >
              <RotateCcw />
              <span>{tr('Reiniciar', 'Reset')}</span>
            </button>
            <i />
            <button aria-pressed={!en} onClick={() => setEn(false)}>
              ES
            </button>
            /
            <button aria-pressed={en} onClick={() => setEn(true)}>
              EN
            </button>
            <NextLesson en={en} />
          </header>
          <div className="number-body" key={params.get('activity')}>
            {monuments ? (
              <StoneDates mobile={mobile} key={restart} en={en} />
            ) : countingDays ? (
              <LongCountActivity mobile={mobile} key={restart} en={en} />
            ) : positions ? (
              <PlaceValue mobile={mobile} key={restart} en={en} />
            ) : (
              <>
                <aside>
                  <div className="number-prompt">
                    <div className="tag">
                      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                        <circle cx="10" cy="7" r="3.5" />
                        <circle cx="22" cy="7" r="3.5" />
                        <rect x="2" y="14" width="28" height="5" rx="2" />
                        <rect x="2" y="23" width="28" height="5" rx="2" />
                      </svg>
                      {tr('Números mayas', 'Maya numerals')}
                    </div>
                    <h1>
                      {tr('Puntos y', 'Dots and')}
                      <br /> {tr('barras', 'bars')}
                    </h1>
                    <p aria-live="polite">
                      {value === 12 ? (
                        <>
                          {tr('Forma el ', 'Make ')}
                          <em>13</em>
                          {tr(
                            '. Cada punto vale 1 y cada barra vale 5. ¿Qué pieza falta?',
                            '. Each dot is worth 1 and each bar is worth 5. What’s missing?'
                          )}
                        </>
                      ) : (
                        prompt
                      )}
                    </p>
                  </div>
                  <div className="number-actions">
                    <div className="box">
                      <div className="caps">{tr('Tu número', 'Your number')}</div>
                      <output className="val">{value}</output>
                      <div className="row">
                        <button className="add-dot" disabled={value >= 19} onClick={() => add(1)}>
                          {tr('Punto', 'Dot')} (+1)
                        </button>
                        <button disabled={value > 14} onClick={() => add(5)}>
                          {tr('Barra', 'Bar')} (+5)
                        </button>
                      </div>
                    </div>
                    <div className="row">
                      <button
                        disabled={history.length === 1}
                        onClick={() => setTurn({ history: history.slice(0, -1), animate: false })}
                      >
                        {tr('Deshacer', 'Undo')}
                      </button>
                    </div>
                    <button className="sub" onClick={() => info.current?.showModal()}>
                      <Info />
                      {tr('¿Cómo se escribe el cero?', 'How do you write zero?')}
                    </button>
                  </div>
                </aside>
                <section className={value === 13 || value === 19 ? 'solved' : ''}>
                  <h2>{tr('Tu número en puntos y barras', 'Your number in dots and bars')}</h2>
                  <NumberArt>
                    <div className="medal">
                      {ticks}
                      <div className="stone">
                        <Pieces key={history.length} value={value} added={animate ? added : 0} />
                      </div>
                    </div>
                  </NumberArt>
                  <div className="rule" aria-live="polite">
                    {value === 0
                      ? tr('Concha = 0', 'Shell = 0')
                      : bars + (dots ? 1 : 0) > 1
                        ? sum + ' = ' + value
                        : value === 5
                          ? tr('Una barra = 5', 'One bar = 5')
                          : value === 1
                            ? tr('Un punto = 1', 'One dot = 1')
                            : value + tr(' puntos', ' dots')}
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
      <dialog ref={info} aria-labelledby="shell-title">
        <Shell />
        <h2 id="shell-title">{tr('La concha vale cero', 'The shell means zero')}</h2>
        <p>
          {tr(
            'Cuando no hay puntos ni barras, una concha ocupa su lugar. Prueba a contar desde cero.',
            'When there are no dots or bars, a shell takes their place. Try counting from zero.'
          )}
        </p>
        <div className="row">
          <button onClick={() => info.current?.close()}>{tr('Volver', 'Back')}</button>
          <button
            onClick={() => {
              setTurn({ history: [0], animate: false });
              info.current?.close();
            }}
          >
            {tr('Empezar en 0', 'Start at 0')}
          </button>
        </div>
      </dialog>
    </main>
  );
}
