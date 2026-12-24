import React from 'react';
import { MayaNumeral } from '../../core/components/instrument/MayaNumeral';
import { gearPath, polar } from '../../core/utils/gear';
import {
  CALENDAR_ROUND,
  HAAB_NAMES,
  TZOLKIN_GLOSS,
  TZOLKIN_NAMES,
  formatHaab,
  formatTzolkin,
  haab,
  tzolkin
} from '../../core/calendar/maya';

export type MachineEmphasis = 'tzolkin' | 'haab' | 'both';

interface CalendarMachineProps {
  /** Days since 0.0.0.0.0 — the single source of truth; every angle derives from it. */
  dayCount: number;
  emphasis: MachineEmphasis;
  /** Cog turn duration in ms (0 = jump, e.g. reduced motion). */
  turnMs: number;
}

/** Tooth pitch is equal on every cog so they genuinely mesh: pitch radius = n × K. */
const K = 5.6;
const TOOTH = 5;

interface CogProps {
  teeth: number;
  hubLabel: string;
  cx: number;
  cy: number;
  /** Unwrapped rotation in degrees (CSS rotate: positive = clockwise). */
  angle: number;
  /** +1: slots numbered clockwise, −1: counter-clockwise (meshed cogs counter-rotate). */
  dir: 1 | -1;
  /** Index of the slot at the reading point. */
  active: number;
  /** Slot indices drawn dimmed (e.g. unused Haab' days during Wayeb'). */
  dimmed?: (index: number) => boolean;
  /** Tooth-phase nudge (deg) so neighbouring teeth interleave. */
  toothPhase?: number;
  turnMs: number;
  /** Draws slot `i`'s content at the origin, already rotated to slot angle. */
  renderSlot: (i: number, isActive: boolean) => React.ReactNode;
}

const Cog: React.FC<CogProps> = ({
  teeth,
  hubLabel,
  cx,
  cy,
  angle,
  dir,
  active,
  dimmed,
  toothPhase = 0,
  turnMs,
  renderSlot
}) => {
  const pitchR = teeth * K;
  const root = pitchR - TOOTH;
  const tip = pitchR + TOOTH;
  const step = 360 / teeth;
  const slots = Array.from({ length: teeth }, (_, i) => i);
  // Reading-point wedge: fixed, so it does not rotate with the cog.
  const half = step / 2;
  const w0 = polar(root - 2, -half);
  const w1 = polar(root - 2, half);
  const w2 = polar(root * 0.28, half);
  const w3 = polar(root * 0.28, -half);
  const wedge = `M ${w0.x} ${w0.y} A ${root - 2} ${root - 2} 0 0 1 ${w1.x} ${w1.y} L ${w2.x} ${w2.y} A ${root * 0.28} ${root * 0.28} 0 0 0 ${w3.x} ${w3.y} Z`;

  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g
        style={{
          transform: `rotate(${angle}deg)`,
          transition: turnMs > 0 ? `transform ${turnMs}ms cubic-bezier(0.25, 0.8, 0.25, 1)` : 'none'
        }}
      >
        <path
          d={gearPath(teeth, root, tip)}
          fill="url(#lesson02-gear-face)"
          className="stroke-maya-goldDark"
          strokeWidth={1.4}
          transform={`rotate(${toothPhase})`}
        />
        <circle r={root - 3} fill="none" className="stroke-maya-goldDark/40" strokeWidth={0.8} />
        <circle r={root * 0.32} fill="none" className="stroke-maya-goldDark/40" strokeWidth={0.8} />
        {slots.map((i) => (
          <g
            key={i}
            transform={`rotate(${dir * i * step})`}
            opacity={dimmed?.(i) ? 0.25 : i === active ? 1 : 0.78}
          >
            {renderSlot(i, i === active)}
            {/* A fine engraved divider between teeth makes each slot distinct. */}
            <line
              x1={polar(root * 0.38, step / 2).x}
              y1={polar(root * 0.38, step / 2).y}
              x2={polar(root - 6, step / 2).x}
              y2={polar(root - 6, step / 2).y}
              className="stroke-maya-goldDark/40"
              strokeWidth={0.6}
            />
          </g>
        ))}
      </g>
      <path d={wedge} fill="#d4af37" fillOpacity={0.16} stroke="#d4af37" strokeOpacity={0.55} />
      {/* Fixed hub labels explain the two factors without obscuring the rotating slots. */}
      <circle r={root * 0.27} className="fill-maya-bg stroke-maya-goldDark" strokeWidth={1} />
      <text
        y={-2}
        textAnchor="middle"
        className="font-mono fill-maya-goldLight"
        fontSize={14}
        fontWeight={700}
      >
        {teeth}
      </text>
      <text y={8} textAnchor="middle" fontSize={6.8} className="font-mono fill-maya-textDim">
        {hubLabel}
      </text>
      {/* Reading pointer */}
      <path
        d={`M -6 ${-tip - 9} L 6 ${-tip - 9} L 0 ${-tip - 1} Z`}
        fill="#d4af37"
        stroke="#0d1018"
        strokeWidth={0.8}
      />
    </g>
  );
};

