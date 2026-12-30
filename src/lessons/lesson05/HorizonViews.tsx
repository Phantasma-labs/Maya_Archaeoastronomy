import React from 'react';
import {
  KEY_DAYS,
  declination,
  formatDayOfYear,
  noonAltitude,
  sunriseAzimuth,
  zenithPassages
} from '../../core/astro/sun';

const MONO = "'JetBrains Mono', monospace";

/* ───────────────────────── Horizon panorama ───────────────────────── */

const AZ_MIN = 50;
const AZ_MAX = 130;
const W = 760;
const PAD = 30;
const azX = (az: number): number => PAD + ((az - AZ_MIN) / (AZ_MAX - AZ_MIN)) * (W - 2 * PAD);
const BASE_Y = 150; // ground line at 0° horizon altitude
const DEG_PX = 11; // vertical pixels per degree of altitude

export interface Marker {
  label: string;
  azimuth: number;
}

interface HorizonPanoramaProps {
  latitude: number;
  day: number;
  horizonAltitude: number;
  /** Platform markers drawn as small temples (E-Group topic); otherwise thin ticks. */
  markers: Marker[];
  asBuildings: boolean;
}

export const HorizonPanorama: React.FC<HorizonPanoramaProps> = ({
  latitude,
  day,
  horizonAltitude,
  markers,
  asBuildings
}) => {
  const az = sunriseAzimuth(latitude, declination(day), horizonAltitude);
  const treeY = BASE_Y - horizonAltitude * DEG_PX;
  const sunX = az === null ? null : azX(az);
  const ticks: number[] = [];
  for (let a = 60; a <= 120; a += 10) ticks.push(a);

  return (
    <svg
      viewBox={`0 0 ${W} 204`}
      className="w-full block"
      role="img"
      aria-label={
        az === null
          ? 'The Sun does not rise on this date at this latitude'
          : `Looking east: sunrise at azimuth ${az.toFixed(1)} degrees`
      }
    >
      <defs>
        <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1428" />
          <stop offset="0.7" stopColor="#3b2f4f" />
          <stop offset="1" stopColor="#d98f4a" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={BASE_Y} fill="url(#dawn)" />
      <rect x={0} y={BASE_Y - 1} width={W} height={60} fill="#0a0d14" />

      {/* Azimuth scale */}
      {ticks.map((a) => (
        <g key={a}>
          <line x1={azX(a)} y1={BASE_Y} x2={azX(a)} y2={BASE_Y + 8} stroke="#6f6a60" />
          <text
            x={azX(a)}
            y={BASE_Y + 22}
            textAnchor="middle"
            fontSize={11}
            fontFamily={MONO}
            fill={a === 90 ? '#f3e5ab' : '#a39e93'}
          >
            {a === 90 ? 'E 90°' : `${a}°`}
          </text>
        </g>
      ))}
      <text x={PAD} y={BASE_Y + 40} fontSize={10} fontFamily={MONO} fill="#a39e93">
        ← north of east
      </text>
      <text
        x={W - PAD}
        y={BASE_Y + 40}
        textAnchor="end"
        fontSize={10}
        fontFamily={MONO}
        fill="#a39e93"
      >
        south of east →
      </text>

      <text
        x={W / 2}
        y={BASE_Y + 40}
        textAnchor="middle"
        fontSize={9}
        fontFamily={MONO}
        fill="#a39e93"
      >
        Sun icon enlarged
      </text>

      {/* Treeline silhouette (raised by the horizon-altitude control) */}
      <path
        d={`M0 ${BASE_Y} L0 ${treeY} ${Array.from({ length: 77 }, (_, i) => {
          const x = i * 10;
          const bump = 4 + ((i * 37) % 7);
          return `L${x} ${treeY - bump} L${x + 5} ${treeY - bump + 5}`;
        }).join(' ')} L${W} ${treeY} L${W} ${BASE_Y} Z`}
        fill="#0a0d14"
      />

      {/* Markers: temples on the platform, or plain ticks */}
      {markers.map((m) =>
        asBuildings ? (
          <g key={m.label} transform={`translate(${azX(m.azimuth)} ${BASE_Y + 1})`}>
            <path
              d="M-15 0 L-12 -22 L-5 -22 L-3 -30 L3 -30 L5 -22 L12 -22 L15 0 Z"
              fill="#171c29"
              stroke="#d4af37"
              strokeOpacity={0.6}
            />
            <text y={-37} textAnchor="middle" fontSize={10} fontFamily={MONO} fill="#d4af37">
              {m.label}
            </text>
          </g>
        ) : (
          <g key={m.label}>
            <line
              x1={azX(m.azimuth)}
              y1={20}
              x2={azX(m.azimuth)}
              y2={BASE_Y}
              stroke="#d4af37"
              strokeOpacity={0.45}
              strokeDasharray="3 5"
            />
            <text
              x={azX(m.azimuth)}
              y={14}
              textAnchor="middle"
              fontSize={10}
              fontFamily={MONO}
              fill="#d4af37"
            >
              {m.label}
            </text>
          </g>
        )
      )}
      {asBuildings && (
        <rect
          x={azX(markers[0]?.azimuth ?? 70) - 40}
          y={BASE_Y + 1}
          width={
            Math.abs(
              azX(markers[markers.length - 1]?.azimuth ?? 110) - azX(markers[0]?.azimuth ?? 70)
            ) + 80
          }
          height={5}
          fill="#171c29"
          stroke="#d4af37"
          strokeOpacity={0.35}
        />
      )}

      {/* Sun */}
      {sunX !== null && (
        <g>
          <circle cx={sunX} cy={treeY - 8} r={22} fill="#f3b556" opacity={0.25} />
          <circle cx={sunX} cy={treeY - 4} r={11} fill="#ffd27a" stroke="#fff3c9" strokeWidth={1} />
        </g>
      )}

      {az === null && (
        <text x={W / 2} y={110} textAnchor="middle" fontSize={16} fill="#f3e5ab">
          The Sun does not rise on this date here
        </text>
      )}
    </svg>
  );
};

