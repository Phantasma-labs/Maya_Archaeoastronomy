import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { InstrumentLessonConfig } from '../../core/types/lesson.types';
import { InstrumentShell } from '../../core/components/instrument/InstrumentShell';
import { ClaimList } from '../../core/components/instrument/ClaimList';
import { ControlDeck, StartHere } from '../../core/components/instrument/ControlDeck';
import { MissionPanel } from '../../core/components/instrument/Missions';
import { useMissions, type Mission } from '../../core/components/instrument/useMissions';
import { BTN, BTN_ON, FIELD, SELECT } from '../../core/components/instrument/controlStyles';
import {
  CALENDAR_ROUND,
  daysInGregorianMonth,
  dayCountFromGregorian,
  dayCountToJdn,
  formatHaab,
  formatLongCount,
  formatTzolkin,
  GREGORIAN_REFORM_JDN,
  jdnToGregorian,
  jdnToJulian,
  mayaDateFromDayCount,
  type CivilDate
} from '../../core/calendar/maya';
import { CalendarMachine, type MachineEmphasis } from './CalendarMachine';

interface Lesson02InstrumentProps {
  config: InstrumentLessonConfig;
}

const EMPHASIS: Record<string, MachineEmphasis> = {
  tzolkin: 'tzolkin',
  haab: 'haab',
  'calendar-round': 'both'
};

/** Day-step buttons offered per topic (always −1/+1; these are the topic's own jumps). */
const JUMPS: Record<string, number[]> = {
  tzolkin: [20, 260],
  haab: [20, 365],
  'calendar-round': [260, 365, CALENDAR_ROUND]
};

const SPEEDS = [1, 5, 20, 60] as const;

const MIN_DAY = 0; // 0.0.0.0.0
const fmt = (n: number) => n.toLocaleString('en-US');

const todayDayCount = (): number => {
  const now = new Date();
  // Local calendar day, read as integers — never through a UTC parse.
  return dayCountFromGregorian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  });
};

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const civilLabel = (d: CivilDate): string => {
  const y = d.year <= 0 ? `${1 - d.year} BCE` : `${d.year}`;
  const month = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ][d.month - 1];
  return `${d.day} ${month} ${y}`;
};

interface MissionCtx {
  date: ReturnType<typeof mayaDateFromDayCount>;
  presses: number;
  autoTicks: number;
}

type MissionDef = Omit<Mission, 'test'> & { test?: (c: MissionCtx) => boolean };

const MISSIONS: Record<string, MissionDef[]> = {
  tzolkin: [
    {
      id: 'turn',
      title: 'Turn the cogs',
      hint: 'Press +1 three times and watch both cogs click forward.',
      reward: 'Each press moves both cogs one tooth: the number and the name advance together.',
      test: (c) => c.presses >= 3
    },
    {
      id: 'ajaw',
      title: 'Land on an Ajaw day',
      hint: 'Keep pressing +1 until the name reads Ajaw, the last of the twenty names.',
      reward: 'Ajaw is the twentieth name. Next comes Imix again, with the number one higher.',
      test: (c) => c.date.tzolkin.nameIndex === 19
    },
    {
      id: 'plus260',
      title: 'Press +260',
      hint: 'Jump 260 days and compare the day name before and after.',
      reward: 'Same number, same name: the Tzolk’in has made exactly one full round.'
    }
  ],
  haab: [
    {
      id: 'seating',
      title: 'Catch a seating day',
      hint: 'Press +1 until a month starts. It reads “Seating of …”.',
      reward: 'Day 0 is the month’s seating. After it the day cog counts 1, 2, 3 …',
      test: (c) => c.date.haab.day === 0
    },
    {
      id: 'wayeb',
      title: 'Reach the Wayeb’',
      hint: 'Use +20 to reach Kumk’u, the last full month. Then press +1 until Wayeb’ begins.',
      reward: 'Eighteen months of 20 days leave five days over: the Wayeb’.',
      test: (c) => c.date.haab.monthIndex === 18
    },
    {
      id: 'year365',
      title: 'Press +365',
      hint: 'Jump a whole Haab’ year, then look at the Tzolk’in name.',
      reward:
        'The Haab’ date is back, but the Tzolk’in name has moved on: 365 is not a multiple of 260.'
    }
  ],
  'calendar-round': [
    {
      id: 'birthday',
      title: 'Look up your birthday',
      hint: 'Type your birth date into Year, Month and Day, then press Go.',
      reward:
        'Every day has a pair of names. The calendar machine now shows the pair for your chosen date.'
    },
    {
      id: 'round',
      title: 'Press +18,980',
      hint: 'Make the big jump and compare both day names.',
      reward: 'Both names are back where they started: 18,980 days, or 52 Haab’ years.'
    },
    {
      id: 'play',
      title: 'Let the machine run',
      hint: 'Press Play and let both cogs turn for 30 days.',
      reward: 'Two cogs, one rhythm. It takes ages before the pair of names repeats.',
      test: (c) => c.autoTicks >= 30
    }
  ]
};

