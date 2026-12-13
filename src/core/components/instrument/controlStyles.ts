/**
 * Shared affordance styles for instrument controls. Everything the learner can
 * press looks raised and gold-edged and lifts on hover; read-only readouts stay
 * flat. Keeping these in one place makes "what can I click?" consistent across
 * lessons.
 */
export const BTN =
  'px-2.5 py-1.5 rounded-md border border-maya-gold/50 bg-maya-gold/10 text-xs font-mono font-semibold text-maya-cream shadow-[0_2px_0_rgba(212,175,55,0.25)] hover:bg-maya-gold/25 hover:border-maya-gold hover:-translate-y-px active:translate-y-px active:shadow-none transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:shadow-none';

/** Same button, in its pressed/selected state. */
export const BTN_ON = 'bg-maya-gold/30 border-maya-gold text-maya-cream';

export const FIELD =
  'w-full bg-maya-bg/80 border border-maya-gold/40 rounded-md px-2 py-1 text-xs font-mono text-maya-cream focus:outline-none focus:border-maya-gold hover:border-maya-gold/70 transition-colors';

export const SELECT =
  'bg-maya-bg/80 border border-maya-gold/40 rounded-md px-1.5 py-1 text-xs font-mono text-maya-cream cursor-pointer hover:border-maya-gold/70 focus:outline-none focus:border-maya-gold';
