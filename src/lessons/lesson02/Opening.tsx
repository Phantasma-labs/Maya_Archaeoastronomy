import { useEnglish } from '../../core/utils/useEnglish';
import { ExploreDate } from './ExploreDate';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Hand, Pause, Play, Sun } from 'lucide-react';
import { tzolkin, HAAB_LENGTH, TZOLKIN_LENGTH } from '../../core/calendar/maya';
import { CalendarHeader, FlatWheels } from './CalendarStage';
import { useCalendarStage } from './useCalendarStage';
import { CalendarRound } from './CalendarRound';
import { tzolkinOpening } from './config';

import { layouts, yearDay, slotName, type Calendar } from './dial';
import './tzolkin.css';
import './round.css';
import './explore.css';
import './mobile.css';
import { MayaNumeral } from '../../core/components/instrument/MayaNumeral';

// Align the teaching model to 1 Imix without assigning it a civil date.
const origin = Array.from({ length: TZOLKIN_LENGTH }, (_, i) => i).find(
  (i) => tzolkin(i).position === 0
);
if (origin === undefined) throw new Error('Missing 1 Imix in calendar cycle');
const firstDay = origin;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function YearStrip({ month, day, en }: { month: number; day: number; en: boolean }) {
  const segments = (count: number, selected: number) =>
    Array.from({ length: count }, (_, i) => (
      <b key={i} className={i === selected ? 'current' : i < selected ? 'past' : ''} />
    ));
  return (
    <div className="year-strip">
      <div>
        <div className="year-bars">{segments(18, month)}</div>
        {en ? '18 months of 20 days' : '18 meses de 20 días'}
      </div>
      <span>+</span>
      <div>
        <div className="year-bars dots">{segments(5, month === 18 ? day : -1)}</div>
        {en ? '5 days of Wayeb’' : '5 días de Wayeb’'}
      </div>
      <span>=</span>
      <strong>{en ? '365 days' : '365 días'}</strong>
    </div>
  );
}
export default function Opening() {
  const [params] = useSearchParams();
  const calendar = params.get('calendar') === 'haab' ? 'haab' : 'tzolkin';
  const [en, setEn] = useEnglish();
  if (params.get('calendar') === 'explore') return <ExploreDate en={en} setEn={setEn} />;
  if (params.get('calendar') === 'round') return <CalendarRound en={en} setEn={setEn} />;
  return <CalendarView key={calendar} calendar={calendar} en={en} setEn={setEn} />;
}

