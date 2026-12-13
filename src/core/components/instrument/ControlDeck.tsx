import React from 'react';
import { MousePointerClick } from 'lucide-react';

/**
 * A clearly labelled box for everything the learner can operate. The label tab
 * and gold border say "this part is yours to play with"; readouts and
 * explanations sit outside it.
 */
export const ControlDeck: React.FC<{ title?: string; children: React.ReactNode }> = ({
  title = 'Try it',
  children
}) => (
  <section
    aria-label={title}
    className="relative rounded-xl border border-maya-gold/45 bg-maya-gold/[0.04] px-3 pt-5 pb-3 space-y-2.5"
  >
    <span className="absolute -top-2.5 left-3 inline-flex items-center gap-1 px-2 rounded-full bg-maya-bg border border-maya-gold/45 text-[11px] font-semibold text-maya-gold">
      <MousePointerClick className="w-3 h-3" aria-hidden="true" />
      {title}
    </span>
    {children}
  </section>
);

/**
 * Wraps one control with a pulsing gold ring and a "Start here" tag (pass `label=""` for the ring alone) until
 * `active` turns false (the lesson turns it off after the first use).
 */
export const StartHere: React.FC<{
  active: boolean;
  label?: string;
  children: React.ReactNode;
}> = ({ active, label = 'Start here', children }) => (
  <span className="relative inline-flex">
    {children}
    {active && (
      <>
        <span
          aria-hidden="true"
          className="maya-start-pulse pointer-events-none absolute -inset-1 rounded-lg border-2 border-maya-gold"
        />
        {label && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[22px] left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-maya-bg bg-maya-gold rounded px-1.5 py-px"
          >
            {label}
          </span>
        )}
      </>
    )}
  </span>
);
