import { useEffect, useRef, useState } from 'react';
import { Sun, Pause, Play } from 'lucide-react';
import { CALENDAR_ROUND, HAAB_LENGTH, TZOLKIN_LENGTH } from '../../core/calendar/maya';
import { MayaNumeral } from '../../core/components/instrument/MayaNumeral';
import { CalendarHeader, FlatWheels } from './CalendarStage';
import { dialState, layouts, pairAt } from './dial';
import { tzolkinOpening } from './config';
import { useCalendarStage } from './useCalendarStage';

const checkpoints = [TZOLKIN_LENGTH, HAAB_LENGTH, CALENDAR_ROUND];
const format = (n: number) => n.toLocaleString('en-US');
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const start = pairAt(0);

function CycleResult({
  days,
  period,
  label,
  en,
  moving
}: {
  days: number;
  period: number;
  label: string;
  en: boolean;
  moving: boolean;
}) {
  const left = period === TZOLKIN_LENGTH;
  const count = Math.floor(days / period),
    extra = days % period;
  const tr = (es: string, english: string) => (en ? english : es);
  const match = days > 0 && extra === 0 && !moving;
  const title =
    days === 0 && !moving
      ? left
        ? tr('Número y nombre', 'Number and name')
        : tr('Día y mes', 'Day and month')
      : moving
        ? left
          ? 'Tzolk’in'
          : 'Haab’'
        : match
          ? tr('Volvió ', 'Back to ') + label
          : tr('Ahora es ', 'Now ') + label;
  let detail;
  if (days === 0 && !moving)
    detail = left
      ? tr('8 es el número y Lamat es el nombre', '8 is the number and Lamat is the name')
      : tr('11 es el día y Pop es el mes', '11 is the day and Pop is the month');
  else if (count === 0) detail = tr(`${extra} de ${period} días`, `${extra} of ${period} days`);
  else if (extra === 0 || moving)
    detail =
      count === 1
        ? tr('1 ciclo completo', '1 full cycle')
        : tr(`${count} ciclos completos`, `${count} full cycles`);
  else
    detail =
      count +
      tr(count === 1 ? ' ciclo y ' : ' ciclos y ', count === 1 ? ' cycle and ' : ' cycles and ') +
      extra +
      tr(extra === 1 ? ' día más' : ' días más', extra === 1 ? ' more day' : ' more days');
  return (
    <div className={'round-result' + (match ? ' matched' : '')}>
      <span>{title}</span>
      <b>{detail}</b>
    </div>
  );
}

