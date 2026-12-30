import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { sites as SITES } from './config';
import type { InstrumentLessonConfig } from '../../core/types/lesson.types';
import { InstrumentShell } from '../../core/components/instrument/InstrumentShell';
import { ClaimList } from '../../core/components/instrument/ClaimList';
import { ControlDeck, StartHere } from '../../core/components/instrument/ControlDeck';
import { MissionPanel } from '../../core/components/instrument/Missions';
import { useMissions, type Mission } from '../../core/components/instrument/useMissions';
import { BTN, BTN_ON } from '../../core/components/instrument/controlStyles';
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

const SUN_WIDTH_HALF = 0.27; // degrees: half the Sun's apparent diameter

const KEY_BUTTONS: { label: string; day: number }[] = [
  { label: 'March equinox', day: KEY_DAYS.marchEquinox },
  { label: 'June solstice', day: KEY_DAYS.juneSolstice },
  { label: 'Sept equinox', day: KEY_DAYS.septemberEquinox },
  { label: 'Dec solstice', day: KEY_DAYS.decemberSolstice }
];

interface MissionCtx {
  day: number;
  latitude: number;
  horizon: number;
  nearest: { label: string; offset: number } | null;
  zen: number[];
}

type MissionDef = Omit<Mission, 'test'> & { test: (c: MissionCtx) => boolean };

const MISSIONS: Record<string, MissionDef[]> = {
  sunrise: [
    {
      id: 'sun-solstice',
      title: 'Catch the June solstice sunrise',
      hint: 'Press June solstice and watch the Sun slide to its northern-most rising point.',
      reward:
        'At the solstice the Sun rises as far north of east as it ever does, then turns back.',
      test: (c) => c.day === KEY_DAYS.juneSolstice
    },
    {
      id: 'sun-chichen',
      title: 'Travel to Chichén Itzá',
      hint: 'Press Chichén Itzá and compare the sunrise point with Uaxactún’s.',
      reward: 'Change latitude and every sunrise point on the horizon shifts with it.',
      test: (c) => Math.abs(c.latitude - 20.68) < 0.05
    },
    {
      id: 'sun-hill',
      title: 'Raise the horizon',
      hint: 'Drag Horizon height up to 2° or more, as if a hill or trees stood there.',
      reward:
        'A raised horizon means the Sun clears it later, so the rising point changes a little.',
      test: (c) => c.horizon >= 2
    }
  ],
  egroup: [
    {
      id: 'eg-equinox',
      title: 'Put the Sun on the middle marker',
      hint: 'At Uaxactún with a flat horizon, press March equinox to reach the centre marker.',
      reward: 'The equinox sunrise falls close to due east, the line to the middle marker.',
      test: (c) => c.nearest?.label === 'Equinox' && Math.abs(c.nearest.offset) < 0.3
    },
    {
      id: 'eg-dec',
      title: 'Swing to the southern marker',
      hint: 'At Uaxactún with a flat horizon, press Dec solstice to reach the other end.',
      reward: 'Six months from the June marker, the Sun reaches the opposite end of the horizon.',
      test: (c) => c.nearest?.label === 'Dec solstice' && Math.abs(c.nearest.offset) < 0.3
    },
    {
      id: 'eg-between',
      title: 'Find a day on no marker',
      hint: 'Explore the Date slider to find a day when the Sun is between the markers.',
      reward: 'Most days the Sun rises between the markers. Only a few dates line up with one.',
      test: (c) => c.nearest !== null && Math.abs(c.nearest.offset) > 1
    }
  ],
  zenith: [
    {
      id: 'zen-second',
      title: 'Find the second zenith day',
      hint: 'Press Zenith day 2: the Sun is overhead again on the way back south.',
      reward:
        'Between the tropics the Sun passes overhead twice a year, on the way north and the way back.',
      test: (c) => c.zen.length === 2 && Math.abs(c.day - Math.round(c.zen[1])) <= 1
    },
    {
      id: 'zen-tropic',
      title: 'Leave the tropics',
      hint: 'Slide Latitude above 23.5°N.',
      reward: 'North of the Tropic of Cancer the Sun is never directly overhead.',
      test: (c) => c.zen.length === 0
    },
    {
      id: 'zen-260',
      title: 'Find the 260-day gap',
      hint: 'Press Copán (about 14.8°N) and read the days “back round”.',
      reward:
        'There the Sun is overhead twice a year, about 260 days apart the long way round. Some researchers propose a link to the 260-day count; that is debated.',
      test: (c) => c.zen.length === 2 && Math.abs(365 - Math.round(c.zen[1] - c.zen[0]) - 260) <= 2
    }
  ]
};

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
      className="w-full accent-[#d4af37] cursor-pointer"
      aria-valuetext={text}
    />
  </label>
);

