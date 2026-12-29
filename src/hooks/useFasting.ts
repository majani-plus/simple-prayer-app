import { useCallback, useEffect, useMemo } from 'react';

import { fastingSummary, type FastingSummary } from '@/domain/ramadan';
import { useCalculationSettings, useExemptionSettings } from '@/stores/settingsStore';
import { useRamadanStore } from '@/stores/ramadanStore';
import { useExemptPeriods, useTrackingHydrated, useTrackingStore } from '@/stores/trackingStore';
import { errorHaptic } from '@/utils/haptics';

export interface Fasting extends FastingSummary {
  /** One fast made up. Does nothing when none is owed. */
  makeUp: () => void;
  /** One more fast to make up. */
  add: () => void;
}

/**
 * Days fasted and fasts to make up (D224), for History's card and the "Making up fasts" screen.
 *
 * @returns The totals, with `owed` as the person sees it: what the days add up to, plus what they
 * added, less what they made up, and never below zero. `null` until the database has been read.
 */
export function useFasting(): Fasting | null {
  const hydrated = useTrackingHydrated();
  const loadAll = useRamadanStore((state) => state.loadAll);
  useEffect(() => {
    if (hydrated) loadAll();
  }, [hydrated, loadAll]);

  const marks = useRamadanStore((state) => state.marks);
  const owedAdjust = useRamadanStore((state) => state.owedAdjust);
  const periods = useExemptPeriods();
  const { enabled: exemptionEnabled } = useExemptionSettings();
  const { hijriOffset } = useCalculationSettings();
  const today = useTrackingStore((state) => state.todayDay());

  const summary = useMemo(
    () => fastingSummary({ marks, periods, exemptionEnabled, hijriOffset, today }),
    [marks, periods, exemptionEnabled, hijriOffset, today]
  );
  // Below zero when days were corrected after their fasts were made up. Shown as none owed.
  const net = summary.owed + (owedAdjust ?? 0);

  const adjustOwed = useRamadanStore((state) => state.adjustOwed);
  const makeUp = useCallback(() => {
    if (net > 0) adjustOwed(-1, errorHaptic);
  }, [net, adjustOwed]);
  // From whatever was shown, so that adding one always shows one more.
  const add = useCallback(() => adjustOwed(1 - Math.min(0, net), errorHaptic), [net, adjustOwed]);

  if (owedAdjust === null) return null;
  return { ...summary, owed: Math.max(0, net), makeUp, add };
}
