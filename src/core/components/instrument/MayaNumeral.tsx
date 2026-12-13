import React from 'react';

interface MayaNumeralProps {
  /** 0..19 — one base-20 place. */
  value: number;
  /** Dot diameter in SVG user units; every other measure derives from it. */
  unit?: number;
  /** Stroke/fill colour (defaults to currentColor). */
  color?: string;
}

const clampDigit = (v: number): number => Math.max(0, Math.min(19, Math.floor(v)));

/**
 * Bar-and-dot numeral 0–19, drawn from primitives (no font, no raster).
 * A dot is 1, a bar is 5, and the shell is zero. Rendered as an SVG group
 * centred on (0, 0) so callers place it with a `transform`.
 *
 * Dots sit above the bars and bars stack bottom-up — the standard reading
 * orientation for Classic-period numerals written horizontally.
 */
export const MayaNumeral: React.FC<MayaNumeralProps> = ({
  value,
  unit = 4,
  color = 'currentColor'
}) => {
  const v = clampDigit(value);

  if (v === 0) {
    // Shell: an almond outline with three inner curves — a stylised zero.
    const rx = unit * 2.4;
    const ry = unit * 1.4;
    return (
      <g fill="none" stroke={color} strokeWidth={unit * 0.28} strokeLinecap="round">
        <ellipse cx={0} cy={0} rx={rx} ry={ry} />
        <path d={`M ${-rx * 0.55} ${ry * 0.15} Q 0 ${-ry * 0.7} ${rx * 0.55} ${ry * 0.15}`} />
        <path d={`M ${-rx * 0.3} ${ry * 0.55} Q 0 ${-ry * 0.1} ${rx * 0.3} ${ry * 0.55}`} />
        <path d={`M ${-rx * 0.82} ${-ry * 0.1} L ${-rx * 0.62} ${ry * 0.3}`} />
        <path d={`M ${rx * 0.82} ${-ry * 0.1} L ${rx * 0.62} ${ry * 0.3}`} />
      </g>
    );
  }

  const bars = Math.floor(v / 5);
  const dots = v % 5;
  const rows = bars + (dots > 0 ? 1 : 0);
  const pitch = unit * 1.3;
  const totalH = rows * pitch;
  const barW = unit * 5;
  const barH = unit * 0.95;

  const elements: React.ReactNode[] = [];
  let y = -totalH / 2 + pitch / 2; // centre of the top row
  if (dots > 0) {
    const gap = unit * 1.15;
    const startX = (-(dots - 1) * gap) / 2;
    for (let i = 0; i < dots; i++) {
      elements.push(
        <circle key={`d${i}`} cx={startX + i * gap} cy={y} r={unit * 0.5} fill={color} />
      );
    }
    y += pitch;
  }
  for (let b = 0; b < bars; b++) {
    elements.push(
      <rect
        key={`b${b}`}
        x={-barW / 2}
        y={y - barH / 2}
        width={barW}
        height={barH}
        rx={barH * 0.4}
        fill={color}
      />
    );
    y += pitch;
  }
  return <g>{elements}</g>;
};
