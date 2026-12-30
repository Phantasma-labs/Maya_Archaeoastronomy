import { MayaNumeral } from '../../core/components/instrument/MayaNumeral';

export function Shell() {
  return (
    <svg className="shell" viewBox="-56 -36 112 72" aria-hidden="true">
      <MayaNumeral value={0} unit={20} />
    </svg>
  );
}

export function Pieces({ value, added }: { value: number; added: number }) {
  const bars = Math.floor(value / 5),
    dots = value % 5;
  const merge = added === 1 && dots === 0;
  return (
    <div className="symbol" aria-hidden="true">
      {!value && <Shell />}
      {dots > 0 && (
        <div className="dots">
          {Array.from({ length: dots }, (_, i) => (
            <div key={i} className={added === 1 && i === dots - 1 ? 'dot land' : 'dot'} />
          ))}
        </div>
      )}
      {Array.from({ length: bars }, (_, i) => (
        <div className={i === 0 && added ? (merge ? 'merge' : 'bar land') : 'bar'} key={bars - i}>
          {merge && i === 0 && (
            <>
              <div className="bar" />
              <div className="dots five">
                {Array.from({ length: 5 }, (_, j) => (
                  <div key={j} className="dot" />
                ))}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