export const Lesson05Instrument: React.FC<Lesson05InstrumentProps> = ({ config }) => {
  const topics = config.content.topics;
  const [params] = useSearchParams();
  const [topicId, setTopicId] = useState<string>(
    () =>
      topics.find((t) => t.id === params.get('topic'))?.id ??
      config.content.defaultTopicId ??
      topics[0].id
  );
  const topic = topics.find((t) => t.id === topicId) ?? topics[0];

  const [day, setDay] = useState<number>(() =>
    topicId === 'zenith'
      ? Math.round(zenithPassages(20.68)[0] ?? 143)
      : topicId === 'egroup'
        ? KEY_DAYS.juneSolstice
        : KEY_DAYS.marchEquinox + 30
  );
  const [latitude, setLatitude] = useState<number>(topicId === 'zenith' ? 20.68 : 17.4);
  const [horizon, setHorizon] = useState<number>(0);
  const [touched, setTouched] = useState(false);
  const chooseDay = (d: number) => {
    setTouched(true);
    setDay(d);
  };
  const chooseLatitude = (l: number) => {
    setTouched(true);
    setLatitude(l);
  };
  const chooseHorizon = (h: number) => {
    setTouched(true);
    setHorizon(h);
  };

  const isZenith = topic.id === 'zenith';
  const isEGroup = topic.id === 'egroup';

  const decl = declination(day);
  const az = sunriseAzimuth(latitude, decl, horizon);

  // The E-Group markers are an idealized fixed alignment at Uaxactún, not measured
  // building bearings. Leave them fixed while a learner changes latitude/horizon;
  // otherwise the hypothetical temples would move to meet every new sunrise.
  const markerLat = isEGroup ? 17.4 : latitude;
  const markerHorizon = isEGroup ? 0 : horizon;
  const markers: Marker[] = useMemo(() => {
    const north = sunriseAzimuth(markerLat, declination(KEY_DAYS.juneSolstice), markerHorizon);
    const mid = sunriseAzimuth(markerLat, declination(KEY_DAYS.marchEquinox), markerHorizon);
    const south = sunriseAzimuth(markerLat, declination(KEY_DAYS.decemberSolstice), markerHorizon);
    const list: Marker[] = [];
    if (north !== null) list.push({ label: 'June solstice', azimuth: north });
    if (mid !== null) list.push({ label: 'Equinox', azimuth: mid });
    if (south !== null) list.push({ label: 'Dec solstice', azimuth: south });
    return list;
  }, [markerLat, markerHorizon]);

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
    setTouched(false);
    if (id === 'egroup') {
      setLatitude(17.4);
      setHorizon(0);
      setDay(KEY_DAYS.juneSolstice);
    } else if (id === 'zenith') {
      setLatitude(20.68);
      setDay(Math.round(zenithPassages(20.68)[0] ?? 143));
    }
  };

  const missions: Mission[] = (MISSIONS[topic.id] ?? []).map(
    (m): Mission => ({
      ...m,
      test: () =>
        m.test({
          day,
          latitude,
          horizon,
          nearest: nearest ? { label: nearest.marker.label, offset: nearest.offset } : null,
          zen
        })
    })
  );
  const { done } = useMissions(missions, touched);

  const startKey = topic.id === 'egroup' ? 'March equinox' : 'June solstice';
  const northOfEast = az === null ? 0 : 90 - az;
  const dateLabel = formatDayOfYear(day);

  return (
    <InstrumentShell config={config} selectedTopicId={topicId} onSelectTopic={selectTopic}>
      <div className="absolute inset-0 flex">
        <div className="w-[800px] flex-shrink-0 px-5 py-3 space-y-2 overflow-y-auto custom-scrollbar">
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
                {isEGroup && (
                  <p className="mt-1 text-[11px] text-maya-textDim">
                    Schematic: fixed ideal bearings at Uaxactún on a flat horizon, not surveyed
                    temple positions.
                  </p>
                )}
              </>
            )}
          </div>

          {/* Controls */}
          <ControlDeck title="Try it">
            <Slider
              label="Date"
              value={day}
              min={1}
              max={365}
              step={1}
              onChange={chooseDay}
              text={`${dateLabel} · day ${day}`}
            />
            <div className="flex flex-wrap gap-1.5">
              {KEY_BUTTONS.map((k) => (
                <StartHere key={k.label} label="" active={!touched && k.label === startKey}>
                  <button
                    className={`${BTN} ${day === k.day ? BTN_ON : ''}`}
                    onClick={() => chooseDay(k.day)}
                    aria-pressed={day === k.day}
                  >
                    {k.label}
                  </button>
                </StartHere>
              ))}
              {isZenith &&
                zen.map((z, i) => (
                  <StartHere key={z} label="" active={!touched && i === 1}>
                    <button
                      className={`${BTN} ${day === Math.round(z) ? BTN_ON : ''}`}
                      aria-pressed={day === Math.round(z)}
                      onClick={() => chooseDay(Math.round(z))}
                    >
                      Zenith day {i + 1}
                    </button>
                  </StartHere>
                ))}
            </div>
            <Slider
              label="Latitude"
              value={latitude}
              min={0}
              max={30}
              step={0.1}
              onChange={chooseLatitude}
              text={`${latitude.toFixed(1)}°N`}
            />
            <div className="flex flex-wrap gap-1.5">
              {SITES.map((s) => (
                <button
                  key={s.name}
                  className={`${BTN} ${Math.abs(latitude - s.lat) < 0.05 ? BTN_ON : ''}`}
                  onClick={() => chooseLatitude(s.lat)}
                  aria-pressed={Math.abs(latitude - s.lat) < 0.05}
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
                onChange={chooseHorizon}
                text={`${horizon.toFixed(1)}°`}
              />
            )}
          </ControlDeck>
        </div>

        <aside className="flex-1 min-w-0 border-l border-maya-gold/15 bg-maya-surface/60 overflow-y-auto custom-scrollbar p-4 space-y-3">
          {missions.length > 0 && <MissionPanel missions={missions} done={done} />}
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
