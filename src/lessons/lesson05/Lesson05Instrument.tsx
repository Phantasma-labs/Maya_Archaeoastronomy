import React, { useMemo, useState } from 'react';
import type { InstrumentLessonConfig } from '../../core/types/lesson.types';
import { InstrumentShell } from '../../core/components/instrument/InstrumentShell';
import { ClaimList } from '../../core/components/instrument/ClaimList';
import {
  KEY_DAYS,
  declination,
  formatDayOfYear,
  sunriseAzimuth,
  zenithPassages
} from '../../core/astro/sun';
import { HorizonPanorama, YearChart, ZenithView, type Marker } from './HorizonViews';

interface Lesson05InstrumentProps {
  config: InstrumentLessonConfig;
}

interface Site {
  name: string;
  /** Approximate latitude, degrees north. */
  lat: number;
}

const SITES: Site[] = [
  { name: 'Copán', lat: 14.84 },
  { name: 'Tikal', lat: 17.22 },
  { name: 'Uaxactún', lat: 17.4 },
  { name: 'Uxmal', lat: 20.36 },
  { name: 'Chichén Itzá', lat: 20.68 }
];

const SUN_WIDTH_HALF = 0.27; // degrees: half the Sun's apparent diameter

const btn =
  'px-2.5 py-1.5 rounded-md border border-maya-gold/25 bg-maya-surfaceHover/70 text-xs font-mono text-maya-text hover:border-maya-gold/60 hover:text-maya-cream transition-colors cursor-pointer';
const btnOn = 'border-maya-gold/80 text-maya-cream bg-maya-gold/15';

const KEY_BUTTONS: { label: string; day: number }[] = [
  { label: 'March equinox', day: KEY_DAYS.marchEquinox },
  { label: 'June solstice', day: KEY_DAYS.juneSolstice },
  { label: 'Sept equinox', day: KEY_DAYS.septemberEquinox },
  { label: 'Dec solstice', day: KEY_DAYS.decemberSolstice }
];

const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  text: string;
}> = ({ label, value, min, max, step, onChange, text }) => (
  <label className="block text-[10px] font-mono text-maya-textDim">
    <span className="flex justify-between">
      <span>{label}</span>
      <span className="text-maya-goldLight">{text}</span>
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#d4af37]"
      aria-valuetext={text}
    />
  </label>
);

