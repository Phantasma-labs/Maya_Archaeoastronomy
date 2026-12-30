import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { InstrumentLessonConfig } from '../../core/types/lesson.types';
import { InstrumentShell } from '../../core/components/instrument/InstrumentShell';
import { ClaimList } from '../../core/components/instrument/ClaimList';
import { ControlDeck, StartHere } from '../../core/components/instrument/ControlDeck';
import { MissionPanel } from '../../core/components/instrument/Missions';
import { useMissions, type Mission } from '../../core/components/instrument/useMissions';
import { BTN, FIELD } from '../../core/components/instrument/controlStyles';
import {
  GREGORIAN_REFORM_JDN,
  LONG_COUNT_PLACES,
  dayCountToJdn,
  dayCountFromGregorian,
  formatHaab,
  formatLongCount,
  formatTzolkin,
  jdnToGregorian,
  jdnToJulian,
  longCount,
  mayaDateFromDayCount,
  type CivilDate,
  type LongCount
} from '../../core/calendar/maya';
import { PlaceStack, type PlaceRowSpec } from './PlaceStack';
import { MONUMENT_DATES, parseLongCount } from './monuments';

interface Lesson03InstrumentProps {
  config: InstrumentLessonConfig;
}

/** Largest day count whose five Long Count digits all fit a 0–19 numeral. */
const MAX_DAY = 20 * 144000 - 1;
/** Three-place numeral stack: 400s, 20s, 1s. */
const NUMERAL_PLACES = [
  { key: 'n400', label: 'Four hundreds', value: 400 },
  { key: 'n20', label: 'Twenties', value: 20 },
  { key: 'n1', label: 'Ones', value: 1 }
] as const;
const MAX_NUMERAL = 20 * 400 - 1;
const EXAMPLES = [5, 19, 20, 360, 400, 2012];

const fmt = (n: number) => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const civilLabel = (d: CivilDate): string =>
  `${d.day} ${MONTHS[d.month - 1]} ${d.year <= 0 ? `${1 - d.year} BCE` : d.year}`;

const LONG_COUNT_KEYS = ['baktun', 'katun', 'tun', 'winal', 'kin'] as const;

interface MissionCtx {
  value: number;
  visited: ReadonlySet<string>;
  /** Day count of the monument currently shown (monuments tab only). */
  monumentDay: number | null;
}

type MissionDef = Omit<Mission, 'test'> & { test?: (c: MissionCtx) => boolean };

const EARLIEST_MONUMENT_DAY = Math.min(...MONUMENT_DATES.map((m) => parseLongCount(m.longCount)));
const pakalBirth = MONUMENT_DATES.find((m) => m.id === 'pakal-birth');
const pakalDeath = MONUMENT_DATES.find((m) => m.id === 'pakal-death');
const pakalLifetime =
  pakalBirth && pakalDeath
    ? parseLongCount(pakalDeath.longCount) - parseLongCount(pakalBirth.longCount)
    : null;

