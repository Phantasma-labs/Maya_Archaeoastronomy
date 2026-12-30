import { memo, useEffect, useRef, useState } from 'react';
import { plazaStone } from './config';
import { markers } from './plaza';

// Bake the masonry once per texture load. Only the SVG sight line and light move.
function drawPlaza(ctx: CanvasRenderingContext2D, limestone?: HTMLImageElement) {
  ctx.clearRect(0, 0, 1920, 1080);
  const surface = new Path2D();
  function line(x: number, y: number, X: number, Y: number, c: string, w = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  function poly(points: [number, number][], col: string, edge = '#ebda9d44') {
    const face = new Path2D();
    points.forEach(([x, y], j) => (j ? face.lineTo(x, y) : face.moveTo(x, y)));
    face.closePath();
    ctx.fillStyle = col;
    ctx.fill(face);
    if (limestone) surface.addPath(face, ctx.getTransform());
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.5;
    ctx.stroke(face);
  }
  function block(x: number, y: number, w: number, h: number, d: number) {
    const b = w * 0.04;
    poly(
      [
        [x - w / 2, y],
        [x + w / 2, y],
        [x + w / 2 - b, y - h],
        [x - w / 2 + b, y - h]
      ],
      '#7c9090',
      '#ffedad77'
    );
    poly(
      [
        [x - w / 2 + b, y - h],
        [x + w / 2 - b, y - h],
        [x + w / 2 - b - d * 0.22, y - h - d],
        [x - w / 2 + b + d * 0.22, y - h - d]
      ],
      '#efdaa2',
      '#f4e4b474'
    );
    line(x - w / 2 + b, y - h + 3, x + w / 2 - b, y - h + 3, '#26343e', 3);
  }
  function temple(x: number, y: number, s: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.translate(-x, -y);
    for (let j = 0; j < 4; j++) block(x, y - j * 18, 203 - j * 20, 14, 9);
    block(x, y - 72, 115, 62, 8);
    for (let j = -1; j <= 1; j++) {
      ctx.fillStyle = '#182028';
      ctx.fillRect(x + j * 33 - 9, y - 122, 18, 44);
    }
    block(x, y - 129, 128, 14, 10);
    block(x, y - 150, 109, 7, 7);
    poly(
      [
        [x - 37, y + 7],
        [x + 37, y + 7],
        [x + 24, y - 73],
        [x - 24, y - 73]
      ],
      '#b3b3a3',
      '#eedcb3'
    );
    for (let j = 0; j < 12; j++)
      line(x - 33 + j, y + 4 - j * 6.5, x + 33 - j, y + 4 - j * 6.5, '#26313acc', 3.2);
    ctx.restore();
  }

  const x = 1248;
  poly(
    [
      [623, 875],
      [1870, 875],
      [1795, 430],
      [690, 430]
    ],
    '#213338',
    '#b6975c77'
  );
  for (let i = -6; i <= 6; i++) line(x + i * 85, 435, x + i * 102, 870, '#cbdbcd23');
  for (let i = 0; i < 9; i++)
    line(690 - 8 * i, 438 + i * 51, 1797 + 8 * i, 438 + i * 51, '#cbdbcd23');
  block(x, 500, 1110, 34, 52);
  block(x, 466, 1090, 21, 55);

  markers.forEach((a, j) => temple(a, 440, j === 1 ? 1.05 : 0.81));
  for (let j = 0; j < 6; j++) block(x, 868 - j * 18, 410 - j * 35, 17, 15);
  // One texture composite across the silhouette avoids a full-image blend per face.
  if (limestone) {
    ctx.save();
    // The path already includes the camera transform used for the detail view.
    const camera = ctx.getTransform();
    ctx.resetTransform();
    ctx.clip(surface);
    ctx.setTransform(camera);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.74;
    ctx.drawImage(limestone, 0, 0, 1920, 1500);
    ctx.restore();
  }
}
const Masonry = memo(function Masonry({ center }: { center?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    // Re-render the selected temple in a small buffer at twice the diagram resolution.
    if (center !== undefined) ctx.setTransform(2, 0, 0, 2, 360 - 2 * center, -470);
    drawPlaza(ctx);
    const stone = new Image();
    let mounted = true;
    stone.src = plazaStone;
    stone
      .decode()
      .then(() => {
        if (mounted) drawPlaza(ctx, stone);
      })
      .catch(() => {
        // The untextured diagram remains usable on a failed image request.
      });
    return () => {
      mounted = false;
    };
  }, [center]);
  return (
    <canvas
      ref={ref}
      width={center === undefined ? 1920 : 720}
      height={center === undefined ? 1080 : 540}
    />
  );
});