/* ───────────────────────── Sunrise azimuth through the year ───────────────────────── */

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTH_START = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];

interface YearChartProps {
  latitude: number;
  day: number;
  horizonAltitude: number;
}

export const YearChart: React.FC<YearChartProps> = ({ latitude, day, horizonAltitude }) => {
  const H = 108;
  const yOf = (az: number): number => 12 + ((az - 55) / 70) * (H - 28);
  const xOf = (d: number): number => PAD + ((d - 1) / 364) * (W - 2 * PAD);
  const pts: string[] = [];
  for (let d = 1; d <= 365; d += 3) {
    const a = sunriseAzimuth(latitude, declination(d), horizonAltitude);
    if (a !== null) pts.push(`${pts.length ? 'L' : 'M'}${xOf(d).toFixed(1)} ${yOf(a).toFixed(1)}`);
  }
  const cur = sunriseAzimuth(latitude, declination(day), horizonAltitude);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full block"
      role="img"
      aria-label={`Sunrise azimuth through the year; current date ${formatDayOfYear(day)}${cur === null ? '' : `, azimuth ${cur.toFixed(1)} degrees`}`}
    >
      {[60, 90, 120].map((angle) => (
        <g key={angle}>
          <line
            x1={PAD}
            y1={yOf(angle)}
            x2={W - PAD}
            y2={yOf(angle)}
            stroke="#2a3550"
            strokeDasharray={angle === 90 ? '2 4' : undefined}
          />
          <text
            x={PAD - 4}
            y={yOf(angle) + 3}
            textAnchor="end"
            fontSize={9}
            fontFamily={MONO}
            fill="#a39e93"
          >
            {angle === 90 ? 'E 90°' : `${angle}°`}
          </text>
        </g>
      ))}
      {Object.values(KEY_DAYS).map((d) => (
        <line
          key={d}
          x1={xOf(d)}
          y1={6}
          x2={xOf(d)}
          y2={H - 16}
          stroke="#d4af37"
          strokeOpacity={0.25}
        />
      ))}
      <path d={pts.join(' ')} fill="none" stroke="#f3e5ab" strokeWidth={2} />
      {MONTHS.map((m, i) => (
        <text
          key={i}
          x={xOf(MONTH_START[i] + 14)}
          y={H - 4}
          textAnchor="middle"
          fontSize={9}
          fontFamily={MONO}
          fill="#a39e93"
        >
          {m}
        </text>
      ))}
      <line x1={xOf(day)} y1={6} x2={xOf(day)} y2={H - 16} stroke="#7fb4d9" strokeWidth={1.5} />
      {cur !== null && <circle cx={xOf(day)} cy={yOf(cur)} r={5} fill="#ffd27a" stroke="#090b10" />}
    </svg>
  );
};

/* ───────────────────────── Zenith view ───────────────────────── */

interface ZenithViewProps {
  latitude: number;
  day: number;
}