const radialText = (
  label: string,
  r: number,
  size: number,
  active: boolean
): React.ReactElement => (
  <text
    transform={`translate(0 ${-r}) rotate(-90)`}
    textAnchor="middle"
    dominantBaseline="central"
    fontSize={size}
    fontFamily="'JetBrains Mono', monospace"
    fill={active ? '#f3e5ab' : '#a39e93'}
    fontWeight={active ? 700 : 400}
  >
    {label}
  </text>
);

/** Row caption (right of each cog pair): the machine's current reading. */
const Readout: React.FC<{
  x: number;
  y: number;
  kicker: string;
  big: string;
  small: string;
  tiny: string;
}> = ({ x, y, kicker, big, small, tiny }) => (
  <g transform={`translate(${x} ${y})`}>
    <text fontFamily="'JetBrains Mono', monospace" fontSize={11} letterSpacing={2} fill="#d4af37">
      {kicker}
    </text>
    <text
      y={46}
      fontFamily="Cinzel, Georgia, serif"
      fontSize={big.length > 15 ? 22 : 28}
      fontWeight={700}
      fill="#f5ecd7"
    >
      {big}
    </text>
    <text y={74} fontFamily="'Plus Jakarta Sans', sans-serif" fontSize={13} fill="#a39e93">
      {small}
    </text>
    <text y={96} fontFamily="'JetBrains Mono', monospace" fontSize={11} fill="#8b6b23">
      {tiny}
    </text>
  </g>
);

