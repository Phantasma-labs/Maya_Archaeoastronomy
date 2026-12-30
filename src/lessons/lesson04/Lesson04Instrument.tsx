import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import type { InstrumentLessonConfig } from '../../core/types/lesson.types';
import { InstrumentShell } from '../../core/components/instrument/InstrumentShell';
import { ClaimList } from '../../core/components/instrument/ClaimList';
import { ControlDeck, StartHere } from '../../core/components/instrument/ControlDeck';
import { MissionPanel } from '../../core/components/instrument/Missions';
import { useMissions, type Mission } from '../../core/components/instrument/useMissions';
import { BTN, BTN_ON, SELECT } from '../../core/components/instrument/controlStyles';
import {
  GLARE_DEGREES,
  MAYA_VENUS_CYCLE,
  SYNODIC_PERIOD,
  conjunctionLongitude,
  keyMoments,
  venusSky,
  type VenusPhase
} from '../../core/astro/venus';
import { VenusOrbit } from './VenusOrbit';
import { DresdenTable } from './DresdenTable';

interface Lesson04InstrumentProps {
  config: InstrumentLessonConfig;
}

const PHASE_LABEL: Record<VenusPhase, string> = {
  'inferior-conjunction': 'Between Earth and the Sun',
  'superior-conjunction': 'Behind the Sun',
  'morning-star': 'Morning star',
  'evening-star': 'Evening star'
};

const PHASE_HINT: Record<VenusPhase, string> = {
  'inferior-conjunction': 'Lost in the Sun’s glare — about a week out of sight.',
  'superior-conjunction': 'Lost in the Sun’s glare — several weeks out of sight.',
  'morning-star': 'Rises before the Sun: look east before dawn.',
  'evening-star': 'Sets after the Sun: look west after sunset.'
};

const SPEEDS = [15, 45, 120] as const;
const MAX_CONJ = 10;

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface MissionCtx {
  phase: VenusPhase;
  played: number;
  conjunctions: number;
  cycles: number;
}

type MissionDef = Omit<Mission, 'test'> & { test: (c: MissionCtx) => boolean };

const MISSIONS: Record<string, MissionDef[]> = {
  orbits: [
    {
      id: 'evening',
      title: 'Find the evening star',
      hint: 'Press Max east: Venus stands east of the Sun and shines after sunset.',
      reward: 'Venus sets after the Sun and is bright in the west at dusk.',
      test: (c) => c.phase === 'evening-star'
    },
    {
      id: 'vanish',
      title: 'Make Venus vanish',
      hint: 'Press Inferior: Venus sits between Earth and the Sun.',
      reward: 'Too close to the Sun to see. Venus disappears twice in every cycle.',
      test: (c) => c.phase === 'inferior-conjunction' || c.phase === 'superior-conjunction'
    },
    {
      id: 'cycle',
      title: 'Watch a whole cycle',
      hint: 'Press Play at 120 days/s and wait for one full lap.',
      reward: 'About 584 days from one inferior conjunction to the next: the synodic period.',
      test: (c) => c.played >= SYNODIC_PERIOD
    }
  ],
  pentagram: [
    {
      id: 'pent-three',
      title: 'Mark three conjunctions',
      hint: 'Drag the slider to 3 and see where Earth is each time.',
      reward: 'Each conjunction steps about 144.5° round Earth’s orbit, far from where it began.',
      test: (c) => c.conjunctions === 3
    },
    {
      id: 'pent-five',
      title: 'Close the star at five',
      hint: 'Press “5 = 8 years”.',
      reward: 'Five points, eight Haab’ years. The fifth lands almost on the first.',
      test: (c) => c.conjunctions === 5
    },
    {
      id: 'pent-ten',
      title: 'Draw it all the way',
      hint: 'Press Draw the star and let it run to ten.',
      reward: 'Past five, the pattern retraces the same star.',
      test: (c) => c.conjunctions === MAX_CONJ
    }
  ],
  dresden: [
    {
      id: 'dres-five',
      title: 'Chain five cycles',
      hint: 'Press 5 and compare the total with eight Haab’ years.',
      reward: '5 × 584 = 2,920 days, the same as 8 × 365.',
      test: (c) => c.cycles === 5
    },
    {
      id: 'dres-thirteen',
      title: 'Count thirteen cycles',
      hint: 'Press 13 and read the day total.',
      reward: '13 × 584 = 7,592 days.',
      test: (c) => c.cycles === 13
    },
    {
      id: 'dres-sixtyfive',
      title: 'Go to sixty-five',
      hint: 'Press 65 and watch the bar run to the end of two Calendar Rounds.',
      reward: '65 × 584 = 37,960 days: exactly two Calendar Rounds of 18,980 days.',
      test: (c) => c.cycles === 65
    }
  ]
};

