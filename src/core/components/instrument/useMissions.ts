import { useCallback, useEffect, useState } from 'react';

export interface Mission {
  id: string;
  /** What to do, as an invitation. */
  title: string;
  /** Shown under the current mission only. */
  hint: string;
  /** Said when the mission completes: what the learner just saw. */
  reward: string;
  /** State test, re-checked after every render once the learner has acted. */
  test?: () => boolean;
}

/**
 * Mission progress for one lesson. Missions complete by event (`award`) or by a
 * state `test`; tests only run once `active` is true (the learner has touched a
 * control), so a mission that is already true on load doesn't tick itself.
 */
export function useMissions(missions: Mission[], active: boolean) {
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const award = useCallback((id: string) => {
    setDone((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  useEffect(() => {
    if (!active) return;
    for (const m of missions) {
      if (!done.has(m.id) && m.test?.()) award(m.id);
    }
  });

  return { done, award };
}
