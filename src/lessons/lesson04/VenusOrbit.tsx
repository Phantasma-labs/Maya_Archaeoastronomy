import React from 'react';
import {
  EARTH_RADIUS,
  SYNODIC_PERIOD,
  VENUS_RADIUS,
  conjunctionLongitude,
  earthPosition,
  venusPosition,
  venusSky
} from '../../core/astro/venus';

interface VenusOrbitProps {
  /** Days since an inferior conjunction. */
  t: number;
  mode: 'orbit' | 'pentagram';
  /** Pentagram mode: how many inferior conjunctions to mark (0..N). */
  conjunctions: number;
}

const C = 250; // centre (SVG user units)
const R_EARTH = 190;
const SCALE = R_EARTH / EARTH_RADIUS;
const R_VENUS = VENUS_RADIUS * SCALE;

const EARTH_COLOR = '#7fb4d9';
const VENUS_COLOR = '#f3e5ab';
const SUN_COLOR = '#d4af37';

/** Heliocentric AU → SVG pixels (y flipped so orbits run counter-clockwise on screen). */
const px = (p: { x: number; y: number }) => ({ x: C + p.x * SCALE, y: C - p.y * SCALE });
const onEarthOrbit = (angle: number) => ({
  x: C + Math.cos(angle) * R_EARTH,
  y: C - Math.sin(angle) * R_EARTH
});

export const VenusOrbit: React.FC<VenusOrbitProps> = ({ t, mode, conjunctions }) => {
  const earth = px(earthPosition(t));
  const venus = px(venusPosition(t));
  const sky = venusSky(t);

  // Pentagram: marks + chords between successive inferior conjunctions.
  const marks = Array.from({ length: conjunctions + 1 }, (_, n) =>
    onEarthOrbit(conjunctionLongitude(n))
  );

  return (
    <svg
      viewBox="0 0 500 500"
      className="w-full h-full"
      role="img"
      aria-label={
        mode === 'pentagram'
          ? `Earth’s orbit with ${conjunctions} successive inferior conjunctions connected, starting at zero`
          : `Earth and Venus orbiting the Sun, day ${Math.round(t % SYNODIC_PERIOD)} of the cycle: ${sky.phase.replace(/-/g, ' ')}`
      }
    >
      <defs>
        <radialGradient id="sunGlow">
          <stop offset="0" stopColor={SUN_COLOR} stopOpacity="0.9" />
          <stop offset="1" stopColor={SUN_COLOR} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Orbits */}
      <circle cx={C} cy={C} r={R_EARTH} fill="none" stroke="#2a3550" strokeWidth={1.2} />
      <circle cx={C} cy={C} r={R_VENUS} fill="none" stroke="#2a3550" strokeWidth={1.2} />

      {/* Sun */}
      <circle cx={C} cy={C} r={34} fill="url(#sunGlow)" />
      <circle cx={C} cy={C} r={11} fill={SUN_COLOR} />

      {mode === 'pentagram' && (
        <g>
          {marks.slice(1).map((m, i) => (
            <line
              key={i}
              x1={marks[i].x}
              y1={marks[i].y}
              x2={m.x}
              y2={m.y}
              stroke={VENUS_COLOR}
              strokeWidth={1.6}
              strokeOpacity={0.75}
            />
          ))}
          {marks.map((m, i) => (
            <circle key={i} cx={m.x} cy={m.y} r={4} fill={VENUS_COLOR} />
          ))}
          {/* Every fifth point nearly overlaps an earlier point. Group the
             index labels rather than painting unreadable numbers on top of one another. */}
          {marks.slice(0, 5).map((_, i) => {
            const labelAngle = conjunctionLongitude(i);
            const label = {
              x: C + Math.cos(labelAngle) * (R_EARTH + 26),
              y: C - Math.sin(labelAngle) * (R_EARTH + 26)
            };
            const indices = Array.from({ length: conjunctions + 1 }, (_, n) => n).filter(
              (n) => n % 5 === i
            );
            return (
              <text
                key={i}
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={10}
                fontFamily="'JetBrains Mono', monospace"
                fill={VENUS_COLOR}
              >
                {indices.join('/')}
              </text>
            );
          })}
        </g>
      )}

      {mode === 'orbit' && (
        <g>
          {/* Lines of sight from Earth */}
          <line
            x1={earth.x}
            y1={earth.y}
            x2={C}
            y2={C}
            stroke={SUN_COLOR}
            strokeOpacity={0.55}
            strokeDasharray="4 4"
          />
          <line
            x1={earth.x}
            y1={earth.y}
            x2={venus.x}
            y2={venus.y}
            stroke={VENUS_COLOR}
            strokeOpacity={0.8}
          />
        </g>
      )}

      {/* Planets */}
      <circle cx={venus.x} cy={venus.y} r={7} fill={VENUS_COLOR} stroke="#090b10" strokeWidth={1} />
      <circle cx={earth.x} cy={earth.y} r={8} fill={EARTH_COLOR} stroke="#090b10" strokeWidth={1} />
      {mode === 'orbit' && (
        <>
          <text
            x={venus.x + 11}
            y={venus.y - 9}
            fontSize={10}
            fontFamily="'JetBrains Mono', monospace"
            fill={VENUS_COLOR}
          >
            Venus
          </text>
          <text
            x={earth.x + 12}
            y={earth.y + 14}
            fontSize={10}
            fontFamily="'JetBrains Mono', monospace"
            fill={EARTH_COLOR}
          >
            Earth
          </text>
        </>
      )}
      {mode === 'pentagram' && (
        <g fontSize={10} fontFamily="'JetBrains Mono', monospace">
          <text x={16} y={486} fill={EARTH_COLOR}>
            ● Earth
          </text>
          <text x={90} y={486} fill={VENUS_COLOR}>
            ● Venus / conjunction points
          </text>
        </g>
      )}
    </svg>
  );
};