/** Elongation gauge: where Venus stands relative to the Sun in the sky. */
const ElongationGauge: React.FC<{ elongation: number }> = ({ elongation }) => {
  const W = 300;
  const mid = W / 2;
  const x = (deg: number) => mid + (deg / 50) * (W / 2 - 14);
  return (
    <svg
      viewBox={`0 0 ${W} 64`}
      className="w-full"
      role="img"
      aria-label={
        Math.abs(elongation) < 0.5
          ? 'Venus is aligned with the Sun'
          : `Venus is ${Math.abs(Math.round(elongation))} degrees ${elongation < 0 ? 'west' : 'east'} of the Sun`
      }
    >
      <rect
        x={x(-GLARE_DEGREES)}
        y={14}
        width={x(GLARE_DEGREES) - x(-GLARE_DEGREES)}
        height={20}
        fill="#d4af37"
        fillOpacity={0.14}
      />
      <line x1={x(-50)} y1={24} x2={x(50)} y2={24} stroke="#2a3550" strokeWidth={2} />
      {[-45, -30, -15, 15, 30, 45].map((d) => (
        <g key={d}>
          <line x1={x(d)} y1={20} x2={x(d)} y2={28} stroke="#3b4766" />
          <text
            x={x(d)}
            y={46}
            textAnchor="middle"
            fontSize={9}
            fontFamily="'JetBrains Mono', monospace"
            fill="#6f6a60"
          >
            {Math.abs(d)}°
          </text>
        </g>
      ))}
      <circle cx={mid} cy={24} r={9} fill="#d4af37" />
      <circle cx={x(elongation)} cy={24} r={6} fill="#f3e5ab" stroke="#090b10" />
      <text x={6} y={61} fontSize={9} fontFamily="'JetBrains Mono', monospace" fill="#a39e93">
        ← west · morning star
      </text>
      <text
        x={W - 6}
        y={61}
        fontSize={9}
        textAnchor="end"
        fontFamily="'JetBrains Mono', monospace"
        fill="#a39e93"
      >
        east · evening star →
      </text>
    </svg>
  );
};

