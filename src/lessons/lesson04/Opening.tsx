import { HomeLink } from '../HomeLink';
import { NextLesson } from '../NextLesson';
import { useEnglish } from '../../core/utils/useEnglish';
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { OrbitDiagram } from './OrbitDiagram';
import { BookOpen, Orbit, Sunrise, Star, Info, Pause, Play, RotateCcw } from 'lucide-react';
import {
  GLARE_DEGREES,
  keyMoments,
  MAYA_VENUS_CYCLE as cycle,
  venusSky
} from '../../core/astro/venus';
import { skyHorizon } from './config';
import './sky.css';
import './mobile.css';

const moments = keyMoments();
const dawn = Math.round(moments.greatestWestern);
const dusk = Math.round(moments.greatestEastern);
const maxAngle = Math.abs(venusSky(moments.greatestWestern).elongation);
const ticksPerCycle = 35;
const DresdenActivity = lazy(() => import('./DresdenActivity'));

// Keep the sky identical across scrubs. Only the planet and atmosphere move.
function Stars({ space = false }: { space?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    let seed = 678;
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    ctx.clearRect(0, 0, 1920, ctx.canvas.height);
    ctx.fillStyle = '#e4eef9';
    for (let j = 0; j < 2500; j++) {
      const x = 610 + random() * 1330,
        y = 70 + random() * (space ? 1000 : 510),
        z = random() ** 5;
      ctx.globalAlpha =
        Math.min(1, (x - 610) / 420) * (space ? 0.512 : 0.85 * (1 - (y - 70) / 510)) * (0.27 + z);
      ctx.beginPath();
      ctx.arc(x, y, 0.46 + z * 1.34, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [space]);
  return <canvas ref={ref} width="1920" height={space ? 1080 : 580} />;
}

export default function Opening() {
  const [params] = useSearchParams();
  const orbits = params.get('activity') === 'orbits';
  const five = params.get('activity') === 'five-cycles';
  const codex = params.get('activity') === 'dresden';
  const [restart, setRestart] = useState(0);
  const [en, setEn] = useEnglish();
  const [day, setDay] = useState(dawn);
  const [ticks, setTicks] = useState(0);
  const progress = ticks / ticksPerCycle;
  const count = Math.floor(progress);
  const [playMode, setPlayMode] = useState<'days' | 'cycles' | null>(null);
  const mode = five ? 'cycles' : 'days';
  const playing = !codex && playMode === mode;
  function setPlaying(active: boolean) {
    setPlayMode(active ? mode : null);
  }
  const info = useRef<HTMLDialogElement>(null);
  const tr = (es: string, english: string) => (en ? english : es);
  const { phase, elongation } = venusSky(day);
  const hidden = phase === 'inferior-conjunction' || phase === 'superior-conjunction';
  const evening = day >= moments.superiorConjunction;
  // Map separation from the Sun to an illustrative height, not a local altitude.
  const separation = Math.max(
    0,
    (Math.abs(elongation) - GLARE_DEGREES) / (maxAngle - GLARE_DEGREES)
  );
  const y = 600 - separation * (evening ? 212 : 269);
  const x = evening ? 1450 : 1254;
  const label = five
    ? count + tr(' de 5 ciclos', ' of 5 cycles')
    : tr('Día ', 'Day ') + day + tr(' de ', ' of ') + cycle;
  function jump(n: number) {
    setPlaying(false);
    if (five) setTicks(Math.round(n * ticksPerCycle));
    else setDay(n);
  }
  useEffect(() => {
    if (!playing) {
      setPlayMode(null);
      return;
    }
    const step =
      five && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? ticksPerCycle : 1;
    const timer = window.setInterval(() => {
      if (five) setTicks((t) => Math.min(5 * ticksPerCycle, t + step));
      else setDay((d) => Math.min(cycle, d + 1));
    }, 40 * step);
    const stop = () => {
      if (document.hidden) setPlayMode(null);
    };
    document.addEventListener('visibilitychange', stop);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', stop);
    };
  }, [playing, five]);
  useEffect(() => {
    if (five ? count === 5 : day === cycle) setPlayMode(null);
  }, [day, five, count]);
  const question = five
    ? tr('¿Qué muestran las líneas?', 'What do the lines show?')
    : orbits
      ? tr('¿Por qué se pierde de vista?', 'Why does Venus disappear?')
      : hidden
        ? tr('¿Dónde está Venus?', 'Where is Venus?')
        : evening
          ? tr('¿Por qué cambia de lado?', 'Why does it switch sides?')
          : tr('¿Por qué brilla Venus?', 'Why does Venus shine?');
  return (
    <main className="venus-view" lang={en ? 'en' : 'es'}>
      <div
        className={
          codex
            ? 'venus-board in-orbit codex-view'
            : five
              ? 'venus-board in-orbit five-cycles'
              : orbits
                ? 'venus-board in-orbit'
                : 'venus-board'
        }
      >
        <header>
          <HomeLink en={en} />
          <i />
          <span className="gold">04</span>
          <span className="name">{tr('La máquina de Venus', 'The Venus Machine')}</span>
          <nav aria-label={tr('Actividades', 'Activities')}>
            <Link
              aria-current={!orbits && !five && !codex ? 'page' : undefined}
              to={{ search: '' }}
            >
              <Sunrise aria-hidden />
              {tr('El cielo', 'Sky')}
            </Link>
            <Link aria-current={orbits ? 'page' : undefined} to="?activity=orbits">
              <Orbit aria-hidden />
              {tr('Órbitas', 'Orbits')}
            </Link>
            <Link aria-current={five ? 'page' : undefined} to="?activity=five-cycles">
              <Star aria-hidden />
              {tr('Cinco ciclos', 'Five cycles')}
            </Link>
            <Link aria-current={codex ? 'page' : undefined} to="?activity=dresden">
              <BookOpen aria-hidden />
              <span className="full-name">{tr('Códice de Dresde', 'Dresden Codex')}</span>
              <span className="short-name">{tr('Códice', 'Codex')}</span>
            </Link>
          </nav>
          <i />
          <button
            className="reset"
            aria-label={tr('Reiniciar', 'Reset')}
            onClick={() => (codex ? setRestart((n) => n + 1) : jump(five ? 0 : dawn))}
          >
            <RotateCcw />
            <span>{tr('Reiniciar', 'Reset')}</span>
          </button>
          <i />
          <button aria-pressed={!en} onClick={() => setEn(false)}>
            ES
          </button>{' '}
          /{' '}
          <button aria-pressed={en} onClick={() => setEn(true)}>
            EN
          </button>
          <NextLesson en={en} />
        </header>
        <div className="scene" style={{ '--horizon': 'url(' + skyHorizon + ')' } as CSSProperties}>
          {!codex && (
            <div className="sky-layer" aria-hidden="true">
              <div className="sky">
                <div className="land" />
              </div>
              <div className="sky dusk" style={{ opacity: evening ? 1 : 0 }}>
                <div className="land" />
              </div>
              <div className="glare" style={{ opacity: (1 - separation) * 0.65 }} />
              <div className="shade" />
              <Stars />
              <svg viewBox="0 0 1920 1080">
                <defs>
                  <radialGradient id="venus-halo">
                    {['#fff7de', '#fff5d8da', '#ffc16963', '#eaa44c21', '#ffce6000'].map(
                      (color, i) => (
                        <stop key={color} offset={[0, 0.056, 0.17, 0.4, 1][i]} stopColor={color} />
                      )
                    )}
                  </radialGradient>
                </defs>
                <g
                  className="marker"
                  style={{
                    transform: 'translateX(' + x + 'px)',
                    opacity: hidden ? 0 : Math.min(1, separation * 12)
                  }}
                >
                  <path
                    d={'M0 ' + (y + 48) + ' V669'}
                    stroke="#f6dfaa95"
                    strokeWidth="1.6"
                    strokeDasharray="4 9"
                  />
                  <g className="planet" style={{ transform: 'translateY(' + y + 'px)' }}>
                    <circle r="144" fill="url(#venus-halo)" />
                    {Array.from({ length: 8 }, (_, j) => (
                      <path
                        key={j}
                        transform={'rotate(' + j * 45 + ')'}
                        fill="#ffffefc9"
                        d={'M0 -4.32 L' + (j % 2 ? 21.6 : 50.4) + ' 0 L0 4.32Z'}
                      />
                    ))}
                    <circle r="7.68" fill="#fffef8" />
                    <path
                      d="M39 -13L103 -59H193"
                      fill="none"
                      stroke="#fff1caad"
                      strokeWidth="1.6"
                    />
                    <text x="148" y="-73">
                      Venus
                    </text>
                  </g>
                  <path d="M-101 670H101" stroke="#fff2ca92" strokeWidth="1.7" />
                  <circle cy="670" r="5" fill="#f3de9c" />
                  <text className="direction" y="715">
                    {evening ? tr('OESTE', 'WEST') : tr('ESTE', 'EAST')}
                  </text>
                </g>
              </svg>
            </div>
          )}
          <div className="space" aria-hidden={!orbits && !five}>
            <Stars space />
            {!codex && (
              <OrbitDiagram
                day={day}
                hidden={hidden}
                en={en}
                playing={playing}
                progress={five ? progress : undefined}
              />
            )}
          </div>
        </div>
        {codex ? (
          <Suspense fallback={null}>
            <DresdenActivity en={en} key={restart} />
          </Suspense>
        ) : (
          <>
            <aside>
              {five ? (
                <>
                  <div className="tag">✦ {tr('Unimos los puntos', 'Connect the dots')}</div>
                  <h1>
                    {tr('Cinco ciclos,', 'Five cycles,')} <br />
                    {tr('ocho años', 'eight years')}
                  </h1>
                  <p>
                    {tr(
                      'Marcamos dónde está la Tierra cada vez que Venus pasa entre ella y el Sol. ¿Qué figura ves?',
                      'We mark Earth’s position each time Venus passes between Earth and the Sun. What shape do you see?'
                    )}
                  </p>
                  <div className="box">
                    <div className="caps">
                      {tr('En la cuenta del calendario', 'In the calendar count')}
                    </div>
                    <div aria-live="polite" className="val">
                      {count === 5
                        ? tr('5 ciclos = 8 Haab’', '5 cycles = 8 Haab’')
                        : count === 0
                          ? tr('Punto de partida', 'Starting point')
                          : count +
                            (count === 1 ? tr(' ciclo', ' cycle') : tr(' ciclos', ' cycles')) +
                            ' · ' +
                            (count * cycle).toLocaleString(en ? 'en-US' : 'es-MX') +
                            tr(' días', ' days')}
                    </div>
                    <div className="row">
                      <button disabled={!ticks} onClick={() => jump(Math.ceil(progress) - 1)}>
                        {tr('−1 ciclo', '−1 cycle')}
                      </button>
                      <button disabled={count === 5} onClick={() => jump(count + 1)}>
                        {tr('+1 ciclo', '+1 cycle')}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {orbits ? (
                    <>
                      <div className="tag">✦ {tr('El viaje de Venus', 'The journey of Venus')}</div>
                      <h1>
                        {tr('Dos planetas,', 'Two planets,')} <br />
                        {tr('un ciclo', 'one cycle')}
                      </h1>
                      <p>
                        {tr(
                          'Venus da la vuelta al Sol más rápido que la Tierra. Mueve el tiempo. ¿Cuándo dejamos de ver a Venus?',
                          'Venus goes around the Sun faster than Earth. Move the slider. When does Venus disappear from our sky?'
                        )}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="tag">
                        ✦{' '}
                        {hidden
                          ? tr('El resplandor del Sol', 'Sun glare')
                          : evening
                            ? tr('El cielo cambia', 'The sky changes')
                            : tr('Venus desde la Tierra', 'Venus from Earth')}
                      </div>
                      <h1>
                        {hidden
                          ? tr('Fuera de', 'Out of')
                          : evening
                            ? tr('Al caer', 'After')
                            : tr('Antes de', 'Before')}{' '}
                        <br />
                        {hidden
                          ? tr('la vista', 'sight')
                          : evening
                            ? tr('la tarde', 'sunset')
                            : tr('amanecer', 'sunrise')}
                      </h1>
                      <p>
                        {hidden ? (
                          tr(
                            'Venus sigue ahí. La luz del Sol nos impide verlo. Avanza hasta que vuelva a aparecer.',
                            'Venus is still there. Sunlight hides it. Move forward until it reappears.'
                          )
                        ) : evening ? (
                          <>
                            {' '}
                            {tr(
                              '¡Es el mismo planeta! Meses después, busca a Venus hacia el ',
                              'It’s the same planet! Months later, look for Venus in the '
                            )}
                            <em>{tr('oeste', 'west')}</em>
                            {tr(' al anochecer.', ' at dusk.')}
                          </>
                        ) : (
                          <>
                            {' '}
                            {tr(
                              'Los mayas seguían a Venus en el cielo. Mira hacia el ',
                              'The Maya tracked Venus in the sky. Look '
                            )}
                            <em>{tr('este', 'east')}</em>
                            {tr('. ¿Ves el punto brillante?', '. Can you see the bright point?')}
                          </>
                        )}
                      </p>
                    </>
                  )}
                  <div className="box">
                    <div aria-live="polite">
                      <div className="caps">
                        {orbits
                          ? tr('Desde la Tierra', 'From Earth')
                          : hidden
                            ? tr('Venus no se ve', 'Venus is hidden')
                            : evening
                              ? tr('Venus por la tarde', 'Evening Venus')
                              : tr('Venus por la mañana', 'Morning Venus')}
                      </div>
                      <div className="val">
                        {orbits
                          ? hidden
                            ? tr('No se ve', 'Out of sight')
                            : evening
                              ? tr('Se ve al atardecer', 'Visible at sunset')
                              : tr('Se ve al amanecer', 'Visible at sunrise')
                          : hidden
                            ? tr('Cerca del Sol en el cielo', 'Near the Sun in our sky')
                            : evening
                              ? tr('Después de la puesta del Sol', 'After sunset')
                              : tr('Antes de salir el Sol', 'Before sunrise')}
                      </div>
                    </div>
                    <div className="row">
                      <button aria-pressed={!hidden && !evening} onClick={() => jump(dawn)}>
                        {tr('Amanecer', 'Sunrise')}
                      </button>
                      <button aria-pressed={!hidden && evening} onClick={() => jump(dusk)}>
                        {tr('Atardecer', 'Sunset')}
                      </button>
                    </div>
                  </div>
                </>
              )}
              <button
                className="sub"
                onClick={() => {
                  setPlaying(false);
                  info.current?.showModal();
                }}
              >
                <Info />
                {question}
              </button>
            </aside>
            <footer>
              <button
                className="play"
                aria-label={playing ? tr('Pausar', 'Pause') : tr('Reproducir', 'Play')}
                onClick={() => {
                  if (five ? count === 5 : day === cycle) jump(0);
                  setPlaying(!playing);
                }}
              >
                {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
              </button>
              <span>{five ? tr('Inicio', 'Start') : tr('Día 0', 'Day 0')}</span>
              {/* Changing a range's max can clamp its restored value before React sets the new bounds. */}
              <input
                key={mode}
                type="range"
                min="0"
                max={five ? 5 : cycle}
                value={five ? count : day}
                aria-label={
                  five ? tr('Ciclos de Venus', 'Venus cycles') : tr('Día del ciclo', 'Cycle day')
                }
                aria-valuetext={label}
                onPointerDown={() => setPlaying(false)}
                onChange={(e) => jump(+e.target.value)}
                style={
                  { '--progress': (five ? count / 5 : day / cycle) * 100 + '%' } as CSSProperties
                }
              />
              <output aria-live="off">{label}</output>
            </footer>
            <dialog ref={info} aria-labelledby="venus-question">
              <h2 id="venus-question">{question}</h2>
              <p>
                {five
                  ? tr(
                      'Cada línea une dos posiciones de la Tierra. No es la ruta de Venus. Al cabo de cinco ciclos, la Tierra vuelve casi al punto de partida.',
                      'Each line joins two positions of Earth. Venus doesn’t travel along these lines. After five cycles, Earth returns almost to the starting point.'
                    )
                  : orbits
                    ? tr(
                        'Sigue las líneas desde la Tierra. Cuando apuntan casi en la misma dirección, el brillo del Sol nos oculta a Venus. Prueba los días 0 y 292. ¿Qué cambia de lugar?',
                        'Follow the lines from Earth. When they point almost the same way, sunlight hides Venus. Try days 0 and 292. What changes position?'
                      )
                    : hidden
                      ? tr(
                          'Desde la Tierra, Venus parece muy cerca del Sol. Puede pasar entre la Tierra y el Sol o al otro lado del Sol.',
                          'From Earth, Venus looks close to the Sun. It can pass between Earth and the Sun or on the far side of the Sun.'
                        )
                      : evening
                        ? tr(
                            'Venus y la Tierra giran alrededor del Sol a velocidades distintas. A veces Venus sale antes que el Sol. Otras veces se pone después.',
                            'Venus and Earth travel around the Sun at different speeds. Sometimes Venus rises before the Sun. Other times it sets after the Sun.'
                          )
                        : tr(
                            'Venus refleja la luz del Sol. Sus nubes devuelven mucha luz hacia nosotros. Por eso brilla tanto.',
                            'Venus reflects sunlight. Its clouds bounce lots of light back toward us. That’s why it shines so brightly.'
                          )}
              </p>
              <p>
                {five
                  ? tr(
                      'En el calendario, 5 ciclos de 584 días suman 2,920 días, igual que 8 años Haab’ de 365 días. En el cielo, el ciclo de Venus dura un poco menos de 584 días.',
                      'In the calendar, 5 cycles of 584 days add up to 2,920 days, the same as 8 Haab’ years of 365 days. In the sky, Venus’s cycle is slightly shorter than 584 days.'
                    )
                  : tr(
                      'El modelo usa un ciclo de 584 días. La visibilidad real cambia según el lugar y la fecha.',
                      'This model uses a 584-day cycle. Actual visibility depends on the place and date.'
                    )}
              </p>
              <form method="dialog">
                <button>{tr('Cerrar', 'Close')}</button>
              </form>
            </dialog>
          </>
        )}
      </div>
    </main>
  );
}
