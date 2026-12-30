import { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { addDays, parseDay } from '@/domain/dates';
import { isDayExempt } from '@/domain/exemptions';
import { fastDays } from '@/domain/ramadan';
import { ramadanStanding, type RamadanOfYear, type RamadanStanding } from '@/domain/ramadanDates';
import type { PrayerDay } from '@/domain/types';
import { formatDate } from '@/i18n/numerals';
import { useRamadanStore, type RamadanMarks } from '@/stores/ramadanStore';
import {
  useCalculationSettings,
  useExemptionSettings,
  useSettingsActions,
} from '@/stores/settingsStore';
import { useExemptPeriods, useTrackingHydrated } from '@/stores/trackingStore';
import { errorHaptic } from '@/utils/haptics';

/** Every stored mark, read once the database is ready. */
export function useRamadanMarks(): Readonly<Record<PrayerDay, RamadanMarks>> {
  const hydrated = useTrackingHydrated();
  const loadAll = useRamadanStore((state) => state.loadAll);
  useEffect(() => {
    if (hydrated) loadAll();
  }, [hydrated, loadAll]);
  return useRamadanStore((state) => state.marks);
}

/** Whether a day is excused, as the tracking store answers it, but redrawn when that changes. */
export function useIsExemptDay(): (day: PrayerDay) => boolean {
  const periods = useExemptPeriods();
  const { enabled } = useExemptionSettings();
  return useCallback((day) => enabled && isDayExempt(day, periods), [enabled, periods]);
}

/** Where a day stands in its Ramadan, by the calendar and the days the person set. */
export function useRamadanStanding(day: PrayerDay): RamadanStanding {
  const calculation = useCalculationSettings();
  return useMemo(() => ramadanStanding(day, calculation), [day, calculation]);
}

/** "Monday, February 8", in the reader's language. */
export function useDayName(): (day: PrayerDay, style?: 'long' | 'weekday') => string {
  const { i18n } = useTranslation();
  const locale = i18n.language;
  return useCallback(
    (day, style = 'long') =>
      formatDate(
        parseDay(day),
        locale,
        style === 'weekday'
          ? { weekday: 'long' }
          : { weekday: 'long', day: 'numeric', month: 'long' }
      ),
    [locale]
  );
}

/**
 * Marks a fast, or clears it. Marking day 30 while nobody has said when Eid is *is* the answer: the
 * person fasted, so Eid is the next day.
 */
export function useToggleFast(): (day: PrayerDay) => boolean {
  const toggle = useRamadanStore((state) => state.toggle);
  const calculation = useCalculationSettings();
  const { setRamadanDates } = useSettingsActions();
  return useCallback(
    (day) => {
      const unmarked = useRamadanStore.getState().marks[day]?.fast === undefined;
      if (!toggle(day, 'fast', errorHaptic)) return false;
      const { unsure, year } = ramadanStanding(day, calculation);
      if (unsure && unmarked) setRamadanDates(year, { eid: addDays(day, 1) });
      return true;
    },
    [toggle, calculation, setRamadanDates]
  );
}

/** Marks every blank day as fasted. Excused days and days said not to be fasted stay as they are. */
export function useFastedAll(): (ramadan: RamadanOfYear, until: PrayerDay) => void {
  const toggle = useRamadanStore((state) => state.toggle);
  const isExemptDay = useIsExemptDay();
  return useCallback(
    (ramadan, until) => {
      for (const { day } of fastDays(ramadan, until)) {
        const { marks } = useRamadanStore.getState();
        if (marks[day]?.fast === undefined && !isExemptDay(day)) toggle(day, 'fast', errorHaptic);
      }
    },
    [toggle, isExemptDay]
  );
}
