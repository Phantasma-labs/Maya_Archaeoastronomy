import { useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Repeat,
  Sun
} from 'lucide-react';
import {
  CALENDAR_ROUND,
  HAAB_LENGTH,
  TZOLKIN_LENGTH,
  GMT_CORRELATION,
  dayCountFromGregorian,
  dayCountToJdn,
  jdnToGregorian,
  daysInGregorianMonth,
  type CivilDate
} from '../../core/calendar/maya';
import { CalendarHeader } from './CalendarStage';
import { RoundDiagram } from './CalendarRound';
import { dialState, roundOrigin, pairAt } from './dial';
import { useCalendarStage } from './useCalendarStage';

const position = (date: CivilDate) => dayCountFromGregorian(date) - roundOrigin;
const civil = (p: number) => jdnToGregorian(dayCountToJdn(p + roundOrigin));
const example = position({ year: 2026, month: 3, day: 29 });
function today() {
  const d = new Date();
  return position({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() });
}
const months = [
  'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(
    ' '
  ),
  'January February March April May June July August September October November December'.split(' ')
];
function dateText(p: number, en: boolean, style: 'full' | 'short' | 'day' = 'full') {
  const { day, month, year } = civil(p);
  const name = months[+en][month - 1];
  if (style === 'short')
    return en
      ? name.slice(0, 3) + ' ' + day + ', ' + year
      : day + ' ' + name.slice(0, 3) + ' ' + year;
  const label = en ? name + ' ' + day : day + ' de ' + name;
  return style === 'day' ? label : label + (en ? ', ' : ' de ') + year;
}
function mondayOf(p: number) {
  return p - (((dayCountToJdn(p + roundOrigin) % 7) + 7) % 7);
}

