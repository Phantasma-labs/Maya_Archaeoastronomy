/**
 * SVG path of a spur-gear outline centred on (0, 0): `teeth` trapezoidal teeth
 * between `rootRadius` and `tipRadius`. Tooth 0 is centred at 12 o'clock and
 * the teeth run clockwise, so a gear rotated by −k·(360/teeth)° presents tooth
 * k at the top — the "reading point" convention used by the calendar lessons.
 */
export function gearPath(teeth: number, rootRadius: number, tipRadius: number): string {
  const pitch = (Math.PI * 2) / teeth;
  // Fractions of one pitch: tooth flank rises over 0.14, tip covers 0.22.
  const tipHalf = pitch * 0.11;
  const rootHalf = pitch * 0.25;
  const pt = (angle: number, r: number): string => {
    // angle measured clockwise from 12 o'clock
    const x = Math.sin(angle) * r;
    const y = -Math.cos(angle) * r;
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const c = i * pitch;
    const start = `${pt(c - rootHalf, rootRadius)}`;
    d += i === 0 ? `M ${start} ` : `L ${start} `;
    d += `L ${pt(c - tipHalf, tipRadius)} L ${pt(c + tipHalf, tipRadius)} L ${pt(c + rootHalf, rootRadius)} `;
    // root arc to the next tooth
    const next = (i + 1) * pitch - rootHalf;
    d += `A ${rootRadius} ${rootRadius} 0 0 1 ${pt(next, rootRadius)} `;
  }
  return `${d}Z`;
}

/** Position on a circle, angle in degrees clockwise from 12 o'clock. */
export function polar(radius: number, degrees: number): { x: number; y: number } {
  const a = (degrees * Math.PI) / 180;
  return { x: Math.sin(a) * radius, y: -Math.cos(a) * radius };
}
