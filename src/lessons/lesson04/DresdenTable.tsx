import React from 'react';
import { DRESDEN_INTERVALS, MAYA_VENUS_CYCLE as CYCLE } from '../../core/astro/venus';
import { CALENDAR_ROUND } from '../../core/calendar/maya';

/** The Dresden Codex canonical intervals, in days (sum = 584). */
const DRESDEN_PHASES = [
  { key: 'morning', label: 'Morning star', color: '#f3e5ab', text: '#090b10' },
  { key: 'superior', label: 'Absent (superior)', color: '#2a3550', text: '#a39e93' },
  { key: 'evening', label: 'Evening star', color: '#d4af37', text: '#090b10' },
  { key: 'inferior', label: 'Absent (inferior)', color: '#2a3550', text: '#a39e93' }
] as const;

/** Typical modern durations of the same four phases — vary from cycle to cycle. */
const MODERN_PHASES = [263, 50, 263, 8] as const;

const fmt = (n: number) => n.toLocaleString('en-US');

const PhaseBar: React.FC<{
  title: string;
  note: string;
  days: readonly number[];
}> = ({ title, note, days }) => (
  <div>
    <div className="flex items-baseline justify-between mb-1">
      <p className="text-[11px] font-mono uppercase tracking-widest text-maya-gold">{title}</p>
      <p className="text-[10px] font-mono text-maya-textDim">{note}</p>
    </div>
    <div
      aria-hidden="true"
      className="flex h-8 w-full rounded-md overflow-hidden border border-white/10"
    >
      {DRESDEN_PHASES.map((phase, i) => (
        <div
          key={phase.key}
          style={{
            width: `${(days[i] / CYCLE) * 100}%`,
            background: phase.color,
            color: phase.text
          }}
          className="flex items-center justify-center text-[11px] font-mono font-bold border-r border-maya-bg/60 last:border-r-0"
          title={`${phase.label}: ${days[i]} days`}
        >
          {days[i] >= 20 ? days[i] : ''}
        </div>
      ))}
    </div>
    <ul
      className="grid grid-cols-4 gap-2 mt-2 text-[10px] font-mono text-maya-textDim"
      aria-label={title}
    >
      {DRESDEN_PHASES.map((phase, i) => (
        <li key={phase.key} className="min-w-0 flex items-start gap-1.5">
          <span
            aria-hidden="true"
            className="w-2 h-2 mt-0.5 rounded-sm border border-white/20 flex-shrink-0"
            style={{ background: phase.color }}
          />
          <span className="leading-snug">
            <span className="block font-semibold text-maya-cream">{days[i]} days</span>
            {phase.label}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

interface DresdenTableProps {
  /** Number of Venus cycles chained so far, 1..65. */
  cycles: number;
}

/**
 * The Dresden Codex Venus table as a picture: the four canonical intervals
 * of one 584-day cycle compared with typical modern durations, and a chain of
 * cycles that closes after exactly two Calendar Rounds.
 */
export const DresdenTable: React.FC<DresdenTableProps> = ({ cycles }) => {
  const total = cycles * CYCLE;
  const tzShift = total % 260;
  const haShift = total % 365;
  const closed = tzShift === 0 && haShift === 0;

  return (
    <div className="space-y-5">
      <PhaseBar
        title="Dresden Codex (canonical)"
        note="236 + 90 + 250 + 8 = 584"
        days={DRESDEN_INTERVALS}
      />
      <PhaseBar
        title="Typical modern durations"
        note="approximate · vary each cycle"
        days={MODERN_PHASES}
      />

      <div>
        <div className="flex items-baseline justify-between mb-1">
          <p className="text-[11px] font-mono uppercase tracking-widest text-maya-gold">
            {cycles} cycle{cycles > 1 ? 's' : ''} chained
          </p>
          <p className="text-[10px] font-mono text-maya-textDim">
            {fmt(total)} days · {(total / 365).toFixed(1)} Haab’ years
          </p>
        </div>
        {/* 65 ticks along two Calendar Rounds */}
        <div className="relative h-7">
          <div className="absolute inset-x-0 top-3 h-1.5 rounded-full bg-maya-surfaceHover" />
          <div
            className="absolute left-0 top-3 h-1.5 rounded-full bg-maya-gold"
            style={{ width: `${(cycles / 65) * 100}%` }}
          />
          {Array.from({ length: 66 }, (_, i) => (
            <div
              key={i}
              className={`absolute top-2 w-px ${i % 13 === 0 ? 'h-4 bg-maya-gold/80' : 'h-2.5 bg-white/20'}`}
              style={{ left: `${(i / 65) * 100}%` }}
            />
          ))}
          <div
            className="absolute top-0 w-0.5 h-7 bg-maya-cream"
            style={{ left: `${(cycles / 65) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-maya-textDim mt-0.5">
          <span>0</span>
          <span>1 Calendar Round · {fmt(CALENDAR_ROUND)}</span>
          <span>2 Rounds · {fmt(2 * CALENDAR_ROUND)}</span>
        </div>
      </div>

      <div
        className={`rounded-lg border px-3 py-2 text-[12px] leading-relaxed ${
          closed
            ? 'border-maya-gold/70 bg-maya-gold/15 text-maya-goldLight'
            : 'border-white/10 bg-maya-surface/60 text-maya-textDim'
        }`}
        aria-live="polite"
      >
        Name shift after {cycles}: Tzolk’in +{tzShift} days (of 260), Haab’ +{haShift} days (of
        365).{' '}
        {closed
          ? 'Both are zero: the Tzolk’in and Haab’ names are back where they began.'
          : 'They line up again only when both reach zero together.'}
      </div>
    </div>
  );
};