export const CalendarMachine: React.FC<CalendarMachineProps> = ({ dayCount, emphasis, turnMs }) => {
  const tz = tzolkin(dayCount);
  const hb = haab(dayCount);

  // Unwrapped angles. Tzolk'in: both cogs tick once per day. Haab': the day
  // cog ticks daily and carries into the month cog like an odometer.
  const aNum = -((dayCount + 3) * 360) / 13; // coefficient cog: slot k at the top
  const aName = ((dayCount + 19) * 360) / 20; // name cog counter-rotates
  const yearsElapsed = Math.floor((dayCount + 348) / 365);
  const monthTicks = yearsElapsed * 19 + hb.monthIndex;
  const aMonthDay = -((monthTicks * 20 + hb.day) * 360) / 20; // day cog
  const aMonth = (monthTicks * 360) / 19; // month cog counter-rotates

  const rowTz = 128;
  const rowHb = 408;
  const tzOpacity = emphasis === 'haab' ? 0.5 : 1;
  const hbOpacity = emphasis === 'tzolkin' ? 0.5 : 1;

  const pNum = 13 * K;
  const pName = 20 * K;
  const pDay = 20 * K;
  const pMonth = 19 * K;
  const xA = 124;
  const xB = xA + pNum + pName;
  const xC = xA; // day cog aligned to the same left edge as row 1
  const xD = xC + pDay + pMonth;

  return (
    <svg
      viewBox="0 0 780 540"
      className="w-full h-full"
      role="img"
      aria-label={`Calendar machine reading ${formatTzolkin(tz)}, ${formatHaab(hb)}`}
    >
      <defs>
        <radialGradient id="lesson02-gear-face">
          <stop offset="0%" stopColor="currentColor" className="text-maya-surface" />
          <stop offset="60%" stopColor="currentColor" className="text-maya-surfaceHover" />
          <stop offset="100%" stopColor="currentColor" className="text-maya-surface" />
        </radialGradient>
      </defs>
      {/* Tzolk'in — two cogs, both advance every day */}
      <g opacity={tzOpacity} style={{ transition: 'opacity 0.4s' }}>
        <Cog
          teeth={13}
          hubLabel="NUM"
          cx={xA}
          cy={rowTz}
          angle={aNum}
          dir={1}
          active={tz.number - 1}
          turnMs={turnMs}
          renderSlot={(i, on) => (
            <g transform={`translate(0 ${-44})`} color={on ? '#f3e5ab' : '#a39e93'}>
              <MayaNumeral value={i + 1} unit={3.2} />
            </g>
          )}
        />
        <Cog
          teeth={20}
          hubLabel="NAME"
          cx={xB}
          cy={rowTz}
          angle={aName}
          dir={-1}
          active={tz.nameIndex}
          toothPhase={-4.6}
          turnMs={turnMs}
          renderSlot={(i, on) => radialText(TZOLKIN_NAMES[i], 76, 10.5, on)}
        />
        <Readout
          x={486}
          y={rowTz - 52}
          kicker="TZOLK'IN · 13 × 20 = 260"
          big={formatTzolkin(tz)}
          small={`“${TZOLKIN_GLOSS[tz.nameIndex]}”`}
          tiny={`conventional gloss · day ${tz.position + 1} of 260`}
        />
      </g>

      {/* Haab' — day cog carries into the month cog */}
      <g opacity={hbOpacity} style={{ transition: 'opacity 0.4s' }}>
        <Cog
          teeth={20}
          hubLabel="DAY"
          cx={xC}
          cy={rowHb}
          angle={aMonthDay}
          dir={1}
          active={hb.day}
          dimmed={(i) => hb.monthIndex === 18 && i > 4}
          turnMs={turnMs}
          renderSlot={(i, on) => (
            <g transform={`translate(0 ${-82})`} color={on ? '#f3e5ab' : '#a39e93'}>
              <MayaNumeral value={i} unit={2.9} />
            </g>
          )}
        />
        <Cog
          teeth={19}
          hubLabel="MONTH"
          cx={xD}
          cy={rowHb}
          angle={aMonth}
          dir={-1}
          active={hb.monthIndex}
          toothPhase={-4.6}
          turnMs={turnMs}
          renderSlot={(i, on) => radialText(HAAB_NAMES[i], 73, 10.5, on)}
        />
        <Readout
          x={486}
          y={rowHb - 52}
          kicker="HAAB’ · 18 × 20 + 5 = 365"
          big={formatHaab(hb)}
          small={`month ${hb.monthIndex + 1} of 19${hb.day === 0 ? ' · day 0 = the “seating”' : ''}`}
          tiny={`day ${hb.position + 1} of 365`}
        />
        <text
          x={486}
          y={rowHb + 62}
          fontFamily="'JetBrains Mono', monospace"
          fontSize={10}
          fill="#8b6b23"
        >
          day cog carries into the month cog
        </text>
        <text
          x={486}
          y={rowHb + 76}
          fontFamily="'JetBrains Mono', monospace"
          fontSize={10}
          fill="#8b6b23"
        >
          every 20 days (Wayeb’ after 5)
        </text>
      </g>

      {/* Calendar Round meter */}
      <g transform="translate(486 262)">
        <text
          fontFamily="'JetBrains Mono', monospace"
          fontSize={10}
          letterSpacing={2}
          fill="#8b6b23"
        >
          CALENDAR ROUND · 18,980
        </text>
        <rect y={8} width={290} height={6} rx={3} fill="#1b2133" />
        <rect
          y={8}
          width={
            (290 * (((dayCount % CALENDAR_ROUND) + CALENDAR_ROUND) % CALENDAR_ROUND)) /
            CALENDAR_ROUND
          }
          height={6}
          rx={3}
          fill="#d4af37"
        />
      </g>
    </svg>
  );
};
