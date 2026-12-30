import { useMemo } from 'react';

import { ramadanOffer } from '@/domain/ramadan';
import type { RamadanStanding } from '@/domain/ramadanDates';
import type { PrayerDay } from '@/domain/types';
import { useIsExemptDay, useRamadanMarks } from '@/hooks/useRamadan';
import { useRamadanStore } from '@/stores/ramadanStore';
import { useRamadanOffersSeen } from '@/stores/settingsStore';
import { getTrackingActions, useTrackingHydrated } from '@/stores/trackingStore';

/**
 * The one-time offer to fill in fasts for a day, or `null`. Nothing is offered before every mark
 * has been read, so a slow start never offers days that are already filled in.
 */
export function useRamadanOffer(day: PrayerDay, standing: RamadanStanding) {
  const marks = useRamadanMarks();
  const read = useRamadanStore((state) => state.owedAdjust !== null);
  const seen = useRamadanOffersSeen();
  const hydrated = useTrackingHydrated();
  const isExempt = useIsExemptDay();
  const { first } = standing;
  const during = standing.number !== null;
  // Prayers marked before this Ramadan. Somebody who installed the app during it has none, and is
  // not asked about days from before the app was there. Only read while Ramadan is on.
  const marksThings = useMemo(
    () => during && hydrated && getTrackingActions().hasLogsBefore(first),
    [during, hydrated, first]
  );
  return useMemo(
    () =>
      read ? ramadanOffer({ standing, today: day, marks, isExempt, seen, marksThings }) : null,
    [read, standing, day, marks, isExempt, seen, marksThings]
  );
}