const MISSIONS: Record<string, MissionDef[]> = {
  numerals: [
    {
      id: 'make20',
      title: 'Make twenty',
      hint: 'Press the 20 button under Try it, or type 20 in the box.',
      reward:
        'One dot in the twenties place and a shell in the ones. The shell is what stops it reading as one.',
      test: (c) => c.value === 20
    },
    {
      id: 'make400',
      title: 'Make four hundred',
      hint: 'Press the 400 button, or type 400. Watch which place the dot lands in.',
      reward: 'One dot in the four-hundreds place. Each place is worth twenty times the one below.',
      test: (c) => c.value === 400
    },
    {
      id: 'age',
      title: 'Write your own number',
      hint: 'Type a whole number from 0 to 7,999 in the box and press Enter.',
      reward: 'Your number is now written in dots, bars and the shell-like zero.'
    }
  ],
  'long-count': [
    {
      id: 'carry',
      title: 'Roll the odometer',
      hint: 'Press 12.19.19.17.19, then press + on the K’in row.',
      reward: 'Four places rolled over at once, like an odometer turning 99,999 to 100,000.'
    },
    {
      id: 'winal',
      title: 'See the winal roll at 18',
      hint: 'Press + on the Winal row until it rolls over, and notice the number it stops at.',
      reward: 'Eighteen winals of twenty days make 360 days: a tun, close to a year.'
    },
    {
      id: 'today',
      title: 'Find today in the Long Count',
      hint: 'Press Today.',
      reward: 'Today’s date, counted from 0.0.0.0.0 the Maya way.'
    }
  ],
  monuments: [
    {
      id: 'visit3',
      title: 'Open three dates',
      hint: 'Click any three dates in the list.',
      reward: 'Each date is a count of days since the same starting point: 0.0.0.0.0.',
      test: (c) => c.visited.size >= 3
    },
    {
      id: 'oldest',
      title: 'Find the oldest date',
      hint: 'Which Long Count has the smallest numbers? Open that monument.',
      reward:
        'The smallest count is the earliest date: Chiapa de Corzo Stela 2, long before the Classic cities.',
      test: (c) => c.monumentDay === EARLIEST_MONUMENT_DAY
    },
    {
      id: 'pakal',
      title: 'Measure Pakal’s life',
      hint: 'Open Pakal’s birth, then Pakal’s death.',
      reward:
        'Two dates, about eighty years apart. Subtracting Long Counts measures the gap exactly.',
      test: (c) => c.visited.has('pakal-birth') && c.visited.has('pakal-death')
    }
  ]
};

