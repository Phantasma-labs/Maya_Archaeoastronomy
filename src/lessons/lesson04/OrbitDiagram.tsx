import { memo, useLayoutEffect, useRef } from 'react';
import { conjunctionLongitude, earthAngle, venusAngle, VENUS_RADIUS } from '../../core/astro/venus';

type Body = 'earth' | 'venus' | 'sun';
const radius = 344;
const inner = radius * VENUS_RADIUS;
// A fixed rotation of the whole system frames day 71 like the approved dawn shot.
const rotation = earthAngle(71) - 0.29;
const ticks = Array.from({ length: 180 }, (_, j) => (
  <line
    key={j}
    x1="383"
    x2={j % 5 ? 376 : 367}
    transform={'rotate(' + j * 2 + ')'}
    stroke={j % 5 ? '#bca66f77' : '#e3c375bc'}
    strokeWidth={j % 5 ? 1.3 : 2}
  />
));

// Bake each teaching illustration once. The illuminated limb points left in
// local space, then the entire disc rotates with its radius vector.
const Disc = memo(function Disc({ body, r }: { body: Body; r: number }) {
  const image = useRef<SVGImageElement>(null);
  useLayoutEffect(() => {
    const canvas = document.createElement('canvas');
    const size = r * 3;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx || !image.current) return;
    const pixels = ctx.createImageData(size, size);
    const { sin, cos } = Math;
    let seed = 456;
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const noise = (u: number, v: number) =>
      sin(u * 4 + sin(7 * v)) +
      cos(8 * v + 2 * cos(5 * u)) +
      sin(8 * u - 7 * v + 2 * sin(13 * v)) +
      0.45 * cos(21 * u + 18 * v) +
      0.4 * sin(35 * v + u * 21) +
      random() * 0.6;
    const rim = [80, 140, 165];
    for (let i = 0; i < size * size; i++) {
      const x = (((i % size) + 0.5) * 2) / size - 1,
        y = ((Math.floor(i / size) + 0.5) * 2) / size - 1;
      if (x * x + y * y > 1) continue;
      const z = Math.sqrt(1 - x * x - y * y),
        u = Math.atan2(x, z),
        v = Math.asin(y);
      const light = Math.max(0, -x + 0.1 * z),
        edge = (1 - z) ** 1.7;
      const p = noise(u + 0.5, v + 0.3),
        h = noise(2 * u, 1.3 * v + 0.5);
      let rgb: number[];
      if (body === 'earth') {
        const clouds = Math.min(1, Math.max(0, (h + sin(v * 18 + u * 2) - 0.4) * 0.5));
        rgb = (p > 0.6 ? [96, 136, 94] : [34, 105, 168]).map(
          (c) => c * (1 - clouds) + clouds * 235
        );
      } else if (body === 'venus') {
        const bands = sin(23 * v + 2 * p + cos(12 * u)) * 0.3 + p * 0.38;
        rgb = [253 + 12 * bands, 202 + 18 * bands, 128 + 22 * bands];
      } else {
        const grain = h + sin(p * 9) + random() * 2;
        rgb = [255, 190 + 13 * grain, 68 + 16 * grain];
      }
      for (let c = 0; c < 3; c++)
        pixels.data[i * 4 + c] =
          body === 'sun'
            ? rgb[c] + edge * 68
            : rgb[c] * (0.11 + light ** 0.65) + edge * (0.25 + light) * rim[c];
      pixels.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    image.current.setAttribute('href', canvas.toDataURL());
  }, [body, r]);
  return <image ref={image} x={-r} y={-r} width={r * 2} height={r * 2} />;
});

const Rings = memo(function Rings() {
  return (
    <>
      <defs>
        <radialGradient id="orbit-sun">
          {['#ffdc82', '#ffbb4ee0', '#ff8c2266', '#d5781d16', '#fcac3600'].map((color, i) => (
            <stop key={color} offset={[0, 0.23, 0.33, 0.64, 1][i]} stopColor={color} />
          ))}
        </radialGradient>
      </defs>
      <circle r="395" fill="#070e184d" stroke="#b4975477" strokeWidth="1.4" />
      <circle r="390" fill="none" stroke="#b4975422" />
      {ticks}
      <circle r={radius} fill="none" stroke="#87b4cdaf" strokeWidth="2.6" />
      <circle r={inner} fill="none" stroke="#e7c0729e" strokeWidth="2.2" />
      <circle className="solar-disc" r="290" fill="url(#orbit-sun)" />
    </>
  );
});

