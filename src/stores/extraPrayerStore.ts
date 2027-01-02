/**
 * Marked Duha and Witr prayers (D231).
 *
 * Apart from `trackingStore` for the same reason as `ramadanStore`: nothing here bumps the revision
 * that streaks, stats and qada are computed from, so a mark can never be counted by any of them.
 * Writes follow the seal's pattern (D191): the cache changes at once, the SQL lands on the next
 * tick, and a failed write puts the cache back.
 */

import { create } from 'zustand';

import { getDb, type SyncDatabase } from '../db/client';
import * as queries from '../db/queries';
import { isFutureDay } from '../domain/dates';
import type { ExtraPrayer, PrayerDay } from '../domain/types';
import { getTrackingActions } from './trackingStore';

/** What was prayed on one day. An absent prayer is not marked. */
export type ExtraPrayerMarks = Readonly<Partial<Record<ExtraPrayer, true>>>;

export interface ExtraPrayerStoreDeps {
  getDb: () => SyncDatabase;
  /** Whether the day can be marked at all: not in the future, not excused. */
  canMark: (day: PrayerDay) => boolean;
  /** Runs the deferred write. Defaults to the next tick. */
  scheduleWrite?: (run: () => void) => void;
}

export interface ExtraPrayerStore {
  /** Cached marks by prayer day. A day that is absent has not been read yet. */
  marks: Readonly<Record<PrayerDay, ExtraPrayerMarks>>;
  /** Reads one day into the cache. */
  loadDay(day: PrayerDay): void;
  /**
   * Marks a prayer, or clears its mark.
   *
   * @param onFailed - Called when the write failed and the cache was put back.
   * @returns `false` when the day cannot be marked and nothing changed.
   */
  toggle(day: PrayerDay, prayer: ExtraPrayer, onFailed?: () => void): boolean;
}

const NONE: ExtraPrayerMarks = Object.freeze({});

export function createExtraPrayerStore(deps: ExtraPrayerStoreDeps) {
  const scheduleWrite = deps.scheduleWrite ?? ((run: () => void) => setTimeout(run, 0));

  return create<ExtraPrayerStore>()((set, get) => {
    const put = (day: PrayerDay, prayer: ExtraPrayer, prayed: boolean) => {
      set((state) => {
        const { [prayer]: _removed, ...rest } = state.marks[day] ?? NONE;
        return {
          marks: { ...state.marks, [day]: prayed ? { ...rest, [prayer]: true as const } : rest },
        };
      });
    };

    return {
      marks: {},

      loadDay(day) {
        // Never over a cached day: a write may still be on its way to the database.
        if (get().marks[day] !== undefined) return;
        let marks: ExtraPrayerMarks = NONE;
        try {
          marks = Object.fromEntries(
            queries.listExtraPrayerLogs(deps.getDb(), day).map((log) => [log.prayer, true as const])
          );
        } catch {
          // A database that cannot answer shows "not marked", never a crash.
        }
        set((state) => ({ marks: { ...state.marks, [day]: marks } }));
      },

      toggle(day, prayer, onFailed) {
        if (!deps.canMark(day)) return false;
        get().loadDay(day);
        const prayed = get().marks[day]?.[prayer] !== true;
        const now = Date.now();
        put(day, prayer, prayed);
        scheduleWrite(() => {
          try {
            queries.setExtraPrayerLog(deps.getDb(), day, prayer, prayed, { now });
          } catch {
            put(day, prayer, !prayed);
            onFailed?.();
          }
        });
        return true;
      },
    };
  });
}

/** The app's store, on the on-device database. Reads wait for the migrations, as tracking does. */
export const useExtraPrayerStore = createExtraPrayerStore({
  getDb,
  canMark: (day) => {
    const tracking = getTrackingActions();
    return !isFutureDay(day, tracking.todayDay()) && !tracking.isExemptDay(day);
  },
});
