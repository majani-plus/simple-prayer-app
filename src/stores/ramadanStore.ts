/**
 * Marked fasts and Taraweeh prayers (D220).
 *
 * A store of its own, apart from `trackingStore`, for the reason `ramadan_logs` is a table of its
 * own: a fast never touches streaks, stats or qada. Nothing here bumps the tracking revision those
 * are computed from, so that holds by construction. It also keeps the marks out of the widget
 * sync: a widget shows the iftar time, never whether somebody fasted.
 *
 * Writes follow the seal's pattern (D191): the cache changes at once, the SQL lands on the next
 * tick, and a failed write puts the cache back.
 */

import { create } from 'zustand';

import { getDb, type SyncDatabase } from '../db/client';
import * as queries from '../db/queries';
import { isFutureDay } from '../domain/dates';
import type { PrayerDay, RamadanKind } from '../domain/types';
import { getTrackingActions } from './trackingStore';

/** Which of the day's two seals are marked. */
export type RamadanMarks = Readonly<Partial<Record<RamadanKind, true>>>;

export interface RamadanStoreDeps {
  getDb: () => SyncDatabase;
  /** Whether the day can be marked at all: not in the future, not excused. */
  canMark: (day: PrayerDay) => boolean;
  now?: () => number;
  /** Runs the deferred write. Defaults to the next tick. */
  scheduleWrite?: (run: () => void) => void;
}

export interface RamadanStore {
  /** Cached marks by prayer day. A day that is absent has not been read yet. */
  marks: Readonly<Record<PrayerDay, RamadanMarks>>;
  /** Reads one day into the cache. */
  loadDay(day: PrayerDay): void;
  /**
   * Marks a seal, or clears it when it is already marked.
   *
   * @param onFailed - Called when the write failed and the cache was put back.
   * @returns `false` when the day cannot be marked and nothing changed.
   */
  toggle(day: PrayerDay, kind: RamadanKind, onFailed?: () => void): boolean;
}

const NONE: RamadanMarks = Object.freeze({});

export function createRamadanStore(deps: RamadanStoreDeps) {
  const now = deps.now ?? (() => Date.now());
  const scheduleWrite = deps.scheduleWrite ?? ((run: () => void) => setTimeout(run, 0));

  const read = (day: PrayerDay): RamadanMarks => {
    try {
      const marks: Partial<Record<RamadanKind, true>> = {};
      for (const log of queries.listRamadanLogs(deps.getDb(), day)) marks[log.kind] = true;
      return marks;
    } catch {
      // A database that cannot answer shows "not marked", never a crash.
      return NONE;
    }
  };

  return create<RamadanStore>()((set, get) => {
    const put = (day: PrayerDay, kind: RamadanKind, done: boolean) => {
      set((state) => {
        const { [kind]: _removed, ...rest } = state.marks[day] ?? NONE;
        return { marks: { ...state.marks, [day]: done ? { ...rest, [kind]: true } : rest } };
      });
    };

    return {
      marks: {},

      loadDay(day) {
        // Never over a cached day: a write may still be on its way to the database.
        if (get().marks[day] !== undefined) return;
        set((state) => ({ marks: { ...state.marks, [day]: read(day) } }));
      },

      toggle(day, kind, onFailed) {
        if (!deps.canMark(day)) return false;
        get().loadDay(day);
        const done = get().marks[day]?.[kind] !== true;
        const at = now();
        put(day, kind, done);
        scheduleWrite(() => {
          try {
            queries.setRamadanLog(deps.getDb(), day, kind, done, { now: at });
          } catch {
            put(day, kind, !done);
            onFailed?.();
          }
        });
        return true;
      },
    };
  });
}

/** The app's store, on the on-device database. Reads wait for the migrations, as tracking does. */
export const useRamadanStore = createRamadanStore({
  getDb,
  canMark: (day) => {
    const tracking = getTrackingActions();
    return !isFutureDay(day, tracking.todayDay()) && !tracking.isExemptDay(day);
  },
});
