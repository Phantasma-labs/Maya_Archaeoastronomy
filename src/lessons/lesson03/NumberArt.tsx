import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { LONG_COUNT_PLACES, type LongCount } from '../../core/calendar/maya';

// Keep the stones, their shadows and the travelling dot in one coordinate
// system. Scale only this artwork, leaving phone text and controls at native size.
export function NumberArt({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = frame.current,
      content = art.current;
    if (!box || !content) return;
    function fit() {
      if (!box || !content || !content.offsetWidth) return;
      const scale = box.clientWidth / content.offsetWidth;
      box.style.setProperty('--art-scale', String(scale));
      box.style.setProperty('--art-height', content.offsetHeight * scale + 'px');
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="number-figure" ref={frame}>
      <div className="number-art" ref={art}>
        {children}
      </div>
    </div>
  );
}

export function CountReading({
  count,
  selected,
  en,
  children
}: {
  count: LongCount;
  selected: keyof LongCount | null;
  en: boolean;
  children: ReactNode;
}) {
  const place = LONG_COUNT_PLACES.find(({ key }) => key === selected);
  const value = place ? count[place.key] * place.days : 0;
  const unit = en ? (value === 1 ? 'day' : 'days') : value === 1 ? 'día' : 'días';
  return (
    <div className={'lc-reading' + (place ? ' expanded' : '')} aria-live="polite">
      {place ? (
        <>
          {count[place.key]} × {place.days.toLocaleString('en-US')} ={' '}
          {value.toLocaleString('en-US')} {unit}
        </>
      ) : (
        children
      )}
    </div>
  );
}
