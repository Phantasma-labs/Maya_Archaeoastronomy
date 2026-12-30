import { HomeLink } from '../HomeLink';
import { NextLesson } from '../NextLesson';
import { Link } from 'react-router-dom';
import { CalendarDays, CircleDotDashed, Sun, Orbit, RotateCcw } from 'lucide-react';
import { gearPath } from '../../core/utils/gear';
import { MayaNumeral } from '../../core/components/instrument/MayaNumeral';
import { layouts, dialState, slotName, type Calendar } from './dial';
export function CalendarHeader({
  calendar,
  en,
  setEn,
  reset
}: {
  calendar: Calendar | 'explore';
  en: boolean;
  setEn: (v: boolean) => void;
  reset: () => void;
}) {
  const tr = (es: string, english: string) => (en ? english : es);
  const choices = [
    ['tzolkin', 'Tzolk’in', 'Tzolk’in', CircleDotDashed],
    ['haab', 'Haab’', 'Haab’', Sun],
    ['round', tr('Rueda calendárica', 'Calendar Round'), tr('Rueda', 'Round'), Orbit],
    ['explore', tr('Explora una fecha', 'Explore a date'), tr('Fecha', 'Date'), CalendarDays]
  ] as const;
  return (
    <header>
      <HomeLink en={en} className="tz-back" />
      <i />
      <span className="gold">02</span>
      <span className="tz-title">{tr('La rueda calendárica', 'The Calendar Round')}</span>
      <span className="tz-mobile tz-caption">{tr('Calendarios', 'Calendars')}</span>
      <nav className="calendar-links" aria-label={tr('Calendarios', 'Calendars')}>
        {choices.map(([id, label, short, Icon]) => (
          <Link
            key={id}
            aria-label={label}
            className="calendar-switch"
            aria-current={calendar === id ? 'page' : undefined}
            to={'?calendar=' + id}
          >
            <span className="tz-desktop">{label}</span>
            <span className="tz-mobile">
              <Icon />
              {short}
            </span>
          </Link>
        ))}
      </nav>
      <i />
      <button className="tz-reset" onClick={reset} aria-label={tr('Reiniciar', 'Reset')}>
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
  );
}
export function FlatWheels({ position: date, calendar }: { position: number; calendar: Calendar }) {
  const state = dialState(calendar, date);
  const year = calendar !== 'tzolkin';
  return (
    <svg className="flat" width="1920" height="1080" aria-hidden="true">
      {layouts[calendar].map(({ n, x, dir, radius, inner, labels }) => {
        const textCalendar = calendar === 'round' && dir < 0 ? 'haab' : calendar;
        const position = dir === 1 ? state.day : state.month;
        return (
          <g key={n} transform={`translate(${x} 505) scale(1 .905)`}>
            <path
              d={gearPath(n, radius - 19, radius + 16)}
              transform={`rotate(${(n === 13 ? 90 : 9) - (dir * position * 360) / n})`}
              fill="#34454a"
              stroke="#d4af37"
              strokeWidth={2}
            />
            <circle r={inner - 5} fill="#121622" stroke="#d4af37" strokeWidth={3} />
            {Array.from({ length: n }, (_, i) => {
              const a = (dir * (i - position) * 2 * Math.PI) / n,
                r = labels;
              const active = (i - position) % n === 0;
              return (
                <g
                  key={i}
                  opacity={state.wayeb && dir === 1 && i >= 5 ? 0.18 : 1}
                  transform={`translate(${r * Math.sin(a)} ${-r * Math.cos(a)})`}
                  color={active ? '#121622' : '#f5ecd7'}
                >
                  {active && <circle r={year ? 33 : 44} fill="#f3e5ab" />}
                  {dir === 1 && calendar !== 'round' ? (
                    <MayaNumeral value={year ? i : i + 1} unit={year ? 8 : 11} />
                  ) : (
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={slotName(textCalendar, i).length > 6 ? 15 : year ? 16 : 19}
                      fill="currentColor"
                    >
                      {slotName(textCalendar, i)}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