export function CalendarRound({ en, setEn }: { en: boolean; setEn: (value: boolean) => void }) {
  const { canvas, board, wrap, ready, renderer, motion, mobile } = useCalendarStage('round', 0);
  const [days, setDays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [travel, setTravel] = useState(false);
  const [paused, setPaused] = useState<number | null>(null);
  const [sweep, setSweep] = useState(false);
  const tr = (es: string, english: string) => (en ? english : es);
  const { left, right } = pairAt(days);
  const complete = days === CALENDAR_ROUND && !travel;
  const advance = useRef(() => {});
  const m = motion.current;

  function jump(target: number, auto = false, reset = false) {
    const dest = Math.max(0, Math.min(CALENDAR_ROUND, target));
    cancelAnimationFrame(m.frame);
    setSweep(false);
    setPaused(null);
    if (!auto || dest === CALENDAR_ROUND) setPlaying(false);
    const from = m.visual;
    const distance = dest - from;
    const fast = Math.abs(distance) > 2;
    const animate = !reset && ready && !reduced() && distance !== 0;
    m.target = dest;
    function finish() {
      m.visual = dest;
      renderer.current?.draw(dest);
      setTravel(false);
      setDays(dest);
      setSweep(animate && dest === CALENDAR_ROUND);
    }
    if (!animate) {
      finish();
      return;
    }
    setTravel(fast);
    const duration = fast ? (Math.abs(distance) > HAAB_LENGTH ? 4600 : 1900) : 390;
    const begin = performance.now();
    const a = dialState('round', from),
      b = dialState('round', dest);
    const turns = duration === 4600 ? 4 : 2;
    let lastSample = -Infinity;
    function tick(now: number) {
      const k = Math.min(1, Math.max(0, (now - begin) / duration));
      if (k >= 1 || reduced()) {
        finish();
        return;
      }
      const ease = k * k * k * (10 + k * (6 * k - 15));
      m.visual = from + distance * ease;
      if (fast) {
        // Compress only the visual rotations. During transit, show cycle counts
        // instead of flashing glyphs for dates that pass faster than a frame.
        const direction = Math.sign(distance);
        renderer.current?.draw(m.visual, {
          day: a.day + (b.day - a.day + direction * turns * 20) * ease,
          month: a.month + (b.month - a.month + direction * (turns - 1) * 19) * ease
        });
        if (now - lastSample >= 75) {
          setDays(Math.max(0, Math.min(CALENDAR_ROUND - 1, Math.floor(m.visual))));
          lastSample = now;
        }
      } else {
        renderer.current?.draw(m.visual);
        setDays(Math.round(m.visual));
      }
      m.frame = requestAnimationFrame(tick);
    }
    m.frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(m.frame);
    const current = Math.round(m.visual);
    const pending = m.target;
    m.target = m.visual = current;
    renderer.current?.draw(current);
    setDays(current);
    setTravel(false);
    setPlaying(false);
    if (travel && pending !== current) setPaused(pending);
  }
  function toggle() {
    if (playing || travel) {
      stop();
      return;
    }
    if (paused !== null) {
      jump(paused);
      return;
    }
    if (complete) {
      jump(0, false, true);
      return;
    }
    setPlaying(true);
    jump(m.target + 1, true);
  }
  useEffect(() => {
    advance.current = () => jump(m.target + 1, true);
  });
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => advance.current(), 950);
    return () => window.clearInterval(timer);
  }, [playing]);
  function prompt() {
    if (travel)
      return tr(
        'Observa cuántos ciclos completa cada calendario.',
        'Watch how many cycles each calendar completes.'
      );
    if (complete)
      return tr(
        '¡Volvieron juntas! Para que se repita la pareja tuvieron que pasar 52 años del Haab’.',
        'Both are back! It took 52 Haab’ years for the pair to repeat.'
      );
    if (days === 0)
      return tr(
        mobile
          ? 'Salta al día 260. ¿Se repiten las dos fechas o solo una?'
          : 'Prueba con 260 días. ¿Se repiten las dos fechas o solo una?',
        'Try 260 days. Do both dates repeat or just one?'
      );
    if (days === TZOLKIN_LENGTH)
      return tr(
        'Volvió 8 Lamat, pero el Haab’ marca otra fecha. Ahora prueba con 365 días.',
        '8 Lamat is back, but the Haab’ date changed. Now try 365 days.'
      );
    if (days === HAAB_LENGTH)
      return tr(
        'Volvió 11 Pop, pero el Tzolk’in cambió. ¿Cuándo volverán las dos fechas juntas?',
        '11 Pop is back, but the Tzolk’in date changed. When will both return together?'
      );
    return tr(
      'Compara las fechas con la pareja inicial. ¿Cuál se repite primero?',
      'Compare the dates with the starting pair. Which repeats first?'
    );
  }
  const elapsed =
    days === 0 && !travel
      ? tr('Punto de partida', 'Starting point')
      : format(days) +
        tr(
          days === 1 ? ' día después' : ' días después',
          days === 1 ? ' day later' : ' days later'
        );
  const step = (delta: number) => jump((travel ? Math.round(m.visual) : m.target) + delta);
  return (
    <main
      className={'tz-study round' + (complete ? ' complete' : '') + (travel ? ' moving' : '')}
      lang={en ? 'en' : 'es'}
    >
      <div className="tz-wrap" ref={wrap}>
        <div className="tz-board" ref={board}>
          <CalendarHeader
            calendar="round"
            en={en}
            setEn={setEn}
            reset={() => jump(0, false, true)}
          />
          <div className="tz-body">
            <div className="tz-readout">
              <div className="tz-text">
                <div className="kicker tz-tag">
                  <Sun />
                  {mobile
                    ? tr('Rueda calendárica', 'Calendar Round')
                    : tr('Dos calendarios mayas', 'Two Maya calendars')}
                </div>
                <h1>
                  {tr('Un día,', 'One day,')}
                  <br /> {tr('dos fechas', 'two dates')}
                </h1>
                <p className="tz-intro">{prompt()}</p>
              </div>
              <div className="tz-panel">
                <div className="tz-card">
                  <div className="tz-meta">
                    <span className="kicker">{tr('Pareja inicial', 'Starting pair')}</span>
                    <span
                      className="tz-counter tz-mobile"
                      aria-live={travel || playing ? 'off' : 'polite'}
                    >
                      {days === 0 ? tr('Inicio', 'Start') : elapsed}
                    </span>
                  </div>
                  <div className="tz-pair">
                    {start.left}
                    <em />
                    {start.right}
                  </div>
                  <div className="tz-controls">
                    <button disabled={!travel && days === 0} onClick={() => step(-1)}>
                      {tr('−1 día', '−1 day')}
                    </button>
                    <button
                      className="tz-play"
                      aria-label={
                        playing || travel
                          ? tr('Pausa', 'Pause')
                          : paused !== null
                            ? tr('Continuar', 'Resume')
                            : complete
                              ? tr('Volver al inicio', 'Return to start')
                              : tr('Reproducir', 'Play')
                      }
                      onClick={toggle}
                    >
                      {playing || travel ? (
                        <Pause fill="currentColor" />
                      ) : (
                        <Play fill="currentColor" />
                      )}
                    </button>
                    <button disabled={complete} className="tz-add" onClick={() => step(1)}>
                      {tr('+1 día', '+1 day')}
                    </button>
                  </div>
                  <div className="round-jump">
                    {tr('Días desde el inicio', 'Days from the start')}
                  </div>
                  <div className="tz-shortcuts">
                    <span className="tz-mobile">{tr('Ir al día', 'Go to')}</span>
                    {checkpoints.map((d) => (
                      <button key={d} aria-pressed={!travel && days === d} onClick={() => jump(d)}>
                        {format(d)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="tz-art">
              <div className="tz-viewport">
                <RoundDiagram {...{ canvas, ready, days, travel, sweep, en }} />
              </div>
              <div className="round-summary" aria-live={playing || travel ? 'off' : 'polite'}>
                {days === 0 && !travel && (
                  <span className="tz-mobile round-hint">
                    {tr(
                      'Cada rueda sigue un ciclo diferente.',
                      'Each wheel follows a different cycle.'
                    )}
                  </span>
                )}
                <CycleResult
                  days={days}
                  period={TZOLKIN_LENGTH}
                  label={left}
                  en={en}
                  moving={travel}
                />
                <CycleResult
                  days={days}
                  period={HAAB_LENGTH}
                  label={right}
                  en={en}
                  moving={travel}
                />
                <div className="round-elapsed">{elapsed}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
export function RoundDiagram({
  canvas,
  ready,
  days,
  travel,
  sweep,
  en,
  cycles = days
}: Pick<ReturnType<typeof useCalendarStage>, 'canvas' | 'ready'> & {
  days: number;
  travel: boolean;
  sweep: boolean;
  en: boolean;
  cycles?: number;
}) {
  const { sacred, solar, left, right } = pairAt(days);
  const tr = (es: string, english: string) => (en ? english : es);
  return (
    <div className="tz-diagram">
      <canvas
        ref={canvas}
        aria-hidden="true"
        style={{ visibility: ready ? 'visible' : 'hidden' }}
      />
      {!ready && <FlatWheels calendar="round" position={days} />}
      {layouts.round.map(({ dir, radius, x }) => {
        const isLeft = dir === 1,
          period = isLeft ? TZOLKIN_LENGTH : HAAB_LENGTH;
        const label = isLeft ? left : right;
        return (
          <div key={dir}>
            <div className="mark" style={{ left: x, top: 505 - radius * 0.905 - 55 }}>
              <strong>
                {isLeft ? 'Tzolk’in' : 'Haab’'}
                <small>
                  {period} {tr('días', 'days')}
                </small>
              </strong>
              <svg width="42" height="33" viewBox="0 0 42 33">
                <path d="M2 2h38L21 30z" fill="#efc758" stroke="#ffeda9" strokeWidth="2" />
              </svg>
            </div>
            <div className="round-hub" style={{ left: x }}>
              {travel ? (
                <>
                  <span className="round-count">{Math.floor(cycles / period)}</span>
                  <small>
                    {tr(
                      Math.floor(cycles / period) === 1 ? 'ciclo' : 'ciclos',
                      Math.floor(cycles / period) === 1 ? 'cycle' : 'cycles'
                    )}
                  </small>
                </>
              ) : (
                <>
                  {isLeft ? (
                    <img
                      className="tz-glyph"
                      alt=""
                      draggable={false}
                      src={tzolkinOpening.signs[sacred.nameIndex].url}
                    />
                  ) : (
                    <svg viewBox="-50 -45 100 90">
                      <MayaNumeral value={solar.day} unit={16} />
                    </svg>
                  )}
                  <div className="hub" style={{ fontSize: Math.min(48, 355 / label.length) }}>
                    {label}
                  </div>
                </>
              )}
            </div>
            {sweep && (
              <svg
                className="round-sweep"
                style={{ left: x }}
                viewBox="-320 -320 640 640"
                aria-hidden="true"
              >
                <circle r={radius - 25} pathLength="100" />
                <circle r={radius - 25} pathLength="100" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}
