import type { MutableRefObject } from 'react';
import { Box, Pointer, RotateCcw } from 'lucide-react';
import { anchors, type Exploration, type Picker } from './architecture';
import type { MobileFrame } from './mobileFrame';
import type { chapterText } from './architectureCopy';
import './architecture.css';

interface Props {
  mobile: MobileFrame | null;
  moving?: boolean;
  stop: number;
  state: Exploration;
  text: ReturnType<typeof chapterText>;
  picker: MutableRefObject<Picker | null>;
  choose: (id: number) => void;
  change: (index: number) => void;
  reset: () => void;
  label: string;
}
export default function ArchitecturePanel({
  mobile,
  moving,
  stop,
  state,
  text: t,
  picker,
  choose,
  change,
  reset,
  label
}: Props) {
  const slider = !!mobile && stop === 1;
  const pins = slider ? [] : anchors(stop);
  if (mobile && stop === 0) {
    const labels = mobile.portrait
      ? [
          [1260, 150],
          [910, 395],
          [1640, 374],
          [1040, 974]
        ]
      : [
          [1570, 263],
          [735, 435],
          [1780, 446],
          [868, 888]
        ];
    pins.forEach((pin, i) => {
      [pin.left, pin.top] = labels[i];
    });
  }
  const selected = stop === 0 ? t.labels[state.part] : undefined;
  return (
    <div className="arch-board" data-stop={stop}>
      <div
        className="annotations"
        ref={(node) => {
          if (node) node.inert = !!moving;
        }}
      >
        {stop !== 3 && (
          <div
            className="arch-hit"
            style={
              mobile
                ? {
                    ...mobile.project(610, 82),
                    width: (mobile.width * 1300) / 1920,
                    height: (mobile.width * 860) / 1920
                  }
                : undefined
            }
            aria-hidden="true"
            onClick={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              const id = picker.current?.(
                stop,
                (2 * (e.clientX - b.left)) / b.width - 1,
                1 - (2 * (e.clientY - b.top)) / b.height
              );
              if (id !== undefined) choose(id);
            }}
          />
        )}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={
            mobile
              ? {
                  left: mobile.x,
                  top: mobile.y,
                  width: mobile.width,
                  height: (mobile.width * 1080) / 1920
                }
              : undefined
          }
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          {stop < 2 &&
            pins.map(({ x, y, left, top }, i) => (
              <g key={i}>
                <line
                  x1={x}
                  y1={y}
                  x2={left}
                  y2={top}
                  strokeWidth={mobile ? 4 : 2}
                  className="stroke-maya-goldLight"
                />
                <circle
                  cx={x}
                  cy={y}
                  r={mobile ? 10 : stop === 0 ? 7 : 6}
                  strokeWidth="2"
                  className="fill-maya-goldLight stroke-maya-surface"
                />
              </g>
            ))}
        </svg>
        <section className="panel" aria-live="polite" aria-atomic="true">
          <div className="k">
            <Box size={31} />
            {label.toUpperCase()}
          </div>
          <h1>{t.title}</h1>
          {!mobile && <div className="desc">{t.description}</div>}
          {t.equation && (
            <div className="eq">
              {t.equation}
              {stop === 3 && (
                <>
                  {mobile ? '  →  ' : <br />}
                  364 + 1 = <b>365</b>
                </>
              )}
            </div>
          )}
          <div className="cta">
            {!mobile && stop !== 3 && !t.complete && <Pointer size={46} className="shrink-0" />}
            {slider && !t.complete ? t.slide : t.prompt}
          </div>
          {mobile && (
            <div className="detail">
              {selected && <strong>{selected}</strong>}
              {t.description}
            </div>
          )}
          {t.complete && (
            <button className="again" onClick={reset}>
              <RotateCcw size={28} />
              {t.again}
            </button>
          )}
        </section>
        {slider && (
          <div className="terrace-slider">
            <div className="terrace-scale" aria-hidden="true">
              {[9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                <span key={n} data-current={n === state.count} data-lit={n <= state.count}>
                  {n}
                </span>
              ))}
            </div>
            <input
              type="range"
              min={1}
              max={9}
              step={1}
              value={state.count}
              aria-label={t.level}
              aria-orientation="vertical"
              aria-valuetext={t.level + ' ' + t.equation}
              onChange={(e) => choose(e.currentTarget.valueAsNumber - 1)}
            />
          </div>
        )}
        {pins.map(({ left, top }, i) => {
          const active =
            stop === 0 ? state.part === i : stop === 1 ? i < state.count : state.stairs[i];
          const style = mobile ? mobile.project(left, top) : { left, top };
          const cls =
            'pin' +
            (stop ? ' num' : '') +
            (stop >= 2 ? ' big' : '') +
            (active || stop === 3 ? ' lit' : '');
          if (stop === 3)
            return (
              <span className={cls} style={style} key={i}>
                91
              </span>
            );
          return (
            <button
              key={stop + '-' + i}
              className={cls}
              style={style}
              aria-label={
                stop === 0
                  ? t.labels[i]
                  : (stop === 1 ? t.level : t.step) +
                    ' ' +
                    (i + 1) +
                    (stop === 2 && active ? ', 91' : '')
              }
              aria-pressed={active}
              onClick={() => choose(i)}
            >
              {stop === 0 ? t.labels[i] : stop === 1 ? i + 1 : active ? '91' : '+'}
            </button>
          );
        })}
        {stop === 3 && (
          <span
            className="pin lit"
            style={mobile ? mobile.project(1260, 512) : { left: 1260, top: 512 }}
          >
            {t.platform}
          </span>
        )}
      </div>
      <nav className="bar" aria-label={label}>
        {t.tabs.map((name, i) => (
          <button
            key={i}
            data-chapter={i}
            aria-current={stop === i ? 'step' : undefined}
            className={stop === i ? 'tab active' : 'tab'}
            onClick={() => change(i)}
          >
            <b>0{i + 1}</b>
            {name}
          </button>
        ))}
      </nav>
    </div>
  );
}