export const Lesson05Instrument: React.FC<Lesson05InstrumentProps> = ({ config }) => {
  const topics = config.content.topics;
  const [topicId, setTopicId] = useState<string>(
    () => config.content.defaultTopicId ?? topics[0].id
  );
  const topic = topics.find((t) => t.id === topicId) ?? topics[0];

  const [day, setDay] = useState<number>(KEY_DAYS.marchEquinox + 30);
  const [latitude, setLatitude] = useState<number>(17.4);
  const [horizon, setHorizon] = useState<number>(0);

  const isZenith = topic.id === 'zenith';
  const isEGroup = topic.id === 'egroup';

  const decl = declination(day);
  const az = sunriseAzimuth(latitude, decl, horizon);

  // Markers use the real solstice/equinox declinations at this latitude and horizon.
  const markers: Marker[] = useMemo(() => {
    const north = sunriseAzimuth(latitude, declination(KEY_DAYS.juneSolstice), horizon);
    const mid = sunriseAzimuth(latitude, declination(KEY_DAYS.marchEquinox), horizon);
    const south = sunriseAzimuth(latitude, declination(KEY_DAYS.decemberSolstice), horizon);
    const list: Marker[] = [];
    if (north !== null) list.push({ label: 'June solstice', azimuth: north });
    if (mid !== null) list.push({ label: 'Equinox', azimuth: mid });
    if (south !== null) list.push({ label: 'Dec solstice', azimuth: south });
    return list;
  }, [latitude, horizon]);

  // How many days the Sun spends within half a sun-width of each marker.
  const daysOnMarker = useMemo(
    () =>
      markers.map((m) => {
        let n = 0;
        for (let d = 1; d <= 365; d++) {
          const a = sunriseAzimuth(latitude, declination(d), horizon);
          if (a !== null && Math.abs(a - m.azimuth) <= SUN_WIDTH_HALF) n++;
        }
        return n;
      }),
    [markers, latitude, horizon]
  );

  const nearest = useMemo(() => {
    if (az === null || markers.length === 0) return null;
    let best = markers[0];
    for (const m of markers) {
      if (Math.abs(m.azimuth - az) < Math.abs(best.azimuth - az)) best = m;
    }
    return { marker: best, offset: az - best.azimuth };
  }, [az, markers]);

  const zen = zenithPassages(latitude);

  const selectTopic = (id: string) => {
    setTopicId(id);
    if (id === 'egroup') {
      setLatitude(17.4);
      setHorizon(0);
      setDay(KEY_DAYS.juneSolstice);
    } else if (id === 'zenith') {
      setLatitude(20.68);
      setDay(Math.round(zenithPassages(20.68)[0] ?? 143));
    }
  };

  const northOfEast = az === null ? 0 : 90 - az;
  const dateLabel = formatDayOfYear(day);

  return (
    <InstrumentShell config={config} selectedTopicId={topicId} onSelectTopic={selectTopic}>
      <div className="absolute inset-0 flex">
        <div className="w-[800px] flex-shrink-0 px-5 py-3 flex flex-col gap-2 overflow-hidden">
          {isZenith ? (
            <ZenithView latitude={latitude} day={day} />
          ) : (
            <>
              <HorizonPanorama
                latitude={latitude}
                day={day}
                horizonAltitude={horizon}
                markers={markers}
                asBuildings={isEGroup}
              />
              <YearChart latitude={latitude} day={day} horizonAltitude={horizon} />
            </>
          )}

          {/* Readouts */}
          <div
            className="text-[12px] font-mono text-maya-text leading-snug min-h-[3.2rem]"
            aria-live="polite"
          >
            {isZenith ? (
              zen.length === 0 ? (
                <p>
                  At {latitude.toFixed(1)}°N the Sun is never overhead — the zenith days exist only
                  between the tropics (below 23.4°).
                </p>
              ) : (
                <p>
                  Declination today {decl.toFixed(1)}°. Zenith days at {latitude.toFixed(1)}°N:{' '}
                  <span className="text-maya-goldLight">
                    {zen.map((z) => formatDayOfYear(z)).join(' and ')}
                  </span>
                  {zen.length === 2 && (
                    <>
                      {' '}
                      — {Math.round(zen[1] - zen[0])} days apart, then{' '}
                      {365 - Math.round(zen[1] - zen[0])} days back round.
                    </>
                  )}
                </p>
              )
            ) : az === null ? (
              <p>The Sun does not rise on this date at this latitude.</p>
            ) : (
              <>
                <p>
                  {dateLabel}: the Sun rises at azimuth{' '}
                  <span className="text-maya-goldLight">{az.toFixed(1)}°</span> —{' '}
                  {Math.abs(northOfEast).toFixed(1)}° {northOfEast >= 0 ? 'north' : 'south'} of due
                  east (declination {decl.toFixed(1)}°).
                </p>
                {isEGroup && nearest && (
                  <p className="text-maya-textDim">
                    Nearest marker: {nearest.marker.label},{' '}
                    {Math.abs(nearest.offset) < 0.05
                      ? 'right on it'
                      : `${Math.abs(nearest.offset).toFixed(1)}° ${nearest.offset < 0 ? 'north' : 'south'} of it`}
                    .{' '}
                    {markers
                      .map(
                        (m, i) =>
                          `${m.label}: Sun within half a sun-width on ${daysOnMarker[i]} days`
                      )
                      .join(' · ')}
                    .
                  </p>
                )}
              </>
            )}
          </div>

          {/* Controls */}
          <div className="space-y-2 border-t border-white/5 pt-2">
            <Slider
              label="Date"
              value={day}
              min={1}
              max={365}
              step={1}
              onChange={setDay}
              text={`${dateLabel} · day ${day}`}
            />
            <div className="flex flex-wrap gap-1.5">
              {KEY_BUTTONS.map((k) => (
                <button
                  key={k.label}
                  className={`${btn} ${day === k.day ? btnOn : ''}`}
                  onClick={() => setDay(k.day)}
                >
                  {k.label}
                </button>
              ))}
              {isZenith &&
                zen.map((z, i) => (
                  <button key={z} className={btn} onClick={() => setDay(Math.round(z))}>
                    Zenith day {i + 1}
                  </button>
                ))}
            </div>
            <Slider
              label="Latitude"
              value={latitude}
              min={0}
              max={30}
              step={0.1}
              onChange={setLatitude}
              text={`${latitude.toFixed(1)}°N`}
            />
            <div className="flex flex-wrap gap-1.5">
              {SITES.map((s) => (
                <button
                  key={s.name}
                  className={`${btn} ${Math.abs(latitude - s.lat) < 0.05 ? btnOn : ''}`}
                  onClick={() => setLatitude(s.lat)}
                >
                  {s.name} ≈ {s.lat.toFixed(1)}°
                </button>
              ))}
            </div>
            {!isZenith && (
              <Slider
                label="Horizon height (hills, trees)"
                value={horizon}
                min={0}
                max={5}
                step={0.1}
                onChange={setHorizon}
                text={`${horizon.toFixed(1)}°`}
              />
            )}
          </div>
        </div>

        <aside className="flex-1 min-w-0 border-l border-maya-gold/15 bg-maya-surface/60 overflow-y-auto custom-scrollbar p-4 space-y-3">
          <h2 className="font-serif text-base font-bold text-maya-cream">{topic.title}</h2>
          <p className="text-[13px] text-maya-text leading-relaxed">{topic.summary}</p>
          {topic.claims && <ClaimList claims={topic.claims} />}
          {topic.keyFact && (
            <p className="text-[12px] font-mono text-maya-gold border-t border-white/5 pt-2">
              {topic.keyFact}
            </p>
          )}
          <p className="text-[11px] text-maya-textDim leading-relaxed border-t border-white/5 pt-2">
            {config.content.archaeologicalNotes}
          </p>
        </aside>
      </div>
    </InstrumentShell>
  );
};