export default function GroupE({ position, en }: { position: number; en: boolean }) {
  const labels = en ? ['June', 'Equinoxes', 'December'] : ['Junio', 'Equinoccios', 'Diciembre'];
  const mid = Math.max(0, 1 - Math.abs(position - 1248) / 200);
  const y = 287 - 40 * mid;
  return (
    <div className="plaza">
      <svg viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="plaza-light">
            <stop stopColor="#ffef98" />
            <stop offset=".21" stopColor="#ffc23e" stopOpacity=".74" />
            <stop offset=".55" stopColor="#ff9f36" stopOpacity=".19" />
            <stop offset="1" stopColor="#ff9326" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={'translate(' + position + ' ' + y + ')'}>
          <circle r="232" fill="url(#plaza-light)" />
          <circle r="41" fill="#ffffda" />
        </g>
        {markers.map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy={i === 1 ? 247 : 287}
            r="19"
            stroke="#ffe7a7"
            strokeWidth="2"
            fill="none"
            opacity={Math.min(0.7, Math.max(0, (Math.abs(x - position) - 60) / 45))}
          />
        ))}
      </svg>
      <Masonry />
      <svg viewBox="0 0 1920 1080">
        {markers.map((x, i) => {
          const fade = Math.max(0, 1 - Math.abs(position - x) / (i === 1 ? 116 : 92));
          return (
            <g key={x}>
              <text x={x} y={i === 1 ? 185 : 212} fill={fade > 0.2 ? '#ffdf8d' : '#fff0d2'}>
                {labels[i]}
              </text>
              <path
                d={'M1248 752L' + x + ' 441'}
                stroke="#ffedb698"
                strokeDasharray="7 10"
                strokeWidth="3"
              />
              <circle cx={x} cy="441" r="9" fill="#c9bb9a" />
              <g
                transform={'translate(' + x + ' 440) scale(' + (i === 1 ? 1.05 : 0.81) + ')'}
                opacity={fade}
              >
                <path
                  d="M-101 0L-70 -72H-57V-129H-64L-54 -164H54L64 -129H57V-72H70L101 0Z"
                  fill="#ffbe4229"
                  stroke="#ffe29b"
                  strokeWidth="2"
                />
                <path d="M-54 -164H54M-64 -130H64M-70 -72H70" stroke="#fff0b5" strokeWidth="4" />
              </g>
            </g>
          );
        })}
        <g className="sight">
          <path
            className="beam"
            d={'M1248 752L' + position + ' 441'}
            stroke="#ffdf79"
            strokeWidth="5"
            pathLength="1"
          />
          <circle cx={position} cy="441" r="10" fill="#ffdf8d" />
        </g>
        <circle cx="1248" cy="752" r="21" fill="#101c28" stroke="#ffdf8d" strokeWidth="3" />
        <circle cx="1248" cy="752" r="10" />
        <text x="1248" y="819">
          {en ? 'You are here' : 'Estás aquí'}
        </text>
        <text x="700" y="681">
          N
        </text>
        <text x="1790" y="681">
          S
        </text>
        <path d="M730 672H803M1687 672H1760" stroke="#ffdf8d" strokeWidth="3" />
        <path d="M723 672L742 663V681ZM1765 672L1746 663V681Z" fill="#ffdf8d" />
      </svg>
    </div>
  );
}

export function BuildingDetails({ en, onInspect }: { en: boolean; onInspect: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const names = en
    ? ['Northern building', 'Middle building', 'Southern building']
    : ['Edificio del norte', 'Edificio central', 'Edificio del sur'];
  const seasons = en
    ? ['June', 'March and September', 'December']
    : ['Junio', 'Marzo y septiembre', 'Diciembre'];
  return (
    <div className="building-details">
      {markers.map((x, i) => (
        <button
          key={x}
          className="inspect"
          style={{ left: x / 19.2 + '%' }}
          aria-label={(en ? 'Enlarge: ' : 'Ampliar: ') + names[i]}
          aria-haspopup="dialog"
          onClick={() => {
            onInspect();
            setIndex(i);
            dialog.current?.showModal();
          }}
        />
      ))}
      <dialog ref={dialog} aria-labelledby="building-title" onClose={() => setIndex(null)}>
        {index !== null && (
          <>
            <h2 id="building-title">{names[index]}</h2>
            <div className="closeup">
              <Masonry center={markers[index]} />
            </div>
            <p>
              {en ? 'Sunrise in this model · ' : 'Amanecer en este modelo · '}
              {seasons[index]}
            </p>
          </>
        )}
        <form method="dialog">
          <button>{en ? 'Close' : 'Cerrar'}</button>
        </form>
      </dialog>
    </div>
  );
}