export const Lesson04Instrument: React.FC<Lesson04InstrumentProps> = ({ config }) => {
  const topics = config.content.topics;
  const [params, setParams] = useSearchParams();
  const topicId = params.get('topic') ?? config.content.defaultTopicId ?? topics[0].id;
  const topic = topics.find((t) => t.id === topicId) ?? topics[0];
  const reduced = useMemo(prefersReducedMotion, []);

  // Orbit topic: t is elapsed days since the first inferior conjunction. Do not
  // wrap the actual orbit time: it would teleport the planets on each new cycle.
  const [t, setT] = useState(61);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(45);
  // Pentagram topic: how many inferior conjunctions are marked.
  const [conjunctions, setConjunctions] = useState(2);
  // Dresden topic: how many cycles are chained.
  const [cycles, setCycles] = useState(13);
  // Playful layer.
  const [touched, setTouched] = useState(false);
  const [played, setPlayed] = useState(0);

  const moments = useMemo(keyMoments, []);

  // Animation driver (orbit topic): the only timer; everything visible derives from `t`.
  const lastFrame = useRef<number | null>(null);
  useEffect(() => {
    if (!playing || topic.id !== 'orbits') {
      lastFrame.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      const prev = lastFrame.current ?? now;
      lastFrame.current = now;
      const dt = (now - prev) / 1000;
      setT((cur) => cur + dt * speed);
      setPlayed((p) => p + dt * speed);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lastFrame.current = null;
    };
  }, [playing, speed, topic.id]);

  // Pentagram auto-play: one new conjunction every 1.1 s, then stop at the last.
  useEffect(() => {
    if (!playing || topic.id !== 'pentagram') return;
    const id = window.setInterval(() => {
      setConjunctions((c) => Math.min(MAX_CONJ, c + 1));
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing, topic.id]);

  // Stop the pentagram auto-play as soon as the last conjunction is drawn.
  useEffect(() => {
    if (playing && topic.id === 'pentagram' && conjunctions >= MAX_CONJ) setPlaying(false);
  }, [playing, topic.id, conjunctions]);

  const orbitT = topic.id === 'pentagram' ? conjunctions * SYNODIC_PERIOD : t;
  const sky = venusSky(orbitT);
  const cycleDay = t % SYNODIC_PERIOD;
  const lastSliderDay = Math.floor(SYNODIC_PERIOD);

  const jump = (day: number) => {
    setTouched(true);
    setPlaying(false);
    setT((cur) => Math.floor(cur / SYNODIC_PERIOD) * SYNODIC_PERIOD + day);
  };

  const missions: Mission[] = (MISSIONS[topic.id] ?? []).map(
    (m): Mission => ({
      ...m,
      test: () => m.test({ phase: sky.phase, played, conjunctions, cycles })
    })
  );
  const { done } = useMissions(missions, touched);

  const conjLon = (conjunctionLongitude(conjunctions) * 180) / Math.PI;
  const days = conjunctions * SYNODIC_PERIOD;

  return (
    <InstrumentShell
      config={config}
      selectedTopicId={topicId}
      onSelectTopic={(id) => {
        setParams({ topic: id }, { replace: true });
        setTouched(false);
        setPlaying(false);
      }}
    >
      <div className="absolute inset-0 flex">
        <div className="w-[800px] flex-shrink-0 px-5 py-4 flex gap-5 overflow-hidden">
          {topic.id !== 'dresden' ? (
            <>
              <div className="w-[470px] h-[470px] flex-shrink-0 self-center">
                <VenusOrbit
                  t={orbitT}
                  mode={topic.id === 'pentagram' ? 'pentagram' : 'orbit'}
                  conjunctions={conjunctions}
                />
              </div>
              <div className="flex-1 min-w-0 max-h-full space-y-3 self-center overflow-y-auto custom-scrollbar pr-1">
                {topic.id === 'orbits' && (
                  <>
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-widest text-maya-gold">
                        Venus in our sky
                      </p>
                      <p className="font-serif text-2xl font-bold text-maya-cream leading-tight">
                        {PHASE_LABEL[sky.phase]}
                      </p>
                      <p className="text-[12px] text-maya-textDim leading-snug mt-1">
                        {PHASE_HINT[sky.phase]}
                      </p>
                    </div>
                    <ElongationGauge elongation={sky.elongation} />
                    <p className="text-[11px] font-mono text-maya-textDim">
                      {Math.abs(sky.elongation) < 0.5
                        ? 'Aligned with the Sun'
                        : `${Math.abs(sky.elongation).toFixed(0)}° ${sky.elongation < 0 ? 'west' : 'east'} of the Sun`}
                      {' · '}day {Math.round(cycleDay)} of {SYNODIC_PERIOD.toFixed(1)}
                    </p>
                    <ControlDeck title="Try it">
                      <label className="block text-[10px] font-mono text-maya-textDim">
                        Day in the cycle
                        <input
                          type="range"
                          min={0}
                          max={lastSliderDay}
                          value={Math.min(lastSliderDay, Math.round(cycleDay))}
                          onChange={(e) => jump(Number(e.target.value))}
                          className="w-full accent-[#d4af37] cursor-pointer"
                          aria-valuetext={`day ${Math.round(cycleDay)}, ${PHASE_LABEL[sky.phase]}`}
                        />
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        <button className={BTN} onClick={() => jump(moments.inferiorConjunction)}>
                          Inferior
                        </button>
                        <button className={BTN} onClick={() => jump(moments.greatestWestern)}>
                          Max west
                        </button>
                        <button className={BTN} onClick={() => jump(moments.superiorConjunction)}>
                          Superior
                        </button>
                        <button className={BTN} onClick={() => jump(moments.greatestEastern)}>
                          Max east
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 mt-6">
                        <StartHere active={!touched} label="Press Play">
                          <button
                            className={`${BTN} flex items-center gap-1 ${playing ? BTN_ON : ''}`}
                            onClick={() => {
                              setTouched(true);
                              setPlaying((p) => !p);
                            }}
                            aria-pressed={playing}
                          >
                            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            {playing ? 'Pause' : 'Play'}
                          </button>
                        </StartHere>
                        <label className="text-[10px] font-mono text-maya-textDim">
                          <span className="sr-only">Speed in days per second</span>
                          <select
                            value={speed}
                            onChange={(e) =>
                              setSpeed(Number(e.target.value) as (typeof SPEEDS)[number])
                            }
                            className={SELECT}
                          >
                            {SPEEDS.map((s) => (
                              <option key={s} value={s}>
                                {s} days/s
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </ControlDeck>
                    {reduced && (
                      <p className="text-[10px] font-mono text-maya-textDim">
                        Reduced motion is on: playback still advances, but you can also scrub.
                      </p>
                    )}
                  </>
                )}

                {topic.id === 'pentagram' && (
                  <>
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-widest text-maya-gold">
                        Inferior conjunction no. {conjunctions}
                      </p>
                      <p className="font-serif text-2xl font-bold text-maya-cream leading-tight tabular-nums">
                        day {days.toFixed(1)}
                      </p>
                      <p className="text-[12px] text-maya-textDim leading-snug mt-1">
                        ≈ {(days / 365).toFixed(2)} Haab’ years · Earth is at {conjLon.toFixed(0)}°
                        on its orbit
                      </p>
                    </div>
                    <ControlDeck title="Try it">
                      <label className="block text-[10px] font-mono text-maya-textDim">
                        Conjunctions marked
                        <input
                          type="range"
                          min={0}
                          max={MAX_CONJ}
                          value={conjunctions}
                          onChange={(e) => {
                            setTouched(true);
                            setPlaying(false);
                            setConjunctions(Number(e.target.value));
                          }}
                          className="w-full accent-[#d4af37] cursor-pointer"
                          aria-valuetext={`${conjunctions} conjunctions`}
                        />
                      </label>
                      <div className="flex items-center gap-1.5 mt-6">
                        <StartHere active={!touched} label="Start here">
                          <button
                            className={`${BTN} flex items-center gap-1`}
                            onClick={() => {
                              setTouched(true);
                              if (conjunctions >= MAX_CONJ) setConjunctions(0);
                              setPlaying((p) => !p);
                            }}
                            aria-pressed={playing}
                          >
                            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            {playing ? 'Pause' : 'Draw the star'}
                          </button>
                        </StartHere>
                        <button
                          className={BTN}
                          onClick={() => {
                            setTouched(true);
                            setPlaying(false);
                            setConjunctions(5);
                          }}
                        >
                          5 = 8 years
                        </button>
                      </div>
                    </ControlDeck>
                    <p className="text-[12px] text-maya-textDim leading-relaxed bg-maya-surface/60 border border-white/10 rounded-lg px-3 py-2">
                      {conjunctions === 5
                        ? `Five conjunctions: ${(5 * SYNODIC_PERIOD).toFixed(1)} days against 8 × 365 = 2,920. The fifth point lands almost exactly on the first.`
                        : `Each conjunction steps about 144.5° round Earth’s orbit. After five the pattern almost returns to the start; going on to ${MAX_CONJ} retraces the same star.`}
                    </p>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 min-w-0 max-h-full self-center space-y-5 overflow-y-auto custom-scrollbar pr-1">
              <DresdenTable cycles={cycles} />
              <ControlDeck title="Try it">
                <label className="block text-[10px] font-mono text-maya-textDim">
                  Chain Venus cycles (1–65)
                  <input
                    type="range"
                    min={1}
                    max={65}
                    value={cycles}
                    onChange={(e) => {
                      setTouched(true);
                      setCycles(Number(e.target.value));
                    }}
                    className="w-full accent-[#d4af37] cursor-pointer"
                    aria-valuetext={`${cycles} cycles, ${cycles * MAYA_VENUS_CYCLE} days`}
                  />
                </label>
                <div className="flex flex-wrap gap-1.5 mt-6">
                  {[1, 5, 13, 65].map((n) => (
                    <StartHere key={n} active={!touched && n === 5} label="Start here">
                      <button
                        className={BTN}
                        onClick={() => {
                          setTouched(true);
                          setCycles(n);
                        }}
                      >
                        {n}
                      </button>
                    </StartHere>
                  ))}
                </div>
              </ControlDeck>
            </div>
          )}
        </div>

        <aside className="flex-1 min-w-0 border-l border-maya-gold/15 bg-maya-surface/60 overflow-y-auto custom-scrollbar p-4 space-y-3">
          <button className={BTN} onClick={() => setParams({})}>
            ← El cielo / Sky
          </button>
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