function CalendarView({
  calendar,
  en,
  setEn
}: {
  calendar: Calendar;
  en: boolean;
  setEn: (english: boolean) => void;
}) {
  const year = calendar === 'haab';
  const initial = year ? 19 : 7;
  const cycle = year ? HAAB_LENGTH : TZOLKIN_LENGTH;
  const [playing, setPlaying] = useState(false),
    [position, setPosition] = useState(initial),
    [hint, setHint] = useState(0);
  const { canvas, board, wrap, ready, renderer, motion, mobile } = useCalendarStage(
    calendar,
    initial
  );
  const drag = useRef<{ id: number; angle: number; time: number; velocity: number }>();
  const tr = (es: string, english: string) => (en ? english : es);
  const date = year ? yearDay(position) : tzolkin(firstDay + position);
  const t =
    'day' in date
      ? { position: date.position, number: date.day, nameIndex: date.monthIndex }
      : date;
  const name = slotName(calendar, t.nameIndex),
    wayeb = year && t.nameIndex === 18;
  const sign = tzolkinOpening.signs[t.nameIndex];
  function yearPrompt() {
    if (wayeb)
      return tr(
        'Wayeb’ dura solo cinco días. ¿Qué pasa después del día 4?',
        'Wayeb’ lasts just five days. What happens after day 4?'
      );
    if (t.position === 0)
      return tr(
        '¡Empieza otro año! El primer día del Haab’ se llama 0 Pop.',
        'A new year begins! The first day of the Haab’ is 0 Pop.'
      );
    if (t.number === 0) {
      const last = slotName(calendar, t.nameIndex - 1);
      return tr(
        `¡Cambió el mes! Después del 19 ${last} viene el 0 ${name}.`,
        `A new month! After 19 ${last} comes 0 ${name}.`
      );
    }
    if (t.number === 19 && !mobile)
      return tr(
        `Este es el último día de ${name}. Avanza un día. ¿Qué cambia en las dos ruedas?`,
        `It’s the last day of ${name}. Move ahead a day. What changes on the two wheels?`
      );
    if (t.number === 19)
      return tr(
        `Hoy es el último día de ${name}. ¿Qué mes empieza mañana?`,
        `Today is the last day of ${name}. Which month starts tomorrow?`
      );
    return tr(
      'Cada mes tiene 20 días. Mueve la rueda de los días y busca el día 19.',
      'Each month has 20 days. Turn the day wheel to find day 19.'
    );
  }

  // Only completed tooth changes reach React. Fractional rotation stays on the renderer.
  function show(value: number) {
    const previous = Math.round(motion.current.visual);
    motion.current.visual = value;
    renderer.current?.draw(value);
    if (Math.round(value) !== previous) setPosition(Math.round(value));
  }
  function move(days: number, auto = false, reset = false, instant = false) {
    const m = motion.current;
    if (!auto) setPlaying(false);
    cancelAnimationFrame(m.frame);
    drag.current = undefined;
    board.current?.removeAttribute('data-drag');
    setHint(days);
    m.target = reset ? initial : m.target + days;
    const from = m.visual,
      to = m.target,
      start = performance.now();
    if (
      instant ||
      reset ||
      reduced() ||
      Math.abs(days) >= cycle ||
      (year && Math.abs(days) > 20) ||
      !ready
    ) {
      show(to);
      return;
    }
    const jump = Math.abs(days) > 2;
    function tick(now: number) {
      const k = Math.max(0, Math.min(1, (now - start) / (jump ? 1400 : 360))),
        a = 1 - k;
      const ease = jump ? k * k * (3 - 2 * k) : 1 - 2.48 * a * a * a + 1.48 * a * a;
      show(from + (to - from) * ease);
      if (k < 1) m.frame = requestAnimationFrame(tick);
    }
    m.frame = requestAnimationFrame(tick);
  }
  const advance = useRef(() => {});
  useLayoutEffect(() => {
    advance.current = () => move(1, true);
  });
  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => advance.current(), 950);
    return () => clearInterval(interval);
  }, [playing]);
  function angle(e: PointerEvent<HTMLDivElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    return Math.atan2(0.5 - (e.clientY - b.top) / b.height, (e.clientX - b.left) / b.width - 0.5);
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const m = motion.current;
    const coast =
      e.type === 'pointerup' && e.timeStamp - d.time < 80 && !reduced()
        ? Math.max(-2, Math.min(2, Math.round(m.visual - m.target + d.velocity * 52)))
        : 0;
    move(coast);
  }

  const help = (
    <div className="tz-help" role="status">
      <Hand />
      <span>
        {year
          ? hint === HAAB_LENGTH
            ? tr(
                '¡Después de 365 días vuelve la misma fecha!',
                'After 365 days the same date returns!'
              )
            : tr(
                'Arrastra la rueda de los días para avanzar o retroceder.',
                'Drag the day wheel to move forward or back.'
              )
          : hint === 260
            ? tr(
                '¡Después de 260 días vuelve la misma pareja!',
                'After 260 days the same pair returns!'
              )
            : hint === 13
              ? tr(
                  'Vuelve el número. ¿Cambió el nombre?',
                  'The number returns. Did the name change?'
                )
              : hint === 20
                ? tr(
                    'Vuelve el nombre. ¿Cambió el número?',
                    'The name returns. Did the number change?'
                  )
                : tr(
                    mobile
                      ? 'Arrastra una rueda para cambiar de día.'
                      : 'Arrastra una rueda para avanzar o retroceder.',
                    'Drag a wheel to move forward or back.'
                  )}
      </span>
    </div>
  );
  return (
    <main className={year ? 'tz-study year' : 'tz-study'} lang={en ? 'en' : 'es'}>
      <div className="tz-wrap" ref={wrap}>
        <div className="tz-board" ref={board}>
          <CalendarHeader
            calendar={calendar}
            en={en}
            setEn={setEn}
            reset={() => move(0, false, true)}
          />

          <div className="tz-body">
            <div className="tz-readout">
              <div className="tz-text">
                <div className="kicker tz-tag">
                  <Sun />
                  {tr(`Ciclo de ${cycle} días`, `${cycle}-day cycle`)}
                </div>
                <h1>{year ? 'Haab’' : 'Tzolk’in'}</h1>
                <p className="tz-intro">
                  {year
                    ? yearPrompt()
                    : !mobile
                      ? tr(
                          'Cada día tiene un número y un nombre. ¿Qué cambia al avanzar un día?',
                          'Each day has a number and a name. What changes when you move ahead one day?'
                        )
                      : tr(
                          'Avanza un día. ¿Qué pasa con el número y el nombre?',
                          'Move ahead one day. What happens to the number and name?'
                        )}
                </p>
              </div>
              <div className="tz-panel">
                <div className="tz-card">
                  <div className="tz-meta">
                    <span className="kicker">{tr('Fecha maya', 'Maya date')}</span>
                    <span className="tz-counter">
                      {tr('Día', 'Day')} {t.position + 1} {tr('de', 'of')} {cycle}
                    </span>
                  </div>
                  <div className="tz-pair" aria-live={playing ? 'off' : 'polite'}>
                    {t.number} {name}
                  </div>
                  <div className="tz-controls">
                    <button onClick={() => move(-1)}>{tr('−1 día', '−1 day')}</button>
                    <button
                      className="tz-play"
                      aria-label={playing ? tr('Pausa', 'Pause') : tr('Reproducir', 'Play')}
                      onClick={() => {
                        if (!playing) move(1, true);
                        setPlaying(!playing);
                      }}
                    >
                      {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                    </button>
                    <button className="tz-add" onClick={() => move(1)}>
                      {tr('+1 día', '+1 day')}
                    </button>
                  </div>
                  <div className="tz-shortcuts">
                    {tr('Saltar', 'Jump')}
                    {year ? (
                      <>
                        <button onClick={() => move(20)}>+20</button>
                        <button
                          onClick={() =>
                            move(360 - yearDay(motion.current.target).position, false, false, true)
                          }
                        >
                          Wayeb’
                        </button>
                        <button onClick={() => move(HAAB_LENGTH)}>+365</button>
                      </>
                    ) : (
                      [13, 20, TZOLKIN_LENGTH].map((d) => (
                        <button key={d} onClick={() => move(d)}>
                          +{d}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
              {!mobile && help}
            </div>
            <div className="tz-art">
              <div className="tz-viewport">
                <div className="tz-diagram">
                  <canvas
                    ref={canvas}
                    aria-hidden="true"
                    style={{ visibility: ready ? 'visible' : 'hidden' }}
                  />
                  {!ready && <FlatWheels position={position} calendar={calendar} />}
                  {layouts[calendar].map(({ x, n, dir, radius }) => {
                    const passive = year && dir === -1;
                    const label = year
                      ? passive
                        ? tr('Meses y Wayeb’', 'Months and Wayeb’')
                        : wayeb
                          ? tr('Días del 0 al 4', 'Days 0 to 4')
                          : tr('Días del 0 al 19', 'Days 0 to 19')
                      : n === 13
                        ? tr('13 números', '13 numbers')
                        : tr('20 nombres', '20 names');
                    return (
                      <div key={n}>
                        <div className="mark" style={{ left: x, top: 505 - radius * 0.905 - 40 }}>
                          <strong>{label}</strong>
                          {mobile && !passive && (
                            <div
                              aria-hidden="true"
                              className={'tz-lens ' + (dir === 1 ? 'number' : 'name')}
                            >
                              {dir === 1 ? (
                                <>
                                  <svg viewBox="-35 -32 70 64">
                                    <MayaNumeral value={t.number} unit={11} />
                                  </svg>
                                  {t.number}
                                </>
                              ) : (
                                name
                              )}
                            </div>
                          )}
                          <svg width="42" height="33" viewBox="0 0 42 33">
                            <path
                              d="M2 2h38L21 30z"
                              fill="#efc758"
                              stroke="#ffeda9"
                              strokeWidth={2}
                            />
                          </svg>
                        </div>
                        <div
                          className={'wheel ' + (dir === 1 ? 'tz-wl' : 'tz-wr')}
                          style={{ left: x, top: 505, width: radius * 2, height: radius * 1.81 }}
                          role={passive ? undefined : 'slider'}
                          tabIndex={passive ? undefined : 0}
                          aria-label={passive ? undefined : label}
                          aria-valuemin={passive ? undefined : 1}
                          aria-valuemax={passive ? undefined : cycle}
                          aria-valuenow={passive ? undefined : t.position + 1}
                          aria-valuetext={passive ? undefined : t.number + ' ' + name}
                          onKeyDown={(e) => {
                            if (e.key.startsWith('Arrow')) {
                              e.preventDefault();
                              move(['ArrowUp', 'ArrowRight'].includes(e.key) ? 1 : -1);
                            }
                          }}
                          onPointerDown={(e) => {
                            if (passive || !e.isPrimary || e.button !== 0) return;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            if (mobile)
                              board.current?.setAttribute(
                                'data-drag',
                                dir === 1 ? 'number' : 'name'
                              );
                            setPlaying(false);
                            setHint(0);
                            const m = motion.current;
                            cancelAnimationFrame(m.frame);
                            m.target = Math.round(m.visual);
                            drag.current = {
                              id: e.pointerId,
                              angle: angle(e),
                              time: e.timeStamp,
                              velocity: 0
                            };
                          }}
                          onPointerMove={(e) => {
                            const d = drag.current;
                            if (!d || d.id !== e.pointerId) return;
                            const a = angle(e),
                              delta =
                                (dir *
                                  Math.atan2(Math.sin(a - d.angle), Math.cos(a - d.angle)) *
                                  n) /
                                (2 * Math.PI);
                            d.velocity =
                              0.55 * d.velocity +
                              (0.45 * delta) / Math.max(8, e.timeStamp - d.time);
                            d.time = e.timeStamp;
                            d.angle = a;
                            const value = motion.current.visual + delta;
                            motion.current.target = Math.round(value);
                            show(value);
                          }}
                          onPointerUp={release}
                          onLostPointerCapture={release}
                          onPointerCancel={release}
                        >
                          {dir === 1 ? (
                            <>
                              <div className="hub">{t.number}</div>
                              <div className="sub">
                                {year ? tr('Día', 'Day') : tr('Número', 'Number')}
                              </div>
                            </>
                          ) : year ? (
                            <>
                              <div
                                className="hub"
                                style={{
                                  fontSize: name.length > 5 ? 52 : name.length > 4 ? 63 : 75
                                }}
                              >
                                {name}
                              </div>
                              <div className="sub">
                                {wayeb
                                  ? tr('5 días', '5 days')
                                  : tr(
                                      `Mes ${t.nameIndex + 1} de 18`,
                                      `Month ${t.nameIndex + 1} of 18`
                                    )}
                              </div>
                            </>
                          ) : (
                            <>
                              <img
                                className="tz-glyph"
                                src={sign.url}
                                alt={tr('Signo de ', 'Day sign for ') + name}
                                draggable={false}
                              />
                              <div
                                className="hub"
                                style={{
                                  fontSize: name.length > 7 ? 43 : name.length > 5 ? 52 : 61
                                }}
                              >
                                {name}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {mobile && (!year || hint === HAAB_LENGTH) && help}
              {year && (!mobile || hint !== HAAB_LENGTH) && (
                <YearStrip month={t.nameIndex} day={t.number} en={en} />
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