export const Lesson02Instrument: React.FC<Lesson02InstrumentProps> = ({ config }) => {
  const topics = config.content.topics;
  const [topicId, setTopicId] = useState<string>(
    () => config.content.defaultTopicId ?? topics[0].id
  );
  const [dayCount, setDayCount] = useState<number>(() => Math.max(MIN_DAY, todayDayCount()));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(5);
  const [draft, setDraft] = useState<{ y: string; m: string; d: string } | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  // A long lookup/jump should land on the new date rather than spin the
  // cogs hundreds of revolutions in a fraction of a second.
  const [animateTurn, setAnimateTurn] = useState(true);
  // The previous day is only a comparison reference, never a calendar writer.
  const [comparisonDay, setComparisonDay] = useState<number | null>(null);
  // Playful layer: has the learner touched anything yet, and how far have they got.
  const [touched, setTouched] = useState(false);
  const [presses, setPresses] = useState(0);
  const [autoTicks, setAutoTicks] = useState(0);

  const topic = topics.find((t) => t.id === topicId) ?? topics[0];
  const reduced = useMemo(prefersReducedMotion, []);
  const date = useMemo(() => mayaDateFromDayCount(dayCount), [dayCount]);
  const civil = useMemo(() => jdnToGregorian(dayCountToJdn(dayCount)), [dayCount]);
  const preReform = date.jdn < GREGORIAN_REFORM_JDN;
  const julian = useMemo(() => (preReform ? jdnToJulian(date.jdn) : null), [preReform, date.jdn]);
  const returnCivil = useMemo(
    () => jdnToGregorian(dayCountToJdn(dayCount + CALENDAR_ROUND)),
    [dayCount]
  );

  const step = useCallback((delta: number) => {
    setDayCount((n) => Math.max(MIN_DAY, n + delta));
  }, []);

  const missions: Mission[] = useMemo(
    () =>
      MISSIONS[topic.id]?.map((m): Mission => {
        const check = m.test;
        return { ...m, test: check ? () => check({ date, presses, autoTicks }) : undefined };
      }) ?? [],
    [topic.id, date, presses, autoTicks]
  );
  const { done, award } = useMissions(missions, touched);

  const clearDraft = () => {
    setDraft(null);
    setDateError(null);
  };

  /** Every press on the transport buttons goes through here. */
  const press = (delta: number) => {
    setPlaying(false);
    clearDraft();
    setTouched(true);
    setAnimateTurn(Math.abs(delta) <= 20);
    setComparisonDay([260, 365, CALENDAR_ROUND].includes(delta) ? dayCount : null);
    step(delta);
    // Only +1 presses count toward the forward-cog mission.
    if (delta === 1) setPresses((n) => n + 1);
    if (delta === 260 && topic.id === 'tzolkin') award('plus260');
    if (delta === 365 && topic.id === 'haab') award('year365');
    if (delta === CALENDAR_ROUND) award('round');
  };

  // Autoplay: one day per tick. The tick rate is the only timer; angles are
  // derived from `dayCount`, so pausing or jumping can never desync the cogs.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      step(1);
      setAutoTicks((n) => n + 1);
    }, 1000 / speed);
    return () => window.clearInterval(id);
  }, [playing, speed, step]);

  const turnMs = reduced || !animateTurn ? 0 : playing ? Math.min(600, (1000 / speed) * 0.9) : 600;

  const commitDraft = () => {
    const year = Number(shown.y);
    const month = Number(shown.m);
    const day = Number(shown.d);
    const valid =
      /^-?\d+$/.test(shown.y.trim()) &&
      /^\d+$/.test(shown.m.trim()) &&
      /^\d+$/.test(shown.d.trim()) &&
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      Number.isInteger(day) &&
      year >= -3113 &&
      year <= 9999 &&
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= daysInGregorianMonth(year, month);
    if (!valid) {
      setDateError(
        'Enter a real date (year −3113 to 9999, month 1–12, day in range). Year 0 means 1 BCE.'
      );
      return;
    }
    const n = dayCountFromGregorian({ year, month, day });
    if (n < MIN_DAY) {
      setDateError(
        'Before 0.0.0.0.0 (11 Aug 3114 BCE) the Long Count has no date — try a later one.'
      );
      return;
    }
    setPlaying(false);
    clearDraft();
    setAnimateTurn(false);
    setComparisonDay(null);
    setDayCount(n);
    setTouched(true);
    if (topic.id === 'calendar-round') award('birthday');
  };

  const shown = draft ?? { y: String(civil.year), m: String(civil.month), d: String(civil.day) };
  const editField = (key: 'y' | 'm' | 'd', value: string) => {
    setPlaying(false);
    setDraft({ ...shown, [key]: value });
    setDateError(null);
  };
  const comparison = comparisonDay === null ? null : mayaDateFromDayCount(comparisonDay);

  return (
    <InstrumentShell
      config={config}
      selectedTopicId={topicId}
      onSelectTopic={(id) => {
        setTopicId(id);
        setTouched(false);
        setPresses(0);
        setAutoTicks(0);
        setPlaying(false);
        setComparisonDay(null);
      }}
    >
      <div className="absolute inset-0 flex">
        {/* The machine */}
        <div className="relative w-[800px] flex-shrink-0 px-5 py-3">
          <div className="absolute top-4 left-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-maya-gold">
              The calendar machine
            </p>
            <p className="mt-1 text-[12px] text-maya-text">
              Read the current slots under the gold pointers.
            </p>
          </div>
          <CalendarMachine
            dayCount={dayCount}
            emphasis={EMPHASIS[topic.id] ?? 'both'}
            turnMs={turnMs}
          />
          <p className="absolute bottom-2 inset-x-5 text-center text-[11px] text-maya-textDim">
            Illustrative cogs for learning the counts, not a historical Maya mechanism.
          </p>
        </div>

        {/* Readout, controls, missions, copy */}
        <aside className="flex-1 min-w-0 border-l border-maya-gold/15 bg-maya-surface/60 flex flex-col">
          <div className="p-4 space-y-3 border-b border-white/5">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] text-maya-gold">Long Count</p>
                <p className="font-mono text-xl text-maya-cream">
                  {date.longCount ? formatLongCount(date.longCount) : '—'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-maya-gold">
                  {preReform ? 'Gregorian (proleptic)' : 'Gregorian'}
                </p>
                <p className="font-mono text-sm text-maya-cream">{civilLabel(civil)}</p>
                {julian && (
                  <p className="font-mono text-[10px] text-maya-textDim">
                    Julian {civilLabel(julian)}
                  </p>
                )}
              </div>
            </div>
            <p
              aria-live={playing ? 'off' : 'polite'}
              aria-atomic="true"
              className="text-[12px] font-mono text-maya-text"
            >
              {formatTzolkin(date.tzolkin)} · {formatHaab(date.haab)} · Round day{' '}
              {fmt(date.roundPosition + 1)} / {fmt(CALENDAR_ROUND)}
            </p>

            <ControlDeck title="Try it">
              <div className="flex flex-wrap items-center gap-1.5 pt-3">
                <button
                  className={BTN}
                  onClick={() => press(-1)}
                  aria-label="Back one day"
                  disabled={dayCount === MIN_DAY}
                >
                  −1
                </button>
                <StartHere active={!touched} label="Press +1">
                  <button className={BTN} onClick={() => press(1)} aria-label="Forward one day">
                    +1
                  </button>
                </StartHere>
                {(JUMPS[topic.id] ?? []).map((n) => (
                  <button
                    key={n}
                    className={BTN}
                    onClick={() => press(n)}
                    aria-label={`Forward ${fmt(n)} days`}
                  >
                    +{fmt(n)}
                  </button>
                ))}
                <button
                  className={`${BTN} flex items-center gap-1 ${playing ? BTN_ON : ''}`}
                  onClick={() => {
                    clearDraft();
                    setTouched(true);
                    setComparisonDay(null);
                    setAnimateTurn(true);
                    setPlaying((p) => !p);
                  }}
                  aria-pressed={playing}
                >
                  {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {playing ? 'Pause' : 'Play'}
                </button>
                <label className="flex items-center gap-1 text-[10px] font-mono text-maya-textDim">
                  <span className="sr-only">Speed in days per second</span>
                  <select
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value) as (typeof SPEEDS)[number])}
                    className={SELECT}
                  >
                    {SPEEDS.map((s) => (
                      <option key={s} value={s}>
                        {s} day{s > 1 ? 's' : ''}/s
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <form
                className="space-y-1.5 border-t border-maya-gold/15 pt-2.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  commitDraft();
                }}
              >
                <p className="text-[11px] text-maya-textDim">
                  Type a date, then press Go. Year 0 means 1 BCE.
                </p>
                <div className="flex items-end gap-1.5">
                  <label className="flex-[1.4] text-[10px] font-mono text-maya-textDim">
                    Year
                    <input
                      className={FIELD}
                      inputMode="text"
                      value={shown.y}
                      onFocus={() => setPlaying(false)}
                      onChange={(e) => editField('y', e.target.value)}
                      aria-invalid={!!dateError}
                    />
                  </label>
                  <label className="flex-1 text-[10px] font-mono text-maya-textDim">
                    Month
                    <input
                      className={FIELD}
                      inputMode="numeric"
                      value={shown.m}
                      onFocus={() => setPlaying(false)}
                      onChange={(e) => editField('m', e.target.value)}
                      aria-invalid={!!dateError}
                    />
                  </label>
                  <label className="flex-1 text-[10px] font-mono text-maya-textDim">
                    Day
                    <input
                      className={FIELD}
                      inputMode="numeric"
                      value={shown.d}
                      onFocus={() => setPlaying(false)}
                      onChange={(e) => editField('d', e.target.value)}
                      aria-invalid={!!dateError}
                    />
                  </label>
                  <button type="submit" className={BTN}>
                    Go
                  </button>
                  <button
                    type="button"
                    className={`${BTN} flex items-center gap-1`}
                    onClick={() => {
                      clearDraft();
                      setPlaying(false);
                      setAnimateTurn(false);
                      setComparisonDay(null);
                      setDayCount(Math.max(MIN_DAY, todayDayCount()));
                    }}
                    title="Jump to today"
                  >
                    <RotateCcw className="w-3 h-3" /> Today
                  </button>
                </div>
                {dateError && (
                  <p role="alert" className="text-[11px] text-amber-400">
                    {dateError}
                  </p>
                )}
              </form>
            </ControlDeck>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 space-y-3">
            {comparison && (
              <div
                role="status"
                className="rounded-lg border border-maya-gold/25 bg-maya-gold/10 p-3 space-y-1"
              >
                <p className="text-[11px] font-mono uppercase text-maya-gold">
                  Compare the jump · +{fmt(dayCount - comparison.dayCount)} days
                </p>
                <p className="text-[12px] text-maya-text leading-relaxed">
                  Before: {formatTzolkin(comparison.tzolkin)} · {formatHaab(comparison.haab)}
                </p>
                <p className="text-[12px] text-maya-cream leading-relaxed">
                  After: {formatTzolkin(date.tzolkin)} · {formatHaab(date.haab)}
                </p>
                <p className="text-[12px] text-maya-goldLight leading-relaxed">
                  {dayCount - comparison.dayCount === CALENDAR_ROUND
                    ? 'Both names repeat, but the Long Count has advanced.'
                    : dayCount - comparison.dayCount === 260
                      ? 'Only the Tzolk’in name repeats.'
                      : 'Only the Haab’ name repeats.'}
                </p>
              </div>
            )}
            {missions.length > 0 && <MissionPanel missions={missions} done={done} />}
            <h2 className="font-serif text-base font-bold text-maya-cream">{topic.title}</h2>
            <p className="text-[13px] text-maya-text leading-relaxed">{topic.summary}</p>
            {topic.id === 'calendar-round' && (
              <p className="text-[12px] text-maya-goldLight bg-maya-gold/10 border border-maya-gold/25 rounded-lg px-3 py-2 leading-relaxed">
                {formatTzolkin(date.tzolkin)} {formatHaab(date.haab)} comes round again on{' '}
                <strong>{civilLabel(returnCivil)}</strong> — 18,980 days later.
              </p>
            )}
            {topic.claims && <ClaimList claims={topic.claims} />}
            {topic.keyFact && (
              <p className="text-[12px] font-mono text-maya-gold border-t border-white/5 pt-2">
                {topic.keyFact}
              </p>
            )}
            <p className="text-[11px] text-maya-textDim leading-relaxed border-t border-white/5 pt-2">
              {config.content.archaeologicalNotes}
            </p>
          </div>
        </aside>
      </div>
    </InstrumentShell>
  );
};