function DatePicker({
  p,
  en,
  choose,
  confirm
}: {
  p: number;
  en: boolean;
  choose: (p: number) => void;
  confirm: () => void;
}) {
  const { day, month, year } = civil(p);
  const first = p - day + 1;
  const monday = mondayOf(first);
  const count = daysInGregorianMonth(year, month);
  function monthTo(y: number, m: number) {
    const year = y + (m === 0 ? -1 : m === 13 ? 1 : 0);
    const month = m === 0 ? 12 : m === 13 ? 1 : m;
    choose(position({ year, month, day: Math.min(day, daysInGregorianMonth(year, month)) }));
  }
  return (
    <div className="date-picker">
      <div className="date-month">
        <button
          aria-label={en ? 'Previous month' : 'Mes anterior'}
          onClick={() => monthTo(year, month - 1)}
        >
          <ChevronLeft />
        </button>
        <select
          aria-label={en ? 'Month' : 'Mes'}
          value={month}
          onChange={(e) => monthTo(year, +e.target.value)}
        >
          {months[+en].map((name, i) => (
            <option key={name} value={i + 1}>
              {name[0].toUpperCase() + name.slice(1)}
            </option>
          ))}
        </select>
        <select
          aria-label={en ? 'Year' : 'Año'}
          value={year}
          onChange={(e) => monthTo(+e.target.value, month)}
        >
          {Array.from({ length: Math.max(2150, year) - Math.min(1900, year) + 1 }, (_, i) => (
            <option key={i}>{Math.min(1900, year) + i}</option>
          ))}
        </select>
        <button
          aria-label={en ? 'Next month' : 'Mes siguiente'}
          onClick={() => monthTo(year, month + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="date-grid">
        {[...(en ? 'MTWTFSS' : 'LMMJVSD')].map((d, i) => (
          <b key={i}>{d}</b>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const value = monday + i;
          return (
            <button
              key={i}
              className={value < first || value >= first + count ? 'outside' : ''}
              aria-label={dateText(value, en)}
              aria-pressed={p === value}
              onClick={() => choose(value)}
            >
              {civil(value).day}
            </button>
          );
        })}
      </div>
      <button className="date-confirm" onClick={confirm}>
        {(en ? 'Explore ' : 'Explorar el ') + dateText(p, en, 'day')}
        <ArrowRight />
      </button>
    </div>
  );
}

export function ExploreDate({ en, setEn }: { en: boolean; setEn: (v: boolean) => void }) {
  const { board, wrap, canvas, renderer, motion, ready, mobile } = useCalendarStage(
    'round',
    example
  );
  const [step, setStep] = useState(0);
  const [p, setP] = useState(example);
  const angles = useRef(dialState('round', example));
  const [picking, setPicking] = useState(!mobile);
  const picker = useRef<HTMLDialogElement>(null);
  const [repeat, setRepeat] = useState<number | null>(null);
  const info = useRef<HTMLDialogElement>(null);
  const tr = (es: string, eng: string) => (en ? eng : es);
  const travel = repeat !== null && repeat < CALENDAR_ROUND;
  const complete = repeat === CALENDAR_ROUND;
  const current = travel ? p - CALENDAR_ROUND + (repeat ?? 0) : p;
  const { sacred, solar, left, right } = pairAt(current);
  const first = solar.position === 0,
    last = solar.position === HAAB_LENGTH - 1;
  function go(dest: number, kind: 'select' | 'step' | 'cycle' | 'reset' = 'select') {
    if (mobile && picking) setPicking(false);
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    const cycle = kind === 'cycle';
    const from = m.visual;
    m.target = dest;
    setStep(kind === 'step' ? dest - current : 0);
    setP(dest);
    const finish = () => {
      m.visual = dest;
      angles.current = dialState('round', dest);
      renderer.current?.draw(dest);
      setRepeat(cycle ? CALENDAR_ROUND : null);
    };
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!ready || reduced() || kind === 'reset' || dest === from) {
      finish();
      return;
    }
    setRepeat(cycle ? 0 : null);
    const duration = cycle ? 3500 : kind === 'step' ? 450 : 650;
    const a = angles.current,
      b = dialState('round', dest);
    const arc = (delta: number, size: number) => delta - size * Math.round(delta / size);
    const start = performance.now();
    let lastUpdate = -Infinity;
    function tick(now: number) {
      const k = Math.max(0, (now - start) / duration);
      if (k >= 1 || reduced()) {
        finish();
        return;
      }
      const t = k * k * (3 - 2 * k);
      // Compress full turns during the jump. The counters still use exact elapsed days.
      m.visual = from + (dest - from) * t;
      angles.current = {
        wayeb: false,
        day: a.day + (arc(b.day - a.day, 20) + (cycle ? 60 : 0)) * t,
        month: a.month + (arc(b.month - a.month, 19) + (cycle ? 38 : 0)) * t
      };
      renderer.current?.draw(m.visual, angles.current);
      if (cycle && now - lastUpdate >= 70) {
        setRepeat(Math.floor(t * CALENDAR_ROUND));
        lastUpdate = now;
      }
      m.frame = requestAnimationFrame(tick);
    }
    m.frame = requestAnimationFrame(tick);
  }
  const prompt =
    picking || (mobile && repeat === null && step === 0)
      ? tr(
          mobile
            ? 'Elige un día para ver sus dos fechas mayas.'
            : 'Elige un día en el calendario. Las ruedas te muestran sus dos fechas mayas.',
          'Choose a day. The wheels show its two Maya dates.'
        )
      : travel
        ? tr(
            'Observa cuántos ciclos completa cada calendario.',
            'Watch how many cycles each calendar completes.'
          )
        : complete
          ? tr(
              '¡Volvió la misma pareja! Pasaron 18,980 días. ¿Qué cambió en la fecha?',
              'The same pair is back after 18,980 days! What changed in the date?'
            )
          : last
            ? tr(
                'Es el último día de Wayeb’. Avanza un día. ¿Qué mes del Haab’ empieza?',
                'It’s the last day of Wayeb’. Go forward one day. Which Haab’ month starts?'
              )
            : first
              ? tr(
                  '¡Empieza el mes de Pop! La concha representa el cero. Es el primer día del Haab’.',
                  'Pop begins! The shell means zero. This is the first day of the Haab’.'
                )
              : solar.day === 0
                ? tr(
                    'Empieza un mes. La concha representa el cero.',
                    'A month begins. The shell stands for zero.'
                  )
                : tr(
                    'Avanza un día. ¿Qué cambia en cada rueda?',
                    'Go forward one day. What changes on each wheel?'
                  );
  const original = p - CALENDAR_ROUND;
  return (
    <main
      className={
        'tz-study round explore' +
        (picking && !mobile ? ' picking' : '') +
        (complete ? ' complete' : '')
      }
      lang={en ? 'en' : 'es'}
    >
      <div className="tz-wrap" ref={wrap}>
        <div className="tz-board" ref={board}>
          <CalendarHeader
            calendar="explore"
            en={en}
            setEn={setEn}
            reset={() => {
              go(example, 'reset');
              setPicking(!mobile);
            }}
          />
          <div className="tz-body">
            <div className="tz-readout">
              <div className="tz-text">
                <div className="kicker tz-tag">
                  <Sun />
                  {tr('Calendario gregoriano', 'Gregorian calendar')}
                </div>
                <h1>
                  {tr('Explora', 'Explore')}
                  <br /> {tr('una fecha', 'a date')}
                </h1>
                <p className="tz-intro">{prompt}</p>
              </div>
              <div className="tz-panel">
                <div className="tz-card">
                  {picking && !mobile ? (
                    <DatePicker p={p} en={en} choose={go} confirm={() => setPicking(false)} />
                  ) : (
                    <div className="date-details">
                      {mobile ? (
                        <>
                          <button
                            className="week-title"
                            aria-haspopup="dialog"
                            onClick={() => {
                              go(current, 'reset');
                              picker.current?.showModal();
                            }}
                          >
                            <CalendarDays />
                            {dateText(current, en)}
                            <ChevronDown />
                          </button>
                          <div className="week-strip">
                            {[...(en ? 'MTWTFSS' : 'LMXJVSD')].map((label, i) => {
                              const value = mondayOf(current) + i;
                              return (
                                <button
                                  key={i}
                                  aria-label={dateText(value, en)}
                                  aria-pressed={value === current}
                                  onClick={() => go(value)}
                                >
                                  {label}
                                  <b>{civil(value).day}</b>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="tz-meta">
                            <span className="kicker">
                              {travel
                                ? tr('En camino', 'Counting')
                                : complete
                                  ? tr('La pareja vuelve', 'The pair returns')
                                  : step === 1
                                    ? tr('Un día después', 'One day later')
                                    : step === -1
                                      ? tr('Un día antes', 'One day earlier')
                                      : tr('Fecha elegida', 'Selected date')}
                            </span>
                            <button
                              onClick={() => {
                                go(current, 'reset');
                                setPicking(true);
                              }}
                            >
                              <CalendarDays />
                              {tr('Cambiar', 'Change')}
                            </button>
                          </div>
                          <div
                            className={
                              'tz-pair' +
                              (travel || dateText(current, en).length > 21 ? ' long-date' : '')
                            }
                          >
                            {dateText(current, en)}
                          </div>
                        </>
                      )}
                      <div className="tz-controls">
                        <button onClick={() => go(current - 1, 'step')}>
                          {tr('−1 día', '−1 day')}
                        </button>
                        <button onClick={() => go(today())}>{tr('Hoy', 'Today')}</button>
                        <button className="tz-add" onClick={() => go(current + 1, 'step')}>
                          {tr('+1 día', '+1 day')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                {(!picking || mobile) && (
                  <button
                    className="date-again"
                    onClick={() =>
                      repeat !== null ? go(original) : go(p + CALENDAR_ROUND, 'cycle')
                    }
                  >
                    <Repeat />
                    {repeat !== null
                      ? tr('Volver al ', 'Back to ') + dateText(original, en)
                      : tr('¿Cuándo se repite esta pareja?', 'When does this pair repeat?')}
                  </button>
                )}
                <button className="date-info" onClick={() => info.current?.showModal()}>
                  <Info />
                  {tr('¿Cómo se calcula?', 'How is it calculated?')}
                </button>
              </div>
            </div>
            <div className="tz-art">
              <div className="tz-viewport">
                <RoundDiagram
                  {...{ canvas, ready, travel, en }}
                  days={current}
                  sweep={complete}
                  cycles={repeat ?? 0}
                />
              </div>
              <div className="round-summary" aria-live={travel ? 'off' : 'polite'}>
                <span className={mobile ? 'mobile-result' : 'sr-only'}>
                  {left} · {right}
                </span>
                {[TZOLKIN_LENGTH, HAAB_LENGTH].map((period, i) => {
                  const name = i ? 'Haab’' : 'Tzolk’in';
                  const n = (i ? solar : sacred).position + 1;
                  return (
                    <div key={period} className={'round-result' + (complete ? ' matched' : '')}>
                      <span>
                        {complete
                          ? tr('Volvió ', 'Back to ') + (i ? right : left)
                          : i
                            ? tr('Día y mes', 'Day and month')
                            : tr('Número y nombre', 'Number and name')}
                      </span>
                      <b>
                        {complete
                          ? CALENDAR_ROUND / period + tr(' ciclos del ', ' cycles of the ') + name
                          : tr('Día ', 'Day ') + n + tr(' de ', ' of ') + period}
                      </b>
                    </div>
                  );
                })}
                <div className="round-elapsed">
                  {repeat !== null
                    ? dateText(original, en, 'short') + ' → ' + dateText(current, en, 'short')
                    : !picking && last
                      ? tr('Último día del Haab’', 'Last day of the Haab’')
                      : !picking && first
                        ? tr('Primer día del nuevo ciclo', 'First day of the new cycle')
                        : dateText(p, en)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {mobile && (
        <dialog
          className="month-dialog"
          ref={picker}
          aria-label={tr('Elige una fecha', 'Choose a date')}
        >
          <DatePicker p={p} en={en} choose={go} confirm={() => picker.current?.close()} />
        </dialog>
      )}
      <dialog ref={info} aria-labelledby="date-method">
        <h2 id="date-method">{tr('¿Cómo se calcula?', 'How is it calculated?')}</h2>
        <p>
          {tr(
            'Contamos los días desde una fecha de referencia. Cada día avanzan las dos cuentas. El Tzolk’in se repite cada 260 días y el Haab’ cada 365.',
            'We count days from a reference date. Both counts advance daily. The Tzolk’in repeats every 260 days and the Haab’ every 365.'
          )}
        </p>
        <p>
          {tr(
            'Usamos la correlación GMT para conectar los calendarios. Otras propuestas pueden dar fechas distintas.',
            'We use the GMT correlation to connect the calendars. Other proposals can give different dates.'
          )}{' '}
          (GMT {GMT_CORRELATION})
        </p>
        <button onClick={() => info.current?.close()}>{tr('Cerrar', 'Close')}</button>
      </dialog>
    </main>
  );
}