export const ZenithView: React.FC<ZenithViewProps> = ({ latitude, day }) => {
  const H = 190;
  const xOf = (d: number): number => PAD + ((d - 1) / 364) * (W - 2 * PAD);
  const yOf = (alt: number): number => 14 + ((90 - alt) / 50) * (H - 44);
  const pts: string[] = [];
  for (let d = 1; d <= 365; d += 3) {
    pts.push(
      `${pts.length ? 'L' : 'M'}${xOf(d).toFixed(1)} ${yOf(noonAltitude(latitude, declination(d))).toFixed(1)}`
    );
  }
  const zen = zenithPassages(latitude);
  const decl = declination(day);
  const alt = noonAltitude(latitude, decl);
  const zenithAngle = 90 - alt; // degrees from vertical
  const sunSouth = latitude > decl; // Sun south of the observer at noon → shadow points north
  const postH = 70;
  const shadow = Math.min(150, postH * Math.tan((zenithAngle * Math.PI) / 180));

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="Noon altitude of the Sun through the year"
      >
        <line
          x1={PAD}
          y1={yOf(90)}
          x2={W - PAD}
          y2={yOf(90)}
          stroke="#d4af37"
          strokeOpacity={0.6}
          strokeDasharray="4 4"
        />
        <text
          x={W - PAD}
          y={yOf(90) - 4}
          textAnchor="end"
          fontSize={10}
          fontFamily={MONO}
          fill="#d4af37"
        >
          overhead (90°)
        </text>
        {[40, 50, 60, 70, 80].map((a) => (
          <g key={a}>
            <line
              x1={PAD}
              y1={yOf(a)}
              x2={W - PAD}
              y2={yOf(a)}
              stroke="#2a3550"
              strokeOpacity={0.6}
            />
            <text
              x={PAD - 4}
              y={yOf(a) + 3}
              textAnchor="end"
              fontSize={9}
              fontFamily={MONO}
              fill="#a39e93"
            >
              {a}°
            </text>
          </g>
        ))}
        <path d={pts.join(' ')} fill="none" stroke="#f3e5ab" strokeWidth={2} />
        {MONTHS.map((m, i) => (
          <text
            key={i}
            x={xOf(MONTH_START[i] + 14)}
            y={H - 6}
            textAnchor="middle"
            fontSize={9}
            fontFamily={MONO}
            fill="#a39e93"
          >
            {m}
          </text>
        ))}
        {zen.map((z, i) => (
          <g key={z}>
            <circle cx={xOf(z)} cy={yOf(90)} r={6} fill="#d4af37" stroke="#090b10" />
            <text
              x={xOf(z)}
              y={yOf(90) + 20 + (zen.length === 2 && zen[1] - zen[0] < 28 && i === 1 ? 14 : 0)}
              textAnchor="middle"
              fontSize={10}
              fontFamily={MONO}
              fill="#d4af37"
            >
              {formatDayOfYear(z)}
            </text>
          </g>
        ))}
        <line x1={xOf(day)} y1={8} x2={xOf(day)} y2={H - 18} stroke="#7fb4d9" strokeWidth={1.5} />
        <circle cx={xOf(day)} cy={yOf(alt)} r={5} fill="#ffd27a" stroke="#090b10" />
      </svg>

      {/* Post and noon shadow */}
      <svg
        viewBox={`0 0 ${W} 110`}
        className="w-full"
        role="img"
        aria-label={
          shadow < 1
            ? 'A post casts no shadow at noon'
            : `A post casts a shadow ${shadow.toFixed(0)} units long at noon`
        }
      >
        <rect x={0} y={80} width={W} height={30} fill="#0a0d14" />
        <text x={PAD} y={100} fontSize={10} fontFamily={MONO} fill="#a39e93">
          N
        </text>
        <text x={W - PAD} y={100} textAnchor="end" fontSize={10} fontFamily={MONO} fill="#a39e93">
          S
        </text>
        <line
          x1={W / 2}
          y1={80}
          x2={W / 2}
          y2={80 - postH}
          stroke="#f3e5ab"
          strokeWidth={6}
          strokeLinecap="round"
        />
        {shadow >= 1 && (
          <line
            x1={W / 2}
            y1={80}
            x2={W / 2 + (sunSouth ? -shadow : shadow)}
            y2={80}
            stroke="#6f6a60"
            strokeOpacity={0.9}
            strokeWidth={6}
            strokeLinecap="round"
          />
        )}
        <text x={W / 2 + 60} y={40} fontSize={13} fill="#f3e5ab">
          {shadow < 1 ? 'No shadow at noon' : `Noon sun ${alt.toFixed(1)}° high`}
        </text>
      </svg>
    </div>
  );
};
