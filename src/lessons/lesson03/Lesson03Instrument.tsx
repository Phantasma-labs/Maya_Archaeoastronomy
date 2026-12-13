import React, { useEffect, useMemo, useState } from 'react';
import type { InstrumentLessonConfig } from '../../core/types/lesson.types';
import { InstrumentShell } from '../../core/components/instrument/InstrumentShell';
import { ClaimList } from '../../core/components/instrument/ClaimList';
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
  longCountToDayCount,
  mayaDateFromDayCount,
  type CivilDate,
  type LongCount
} from '../../core/calendar/maya';
import { PlaceStack, type PlaceRowSpec } from './PlaceStack';
import { MONUMENT_DATES } from './monuments';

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

const parseLongCount = (s: string): number => {
  const [baktun, katun, tun, winal, kin] = s.split('.').map(Number);
  return longCountToDayCount({ baktun, katun, tun, winal, kin });
};

const LONG_COUNT_KEYS = ['baktun', 'katun', 'tun', 'winal', 'kin'] as const;

const preset =
  'px-2.5 py-1.5 rounded-md border border-maya-gold/25 bg-maya-surfaceHover/70 text-xs font-mono text-maya-text hover:border-maya-gold/60 hover:text-maya-cream transition-colors cursor-pointer';

export const Lesson03Instrument: React.FC<Lesson03InstrumentProps> = ({ config }) => {
  const topics = config.content.topics;
  const [topicId, setTopicId] = useState<string>(
    () => config.content.defaultTopicId ?? topics[0].id
  );
  const topic = topics.find((t) => t.id === topicId) ?? topics[0];

  // Topic 1 state: a plain number 0..7999.
  const [value, setValue] = useState(2012 % (MAX_NUMERAL + 1));
  const [valueDraft, setValueDraft] = useState<string | null>(null);

  // Topic 2 state: a day count (the odometer). Digits are derived from it.
  const [dayCount, setDayCount] = useState(parseLongCount('13.0.0.0.0'));
  const [pulse, setPulse] = useState<string[]>([]);
  const [carryNote, setCarryNote] = useState<string | null>(null);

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

  const stepLongCount = (placeIndex: number, direction: 1 | -1) => {
    const days = LONG_COUNT_PLACES[placeIndex].days * direction;
    const next = dayCount + days;
    if (next < 0 || next > MAX_DAY) return;
    const before = longCount(dayCount) as LongCount;
    const after = longCount(next) as LongCount;
    // Higher places that changed as a side effect of this press (the carry chain).
    const carried: string[] = [];
    for (let i = 0; i < placeIndex; i++) {
      if (before[LONG_COUNT_KEYS[i]] !== after[LONG_COUNT_KEYS[i]])
        carried.push(LONG_COUNT_KEYS[i]);
    }
    setPulse(carried);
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
      setCarryNote(
        `Carry: ${wrapped.join(', ')}.${sawWinal ? ' The winal rolls over at 18, not 20 — that is what makes a tun 360 days.' : ''}`
      );
    } else {
      setCarryNote(null);
    }
    setDayCount(next);
  };

  const setNumeral = (n: number) => setValue(Math.max(0, Math.min(MAX_NUMERAL, n)));
  const commitValueDraft = () => {
    if (valueDraft === null) return;
    const n = Number(valueDraft.replace(/,/g, ''));
    if (Number.isInteger(n)) setNumeral(n);
    setValueDraft(null);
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
        setTopicId(id);
        setPulse([]);
        setCarryNote(null);
      }}
    >
      <div className="absolute inset-0 flex">
        {/* Instrument: numeral stack + results */}
        <div className="w-[800px] flex-shrink-0 px-6 py-4 flex gap-5 overflow-hidden">
          <div className="w-[420px] flex-shrink-0 overflow-y-auto custom-scrollbar pr-1">
            <PlaceStack rows={rows} />
          </div>

          <div className="flex-1 min-w-0 space-y-3 overflow-y-auto custom-scrollbar pr-1">
            {topic.id === 'numerals' && (
              <>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-widest text-maya-gold">
                    Value
                  </p>
                  <p className="font-serif text-4xl font-bold text-maya-cream tabular-nums">
                    {fmt(value)}
                  </p>
                  <p className="text-xs font-mono text-maya-textDim mt-1">
                    = {Math.floor(value / 400)} × 400 + {Math.floor(value / 20) % 20} × 20 +{' '}
                    {value % 20}
                  </p>
                </div>
                <label className="block text-[10px] font-mono text-maya-textDim">
                  Type a number (0–{fmt(MAX_NUMERAL)})
                  <input
                    className="mt-1 w-full bg-maya-bg/70 border border-white/15 rounded-md px-2 py-1.5 text-sm font-mono text-maya-cream focus:outline-none focus:border-maya-gold/70"
                    inputMode="numeric"
                    value={valueDraft ?? String(value)}
                    onChange={(e) => setValueDraft(e.target.value)}
                    onBlur={commitValueDraft}
                    onKeyDown={(e) => e.key === 'Enter' && commitValueDraft()}
                  />
                </label>
                <div className="flex flex-wrap gap-1.5" aria-label="Examples">
                  {EXAMPLES.map((n) => (
                    <button key={n} className={preset} onClick={() => setNumeral(n)}>
                      {n}
                    </button>
                  ))}
                </div>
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
                  <p className="font-mono text-3xl text-maya-cream">{formatLongCount(lc)}</p>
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
                <div className="flex flex-wrap gap-1.5">
                  <button
                    className={preset}
                    onClick={() => {
                      setDayCount(0);
                      setCarryNote(null);
                    }}
                  >
                    0.0.0.0.0
                  </button>
                  <button
                    className={preset}
                    onClick={() => {
                      setDayCount(parseLongCount('12.19.19.17.19'));
                      setCarryNote(null);
                    }}
                  >
                    12.19.19.17.19
                  </button>
                  <button
                    className={preset}
                    onClick={() => {
                      setDayCount(parseLongCount('13.0.0.0.0'));
                      setCarryNote(null);
                    }}
                  >
                    13.0.0.0.0
                  </button>
                  <button
                    className={preset}
                    onClick={() => {
                      const now = new Date();
                      setDayCount(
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
                      setCarryNote(null);
                    }}
                  >
                    Today
                  </button>
                </div>
                <p className="text-[12px] text-maya-textDim leading-relaxed">
                  From 12.19.19.17.19, press +1 on the <em>k’in</em> row to watch four places roll
                  over at once — the odometer carries from k’in to winal to tun to k’atun to
                  b’ak’tun.
                </p>
              </>
            )}

            {topic.id === 'monuments' && (
              <>
                <ul className="space-y-1.5" aria-label="Monument dates">
                  {MONUMENT_DATES.map((m) => (
                    <li key={m.id}>
                      <button
                        onClick={() => setMonumentId(m.id)}
                        aria-pressed={m.id === monumentId}
                        className={`w-full text-left rounded-lg border px-3 py-1.5 transition-colors cursor-pointer ${
                          m.id === monumentId
                            ? 'border-maya-gold/70 bg-maya-gold/15'
                            : 'border-white/10 bg-maya-surface/60 hover:border-maya-gold/40'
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
