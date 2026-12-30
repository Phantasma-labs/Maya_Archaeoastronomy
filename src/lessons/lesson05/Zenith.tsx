import { memo } from 'react';
import { plazaStone } from './config';

// One stroke for all 180 engravings keeps the first scene switch lightweight.
const engravings = Array.from({ length: 180 }, (_, i) => {
  const angle = (i * Math.PI) / 90;
  const point = (r: number) =>
    [r * Math.cos(angle), 0.34 * r * Math.sin(angle)].map((v) => v.toFixed(2)).join(' ');
  return 'M' + point(435) + 'L' + point(i % 5 ? 418 : 395);
}).join('');

// Static engraved face. Reuse the same limestone sample on the post and disk.
const Dial = memo(function Dial() {
  return (
    <>
      <defs>
        <linearGradient id="rim">
          <stop stopColor="#152631" />
          <stop offset=".25" stopColor="#425654" />
          <stop offset=".5" stopColor="#1d3035" />
          <stop offset=".75" stopColor="#51635b" />
          <stop offset="1" stopColor="#182737" />
        </linearGradient>
        <linearGradient id="face" x1="15%" x2="70%" y1="15%" y2="95%">
          <stop stopColor="#41545c" />
          <stop offset=".6" stopColor="#93a797" />
          <stop offset="1" stopColor="#536865" />
        </linearGradient>
        <linearGradient id="pillar">
          <stop stopColor="#978962" />
          <stop offset=".25" stopColor="#3f4e50" />
          <stop offset=".5" stopColor="#677c76" />
          <stop offset=".75" stopColor="#bbaa85" />
          <stop offset="1" stopColor="#fff0ad" />
        </linearGradient>
        <linearGradient id="sunbeam" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff29b" stopOpacity=".54" />
          <stop offset="1" stopColor="#ffe586" stopOpacity=".02" />
        </linearGradient>
        <radialGradient id="noon-glow">
          <stop stopColor="#ffeb93" />
          <stop offset=".2" stopColor="#ffc23e" stopOpacity=".7" />
          <stop offset=".5" stopColor="#ff9326" stopOpacity=".22" />
          <stop offset="1" stopColor="#ed8026" stopOpacity="0" />
        </radialGradient>
        <clipPath id="face-cut">
          <ellipse cx="1250" cy="674" rx="453" ry="154" />
        </clipPath>
        <clipPath id="pillar-cut">
          <path d="M1212 440H1288V674a38 13 0 0 1-76 0Z" />
        </clipPath>
        <image
          id="dial-stone"
          href={plazaStone}
          x="600"
          y="0"
          width="1350"
          height="1250"
          preserveAspectRatio="none"
        />
      </defs>
      <path d="M797 674V719a453 154 0 0 0 906 0v-45Z" fill="url(#rim)" />
      <path d="M798 703a452 154 0 0 0 904 0" stroke="#d09b4c" strokeWidth="2" fill="none" />
      <g clipPath="url(#face-cut)" style={{ isolation: 'isolate' }}>
        <rect x="797" y="520" width="906" height="308" fill="url(#face)" />
        <use href="#dial-stone" opacity=".69" style={{ mixBlendMode: 'multiply' }} />
      </g>
      <g stroke="#ffe095" fill="none" transform="translate(1250 674)">
        {[451, 442, 390, 383, 160, 74].map((r) => (
          <ellipse key={r} rx={r} ry={r * 0.34} strokeWidth={r === 451 ? 4 : 1.7} />
        ))}
        <path d={engravings} strokeWidth="2" />
      </g>
      <text className="north" x="733" y="685">
        N
      </text>
      <text className="north" x="1767" y="685">
        S
      </text>
    </>
  );
});

export default function Zenith({ tilt, en }: { tilt: number; en: boolean }) {
  // Compress long shadows and enlarge short ones so the reversal is visible
  // even at Chichén Itzá, where the June Sun is just a few degrees north.
  const overhead = tilt === 0;
  const side = Math.sign(tilt);
  const spread = Math.tanh(tilt / 18);
  const sun = 1250 + 300 * spread;
  const end = 1250 - side * (38 + 344 * Math.tanh(Math.abs(tilt) / 17));
  const centerLabel = en ? 'Zenith' : 'Cenit';
  return (
    <div className="zenith-dial">
      <svg viewBox="0 0 1920 1080">
        <Dial />
        {!overhead && (
          <>
            <path d="M1250 194V440" stroke="#ffdf9bd4" strokeDasharray="6 10" strokeWidth="2" />
            <text className="axis" x={1250 - side * 88} y="218">
              {centerLabel}
            </text>
            <path
              d={`M1250 659 L${end + side * 20} 655 Q${end - side * 12} 674 ${end + side * 20} 693 L1250 689Z`}
              fill="#0e1b25da"
            />
            <g opacity={Math.min(1, Math.abs(tilt) / 2)}>
              <path
                d={`M${1250 - side * 354} 530L${end + side * 15} 661`}
                stroke="#ffdf9bd4"
                strokeDasharray="6 10"
                strokeWidth="2"
              />
              <text className="shadow-name" x={1250 - side * 375} y="504">
                {en ? 'Shadow' : 'Sombra'}
              </text>
            </g>
          </>
        )}
        <path d={`M${sun - 36} 240h72 L1340 675H1160Z`} fill="url(#sunbeam)" stroke="#ebda9d44" />
        {[-1, 0, 1].map((i) => (
          <line
            key={i}
            x1={sun + 40 * i}
            y1="300"
            x2={1250 + 35 * i}
            y2="440"
            stroke="#ffe298aa"
            strokeWidth="2"
          />
        ))}
        <circle cx={sun} cy="232" r="300" fill="url(#noon-glow)" />
        <circle cx={sun} cy="232" r="50" fill="#ffffda" />
        <ellipse cx="1250" cy="674" rx="65" ry="21" fill="#12222aaa" />
        {overhead && (
          <g fill="none" stroke="#ffdf8d" strokeWidth="3">
            <ellipse cx="1250" cy="674" rx="53" ry="18" />
            <ellipse className="zenith-pulse" cx="1250" cy="674" rx="53" ry="18" />
          </g>
        )}
        <g clipPath="url(#pillar-cut)" style={{ isolation: 'isolate' }}>
          <rect x="1212" y="440" width="76" height="250" fill="url(#pillar)" />
          <rect
            x="1212"
            y="440"
            width="76"
            height="250"
            fill="url(#pillar)"
            transform="translate(2500 0) scale(-1 1)"
            opacity={(1 - Math.tanh(tilt / 2)) / 2}
          />
          <use href="#dial-stone" opacity=".69" style={{ mixBlendMode: 'multiply' }} />
        </g>
        {[449, 458, 653, 663].map((y) => (
          <path
            key={y}
            d={'M1212 ' + y + 'a38 12 0 0 0 76 0'}
            stroke="#ffdf8d"
            strokeWidth="2"
            fill="none"
          />
        ))}
        <ellipse cx="1250" cy="440" rx="38" ry="13" fill="#ffedb0" />
        <ellipse
          cx="1250"
          cy="440"
          rx="33"
          ry="10"
          fill="none"
          stroke="#ba9f66"
          strokeWidth="1.5"
        />
        {overhead && (
          <>
            <text x="1410" y="248" className="shadow-name">
              {centerLabel}
            </text>
            <circle cx="1250" cy="440" r="115" opacity=".6" fill="url(#noon-glow)" />
          </>
        )}
      </svg>
    </div>
  );
}