// The first conjunction is at twelve o'clock. Use a sixth sample for the
// return instead of closing a regular pentagram by construction.
const marks = Array.from({ length: 6 }, (_, index) => {
  const angle = -Math.PI / 2 - conjunctionLongitude(index);
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
});
const trace = marks.map(({ x, y }, i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');

function FiveCycles({ progress, en }: { progress: number; en: boolean }) {
  const complete = progress === 5;
  return (
    <g className="five-trace">
      <defs>
        <radialGradient id="mark-glow">
          <stop stopColor="#efba48" stopOpacity=".7" />
          <stop offset="1" stopColor="#ffc240" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#ffda74" strokeDasharray="5 5" strokeDashoffset={5 - progress}>
        {[18, 10, 4].map((width) => (
          <path
            key={width}
            d={trace}
            pathLength={5}
            strokeWidth={width}
            opacity={width === 4 ? 1 : 0.09}
          />
        ))}
      </g>
      {marks.slice(0, 5).map(({ x, y }, i) => (
        <g
          key={i}
          transform={'translate(' + x + ' ' + y + ')'}
          className="cycle-mark"
          opacity={progress >= i ? 1 : 0}
        >
          <circle r="65" fill="url(#mark-glow)" />
          <circle r="28" fill="#111a28" stroke="#ffda77" strokeWidth="3" />
          <text y="11" fill="#ffe4a1">
            {i + 1}
          </text>
        </g>
      ))}
      <g className="cycle-mark return-mark" opacity={complete ? 1 : 0}>
        <path d="M37 -344H120" stroke="#ebce82" strokeWidth="2" />
        <text x="138" y="-335" fill="#ffe9aa">
          {en ? 'Almost back' : 'Casi en el inicio'}
        </text>
      </g>
    </g>
  );
}

export function OrbitDiagram({
  day,
  en,
  hidden,
  progress,
  playing
}: {
  day: number;
  en: boolean;
  hidden: boolean;
  progress?: number;
  playing: boolean;
}) {
  const earth = rotation - earthAngle(day),
    venus = rotation - venusAngle(day);
  const ex = radius * Math.cos(earth),
    ey = radius * Math.sin(earth);
  const vx = inner * Math.cos(venus),
    vy = inner * Math.sin(venus);
  // At conjunction the two discs nearly touch. Keep the labels on opposite
  // sides of the pair and within the frame throughout the cycle.
  const close = Math.hypot(ex - vx, ey - vy) < 185;
  const earthX = ex + (ex < 0 ? -119 : 119);
  const earthY = ey;
  const venusX = close ? vx * 0.6 : vx;
  const venusY = close ? vy * 0.6 : vy + (vy < 0 ? -76 : 76);
  const nearKey = (x: number, y: number) =>
    [
      [ex, ey],
      [vx, vy],
      [earthX, earthY],
      [venusX, venusY]
    ].some(([a, b]) => a < x + 80 && Math.abs(b - y) < 66);
  return (
    <svg
      className={playing ? 'dial moving' : 'dial'}
      viewBox="-520 -440 1040 880"
      role="img"
      aria-label={
        progress !== undefined
          ? en
            ? 'Lines joining Earth’s positions at successive Venus conjunctions'
            : 'Líneas que unen las posiciones de la Tierra en conjunciones sucesivas de Venus'
          : en
            ? 'Orbits and sightlines from Earth to Venus and the Sun'
            : 'Órbitas y líneas de visión desde la Tierra hacia Venus y el Sol'
      }
    >
      <Rings />
      <g className="orbit-detail" strokeDasharray="10 9" strokeWidth="3" fill="none">
        <path d={'M0 0L' + ex + ' ' + ey} stroke={hidden ? '#ffb45d' : '#ffe5a798'} />
        <path
          d={'M' + ex + ' ' + ey + 'L' + vx + ' ' + vy}
          stroke={hidden ? '#ffb45d' : '#fff1bada'}
          strokeWidth={hidden ? 5 : 3}
        />
      </g>
      <g className="solar-disc">
        <Disc body="sun" r={69} />
        <circle r="69" fill="none" stroke="#ffedafaa" strokeWidth="2" />
      </g>
      <g className="orbit-detail">
        <text y={close && venusY > 0 ? -108 : 122} fill="#ffe298">
          {en ? 'Sun' : 'Sol'}
        </text>
        <g className="orbit-key">
          <g opacity={nearKey(-166, -184) ? 0 : 1}>
            <text x="-316" y="-174" fill="#f3d798">
              {en ? 'Venus’s orbit' : 'Órbita de Venus'}
            </text>
            <path d="M-307 -184H-166" stroke="#edcc84" strokeWidth="2" />
          </g>
          <g opacity={nearKey(-318, 133) ? 0 : 1}>
            <text x="-387" y="142" fill="#b9daf0">
              {en ? 'Earth’s orbit' : 'Órbita de la Tierra'}
            </text>
            <path d="M-380 133H-318" stroke="#abcce5" strokeWidth="2" />
          </g>
        </g>
        <g
          className="body"
          style={{ transform: 'translate(' + ex + 'px,' + ey + 'px) rotate(' + earth + 'rad)' }}
        >
          <Disc body="earth" r={52} />
        </g>
        <g
          className="body"
          style={{ transform: 'translate(' + vx + 'px,' + vy + 'px) rotate(' + venus + 'rad)' }}
        >
          <Disc body="venus" r={40} />
        </g>
        <text x={earthX} y={earthY + 12} fill="#a8ddff">
          {en ? 'Earth' : 'Tierra'}
        </text>
        <text x={venusX} y={venusY + 12} fill="#ffdc97">
          Venus
        </text>
      </g>
      <FiveCycles progress={progress ?? 0} en={en} />
    </svg>
  );
}
