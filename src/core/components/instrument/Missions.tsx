import React from 'react';
import { Check, Star } from 'lucide-react';
import type { Mission } from './useMissions';

/** The missions list: stars, tick-offs and a one-line reward for each. */
export const MissionPanel: React.FC<{
  missions: Mission[];
  done: ReadonlySet<string>;
}> = ({ missions, done }) => {
  const finished = missions.filter((m) => done.has(m.id)).length;
  const current = missions.find((m) => !done.has(m.id));
  const all = finished === missions.length;

  return (
    <section
      aria-label="Missions"
      className="rounded-xl border border-maya-gold/35 bg-maya-surfaceHover/50 p-3"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-serif text-sm font-bold text-maya-cream">Missions</h3>
        <span
          className="flex items-center gap-0.5"
          role="img"
          aria-label={`${finished} of ${missions.length} complete`}
        >
          {missions.map((m) => (
            <Star
              key={m.id}
              className={`w-4 h-4 transition-colors ${
                done.has(m.id) ? 'fill-maya-gold text-maya-gold' : 'text-white/25'
              }`}
            />
          ))}
        </span>
      </div>

      <ol className="space-y-1.5">
        {missions.map((m) => {
          const isDone = done.has(m.id);
          return (
            <li key={m.id} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-full border flex items-center justify-center ${
                  isDone ? 'bg-maya-gold border-maya-gold' : 'border-maya-gold/50'
                }`}
              >
                {isDone && <Check key="tick" className="maya-pop w-3 h-3 text-maya-bg" />}
              </span>
              <div className="min-w-0">
                <p
                  className={`text-[13px] leading-snug ${
                    isDone
                      ? 'text-maya-textDim line-through decoration-maya-gold/40'
                      : 'text-maya-text'
                  }`}
                >
                  {m.title}
                </p>
                {isDone && (
                  <p key="reward" className="maya-pop text-[12px] text-maya-goldLight leading-snug">
                    {m.reward}
                  </p>
                )}
                {!isDone && m === current && (
                  <p className="text-[12px] text-maya-gold leading-snug">{m.hint}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {all && (
        <p role="status" className="maya-pop mt-2 text-[13px] font-semibold text-maya-gold">
          All missions done — nice work. Try the other tabs!
        </p>
      )}
    </section>
  );
};