export const Lesson03Instrument: React.FC<Lesson03InstrumentProps> = ({ config }) => {
  const topics = config.content.topics;
  const [params, setParams] = useSearchParams();
  const topicId = params.get('topic') ?? config.content.defaultTopicId ?? topics[0].id;
  const topic = topics.find((t) => t.id === topicId) ?? topics[0];

  // Topic 1 state: a plain number 0..7999.
  const [value, setValue] = useState(2012 % (MAX_NUMERAL + 1));
  const [valueDraft, setValueDraft] = useState<string | null>(null);
  const [valueError, setValueError] = useState(false);

  // Topic 2 state: a day count (the odometer). Digits are derived from it.
  const [dayCount, setDayCount] = useState(parseLongCount('13.0.0.0.0'));
  const [pulse, setPulse] = useState<string[]>([]);
  const [carryNote, setCarryNote] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [visited, setVisited] = useState<ReadonlySet<string>>(() => new Set());

  // Topic 3 state: which monument is selected.
  const [monumentId, setMonumentId] = useState(MONUMENT_DATES[0].id);
  const monument = MONUMENT_DATES.find((m) => m.id === monumentId) ?? MONUMENT_DATES[0];

  // Clear the carry highlight after it has been seen.
  useEffect(() => {
    if (pulse.length === 0) return;
    const id = window.setTimeout(() => setPulse([]), 900);
    return () => window.clearTimeout(id);
  }, [pulse]);

  const activeDayCount = topic.id === 'monuments' ? parseLongCount(monument.longCount) : dayCount;
  const lc = longCount(activeDayCount) as LongCount; // always ≥ 0 here
  const maya = useMemo(() => mayaDateFromDayCount(activeDayCount), [activeDayCount]);
  const jdn = dayCountToJdn(activeDayCount);
  const preReform = jdn < GREGORIAN_REFORM_JDN;
  const gregorian = jdnToGregorian(jdn);
  const julian = jdnToJulian(jdn);

  const missions: Mission[] = (MISSIONS[topic.id] ?? []).map((m): Mission => {
    const check = m.test;
    return {
      ...m,
      test: check
        ? () =>
            check({
              value,
              visited,
              monumentDay: topic.id === 'monuments' ? activeDayCount : null
            })
        : undefined
    };
  });
  const { done, award } = useMissions(missions, touched);

  const stepLongCount = (placeIndex: number, direction: 1 | -1) => {
    const days = LONG_COUNT_PLACES[placeIndex].days * direction;
    const next = dayCount + days;
    if (next < 0 || next > MAX_DAY) return;
    setTouched(true);
    const before = longCount(dayCount) as LongCount;
    const after = longCount(next) as LongCount;
    // Higher places that changed as a side effect of this press (the carry chain).
    const carried: string[] = [];
    for (let i = 0; i < placeIndex; i++) {
      if (before[LONG_COUNT_KEYS[i]] !== after[LONG_COUNT_KEYS[i]])
        carried.push(LONG_COUNT_KEYS[i]);
    }
    setPulse(carried);
    if (direction === 1 && carried.length >= 4) award('carry');
    if (direction === 1 && carried.length > 0) {
      // Places (from the pressed one upward) that wrapped from their top digit to 0.
      const wrapped: string[] = [];
      let sawWinal = false;
      for (let j = placeIndex; j >= 0; j--) {
        const place = LONG_COUNT_PLACES[j];
        if (before[place.key] === place.radix - 1 && after[place.key] === 0) {
          wrapped.push(`${place.label} ${place.radix - 1}→0`);
          if (place.radix === 18) sawWinal = true;
        } else break;
      }
      if (sawWinal && placeIndex === 3) award('winal');
      setCarryNote(
        `Carry: ${wrapped.join(', ')}.${sawWinal ? ' The winal rolls over at 18, not 20 — that is what makes a tun 360 days.' : ''}`
      );
    } else {
      setCarryNote(null);
    }
    setDayCount(next);
  };

  const jumpTo = (n: number) => {
    setTouched(true);
    setDayCount(n);
    setCarryNote(null);
  };

  const setNumeral = (n: number) => {
    setTouched(true);
    setValue(Math.max(0, Math.min(MAX_NUMERAL, n)));
    setValueError(false);
    setValueDraft(null);
  };
  const commitValueDraft = () => {
    if (valueDraft === null) return;
    const draft = valueDraft.trim();
    const n = Number(draft.replace(/,/g, ''));
    if (
      !/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(draft) ||
      !Number.isInteger(n) ||
      n < 0 ||
      n > MAX_NUMERAL
    ) {
      setValueError(true);
      return;
    }
    setNumeral(n);
    award('age');
  };

  let rows: PlaceRowSpec[];
  if (topic.id === 'numerals') {
    rows = NUMERAL_PLACES.map((place) => {
      const digit = Math.floor(value / place.value) % 20;
      return {
        key: place.key,
        label: place.label,
        sub: `× ${fmt(place.value)}`,
        digit,
        range: '0–19',
        onUp: () => setNumeral(value + place.value),
        onDown: () => setNumeral(value - place.value),
        upDisabled: value + place.value > MAX_NUMERAL,
        downDisabled: value - place.value < 0
      };
    });
  } else {
    const readOnly = topic.id === 'monuments';
    rows = LONG_COUNT_PLACES.map((place, i) => {
      const digit = lc[place.key];
      return {
        key: place.key,
        label: place.label,
        sub: `${fmt(place.days)} day${place.days > 1 ? 's' : ''}`,
        digit,
        range: `0–${place.radix - 1}`,
        irregular: place.radix === 18,
        carried: pulse.includes(place.key),
        onUp: readOnly ? undefined : () => stepLongCount(i, 1),
        onDown: readOnly ? undefined : () => stepLongCount(i, -1),
        upDisabled: dayCount + place.days > MAX_DAY,
        downDisabled: dayCount - place.days < 0
      };
    });
  }

  return (
    <InstrumentShell
      config={config}
      selectedTopicId={topicId}
      onSelectTopic={(id) => {
        setParams(
          (previous) => {
            previous.set('topic', id);
            return previous;
          },
          { replace: true }
        );
        setTouched(false);
        setPulse([]);
        setCarryNote(null);
        setValueDraft(null);
        setValueError(false);
      }}
    >
      <div className="absolute inset-0 flex">
        {/* Instrument: numeral stack + results */}
        <div className="w-[800px] flex-shrink-0 px-6 py-4 flex gap-5 overflow-hidden">
          <div
            className={`w-[420px] flex-shrink-0 overflow-y-auto custom-scrollbar pr-1 ${topic.id === 'numerals' ? 'self-center max-h-full' : ''}`}
          >
            <PlaceStack
              rows={rows}
              startHereKey={
                touched
                  ? undefined
                  : topic.id === 'numerals'
                    ? 'n1'
                    : topic.id === 'long-count'
                      ? 'kin'
                      : undefined
              }
            />
          </div>

          <div
            className={`flex-1 min-w-0 space-y-3 overflow-y-auto custom-scrollbar pr-1 ${topic.id === 'numerals' ? 'self-center max-h-full' : ''}`}
          >
            {topic.id === 'numerals' && (
              <>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-widest text-maya-gold">
                    Value
                  </p>
                  <p
                    className="font-serif text-4xl font-bold text-maya-cream tabular-nums"
                    aria-live="polite"
                  >
                    {fmt(value)}
                  </p>
                  <p className="text-xs font-mono text-maya-textDim mt-1">
                    = {Math.floor(value / 400)} × 400 + {Math.floor(value / 20) % 20} × 20 +{' '}
                    {value % 20}
                  </p>
                </div>
                <ControlDeck title="Try it">
                  <label className="block text-[10px] font-mono text-maya-textDim">
                    Type a number (0–{fmt(MAX_NUMERAL)})
                    <input
                      className={`mt-1 ${FIELD} text-sm py-1.5`}
                      inputMode="numeric"
                      value={valueDraft ?? String(value)}
                      onChange={(e) => {
                        setValueDraft(e.target.value);
                        setValueError(false);
                      }}
                      aria-invalid={valueError}
                      aria-describedby={valueError ? 'numeral-input-error' : undefined}
                      onBlur={commitValueDraft}
                      onKeyDown={(e) => e.key === 'Enter' && commitValueDraft()}
                    />
                  </label>
                  {valueError && (
                    <p
                      id="numeral-input-error"
                      className="text-[11px] text-maya-goldLight"
                      role="alert"
                    >
                      Enter a whole number from 0 to {fmt(MAX_NUMERAL)}.
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5" aria-label="Examples">
                    {EXAMPLES.map((n) => (
                      <button key={n} className={BTN} onClick={() => setNumeral(n)}>
                        {n}
                      </button>
                    ))}
                  </div>
                </ControlDeck>
                <p className="text-[12px] text-maya-textDim leading-relaxed bg-maya-surface/60 border border-white/10 rounded-lg px-3 py-2">
                  Try <strong className="text-maya-text">20</strong>: a single dot sits in the
                  twenties place and a shell holds the empty ones place. Without the shell, 20 would
                  look exactly like 1.
                </p>
              </>
            )}

            {topic.id !== 'numerals' && (
              <>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-widest text-maya-gold">
                    Long Count
                  </p>
                  <p className="font-mono text-3xl text-maya-cream" aria-live="polite">
                    {formatLongCount(lc)}
                  </p>
                  <p className="text-[11px] font-mono text-maya-textDim">
                    {fmt(activeDayCount)} days since 0.0.0.0.0
                  </p>
                </div>

                <div className="rounded-lg border border-white/10 bg-maya-surface/60 px-3 py-2 space-y-1">
                  <p className="font-mono text-sm text-maya-cream">
                    {formatTzolkin(maya.tzolkin)} · {formatHaab(maya.haab)}
                  </p>
                  <p className="font-mono text-xs text-maya-text">
                    {civilLabel(gregorian)}{' '}
                    <span className="text-maya-textDim">
                      {preReform ? 'Gregorian (proleptic)' : 'Gregorian'}
                    </span>
                  </p>
                  {preReform && (
                    <p className="font-mono text-xs text-maya-textDim">
                      {civilLabel(julian)} Julian
                    </p>
                  )}
                </div>
              </>
            )}

            {topic.id === 'long-count' && (
              <>
                {carryNote && (
                  <p
                    role="status"
                    className="text-[12px] text-maya-goldLight bg-maya-gold/10 border border-maya-gold/30 rounded-lg px-3 py-2 leading-relaxed"
                  >
                    {carryNote}
                  </p>
                )}
                <ControlDeck title="Jump to a date">
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    <button className={BTN} onClick={() => jumpTo(0)}>
                      0.0.0.0.0
                    </button>
                    <StartHere active={!touched} label="Start here">
                      <button
                        className={BTN}
                        onClick={() => jumpTo(parseLongCount('12.19.19.17.19'))}
                      >
                        12.19.19.17.19
                      </button>
                    </StartHere>
                    <button className={BTN} onClick={() => jumpTo(parseLongCount('13.0.0.0.0'))}>
                      13.0.0.0.0
                    </button>
                    <button
                      className={BTN}
                      onClick={() => {
                        const now = new Date();
                        jumpTo(
                          Math.min(
                            MAX_DAY,
                            Math.max(
                              0,
                              dayCountFromGregorian({
                                year: now.getFullYear(),
                                month: now.getMonth() + 1,
                                day: now.getDate()
                              })
                            )
                          )
                        );
                        award('today');
                      }}
                    >
                      Today
                    </button>
                  </div>
                </ControlDeck>
                <p className="text-[12px] text-maya-textDim leading-relaxed">
                  Press 12.19.19.17.19, then press + on the <em>k’in</em> row to watch four places
                  roll over at once — the odometer carries from k’in to winal to tun to k’atun to
                  b’ak’tun.
                </p>
              </>
            )}

            {topic.id === 'monuments' && (
              <>
                <ControlDeck title="Pick a monument">
                  <ul className="space-y-1.5 pt-2" aria-label="Monument dates">
                    {MONUMENT_DATES.map((m) => (
                      <li key={m.id}>
                        <button
                          onClick={() => {
                            setTouched(true);
                            setMonumentId(m.id);
                            setVisited((v) => new Set(v).add(m.id));
                          }}
                          aria-pressed={m.id === monumentId}
                          className={`w-full text-left rounded-lg border px-3 py-1.5 transition-colors cursor-pointer ${
                            m.id === monumentId
                              ? 'border-maya-gold/70 bg-maya-gold/15'
                              : 'border-maya-gold/30 bg-maya-surface/60 hover:border-maya-gold hover:bg-maya-gold/10'
                          }`}
                        >
                          <span className="block text-[12px] font-semibold text-maya-cream">
                            {m.title}
                          </span>
                          <span className="block text-[10px] font-mono text-maya-textDim">
                            {m.place} · {m.longCount}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </ControlDeck>
                {pakalLifetime !== null &&
                  visited.has('pakal-birth') &&
                  visited.has('pakal-death') && (
                    <div
                      className="rounded-lg border border-maya-gold/30 bg-maya-gold/10 px-3 py-2 space-y-1"
                      aria-live="polite"
                    >
                      <p className="text-[10px] font-mono uppercase tracking-widest text-maya-gold">
                        Pakal’s lifetime
                      </p>
                      <p className="font-serif text-xl font-bold text-maya-cream">
                        {fmt(pakalLifetime)} days
                      </p>
                      <p className="text-[11px] text-maya-textDim leading-snug">
                        Death minus birth: {pakalDeath?.longCount} − {pakalBirth?.longCount}. That
                        is about {(pakalLifetime / 365.25).toFixed(1)} years.
                      </p>
                    </div>
                  )}
                <div className="space-y-2">
                  <p className="text-[12px] text-maya-text leading-relaxed">{monument.summary}</p>
                  <ClaimList claims={monument.claims} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Copy */}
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
