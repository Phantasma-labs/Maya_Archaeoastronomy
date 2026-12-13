import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { MayaNumeral } from '../../core/components/instrument/MayaNumeral';
import { StartHere } from '../../core/components/instrument/ControlDeck';

export interface PlaceRowSpec {
  key: string;
  label: string;
  /** Secondary line, e.g. "144,000 days". */
  sub: string;
  digit: number;
  /** Digit range shown to the learner, e.g. "0–19" or "0–17". */
  range: string;
  /** Draw attention to this place (the winal's 18-rule). */
  irregular?: boolean;
  /** Recently carried into — pulses once. */
  carried?: boolean;
  onUp?: () => void;
  onDown?: () => void;
  upDisabled?: boolean;
  downDisabled?: boolean;
}

const stepBtn =
  'w-8 h-8 flex items-center justify-center rounded-md border border-maya-gold/55 bg-maya-gold/10 text-maya-cream shadow-[0_2px_0_rgba(212,175,55,0.25)] hover:bg-maya-gold/25 hover:border-maya-gold hover:-translate-y-px active:translate-y-px active:shadow-none disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none transition-all cursor-pointer';

/**
 * A vertical stack of numeral cells, highest place at the top — the way Long
 * Count numbers are written. Pure view: callers own the digits.
 */
export const PlaceStack: React.FC<{ rows: PlaceRowSpec[]; startHereKey?: string }> = ({
  rows,
  startHereKey
}) => (
  <ol className="space-y-2" aria-label="Place values, highest place first">
    {rows.map((row) => (
      <li
        key={row.key}
        className={`flex items-center gap-3 rounded-xl border px-3 py-1 transition-colors duration-500 ${
          row.carried
            ? 'border-maya-gold/80 bg-maya-gold/15'
            : row.irregular
              ? 'border-dashed border-maya-gold/45 bg-maya-surface/70'
              : 'border-white/10 bg-maya-surface/70'
        }`}
      >
        <div className="w-24 flex-shrink-0">
          <p className="font-serif text-[13px] font-bold text-maya-cream leading-tight">
            {row.label}
          </p>
          <p className="text-[10px] font-mono text-maya-textDim">{row.sub}</p>
          <p
            className={`text-[10px] font-mono ${row.irregular ? 'text-maya-gold' : 'text-maya-textDim'}`}
          >
            digits {row.range}
          </p>
        </div>

        <svg
          viewBox="-85 -42 170 84"
          width={170}
          height={84}
          className="flex-shrink-0 text-maya-goldLight"
          role="img"
          aria-label={`${row.label}: ${row.digit}`}
        >
          <MayaNumeral value={row.digit} unit={11} />
        </svg>

        <p className="w-10 text-center font-mono text-2xl text-maya-cream tabular-nums">
          {row.digit}
        </p>

        {(row.onUp || row.onDown) && (
          <div className="ml-auto flex flex-col gap-1">
            <StartHere active={row.key === startHereKey} label="Press +">
              <button
                className={stepBtn}
                onClick={row.onUp}
                disabled={row.upDisabled}
                aria-label={`Add one ${row.label}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </StartHere>
            <button
              className={stepBtn}
              onClick={row.onDown}
              disabled={row.downDisabled}
              aria-label={`Remove one ${row.label}`}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </li>
    ))}
  </ol>
);
