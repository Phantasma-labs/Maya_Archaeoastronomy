import { useLayoutEffect, useState, type CSSProperties } from 'react';

// Keep the authored camera and 1920×1080 projection. Crop the live frame
// around the north stair, then use the drawing projection for picking too.
function measure() {
  const w = window.innerWidth,
    h = window.innerHeight;
  if (w >= 960 && h >= 540) return null;
  const portrait = w <= h || w < 550;
  const height = Math.max(h, portrait ? Math.max(667, 410 + w * 0.7) : 320);
  const photo = portrait
    ? Math.min(w * 2.02, (height - 409) * 1.83, 1180)
    : Math.min(w, (height - 104) * 2.28);
  const left = portrait ? w / 2 - photo * 0.604 : w - photo;
  const crop = portrait ? { fullWidth: photo, offset: -left } : undefined;
  const top = portrait ? 108 - photo * 0.053 : 46 - photo * 0.071;
  const width = portrait
    ? Math.min(w * 1.55, (height - 415) * 1.48)
    : Math.min(w * 0.84, (height - 102) * 2.14);
  const x = (portrait ? 0.5 : 0.665) * w - (width * 1260) / 1920;
  const centerY = portrait ? Math.max(310, (height - 120) / 2) : (height - 12) / 2;
  const y = centerY - (width * 540) / 1920;
  const style = {
    height,
    '--photo': photo + 'px',
    '--photo-x': left + 'px',
    '--crop-width': (100 * w) / photo + '%',
    '--crop-left': (-100 * left) / photo + '%',
    '--photo-y': top + 'px',
    '--drawing-w': width + 'px',
    '--drawing-x': x + 'px',
    '--drawing-y': y + 'px',
    '--dx': left - x + 'px',
    '--dy': top - y + 'px',
    '--zoom': photo / width,
    '--copy-y': top + photo * 0.56 + 'px',
    '--detail-y': y + width * 0.515 + 28 + 'px'
  } as CSSProperties;
  const project = (a: number, b: number) => ({
    left: x + (a * width) / 1920,
    top: y + (b * width) / 1920
  });
  return { portrait, style, project, width, x, y, crop };
}

export type MobileFrame = NonNullable<ReturnType<typeof measure>>;

export function useMobileFrame() {
  const [frame, setFrame] = useState(measure);
  useLayoutEffect(() => {
    const resize = () => setFrame(measure());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  return frame;
}
