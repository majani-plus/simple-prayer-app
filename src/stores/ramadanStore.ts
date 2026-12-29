/**
 * Marked fasts and Taraweeh prayers (D220), and the fasts to make up (D223).
 *
 * A store of its own, apart from `trackingStore`, for the reason `ramadan_logs` is a table of its
 * own: a fast never touches streaks, stats or qada. Nothing here bumps the tracking revision those
 * are computed from, so that holds by construction. It also keeps the marks out of the widget
 * sync: a widget shows the iftar time, never whether somebody fasted.
 *
 * How many fasts are owed is worked out from the marks and the excused days (`fastingSummary`), so
 * correcting either corrects the number. Only what a person adds or makes up by hand is stored, as
 * events in the qada audit trail, and `owedAdjust` is their sum.
 *
 * Writes follow the seal's pattern (D191): the cache changes at once, the SQL lands on the next
 * tick, and a failed write puts the cache back.
 */

import { create } from 'zustand';

import { getDb, type SyncDatabase } from '../db/client';
import * as queries from '../db/queries';
import { isFutureDay } from '../domain/dates';
import type { RamadanDayMarks } from '../domain/ramadan';
import type { PrayerDay, QadaEventType, RamadanKind, RamadanStatus } from '../domain/types';
import { getTrackingActions } from './trackingStore';

/** What the day's two seals say. */
export type RamadanMarks = RamadanDayMarks;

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
  /** Fasts added by hand less fasts made up. `null` until {@link loadAll} has read them. */
  owedAdjust: number | null;
  /** Reads one day into the cache. */
  loadDay(day: PrayerDay): void;
  /** Reads every mark and the stored adjustments, once. A failed read is tried again next time. */
  loadAll(): void;
  /**
   * Marks a seal as done, or clears whatever mark it has.
   *
   * @param onFailed - Called when the write failed and the cache was put back.
   * @returns `false` when the day cannot be marked and nothing changed.
   */
  toggle(day: PrayerDay, kind: RamadanKind, onFailed?: () => void): boolean;
  /** Marks a day as not fasted: `owed` to make it up later, `notOwed` when there is no need to. */
  markNotFasting(day: PrayerDay, status: 'owed' | 'notOwed', onFailed?: () => void): boolean;
  /** Fasts made up (negative), or more to make up (positive). */
  adjustOwed(delta: number, onFailed?: () => void): void;
}

const NONE: RamadanMarks = Object.freeze({});
const FAST_EVENTS: readonly QadaEventType[] = ['fastTick', 'fastAdd'];

export function createRamadanStore(deps: RamadanStoreDeps) {
  const now = deps.now ?? (() => Date.now());
  const scheduleWrite = deps.scheduleWrite ?? ((run: () => void) => setTimeout(run, 0));

  const read = (day?: PrayerDay): Record<PrayerDay, RamadanMarks> => {
    const days: Record<PrayerDay, RamadanMarks> = {};
    for (const log of queries.listRamadanLogs(deps.getDb(), day)) {
      days[log.day] = { ...days[log.day], [log.kind]: log.status };
    }
    return days;
  };

  return create<RamadanStore>()((set, get) => {
    const put = (day: PrayerDay, kind: RamadanKind, status: RamadanStatus | undefined) => {
      set((state) => {
        const { [kind]: _removed, ...rest } = state.marks[day] ?? NONE;
        return {
          marks: {
            ...state.marks,
            [day]: status === undefined ? rest : { ...rest, [kind]: status },
          },
        };
      });
    };

    const write = (
      day: PrayerDay,
      kind: RamadanKind,
      next: (current: RamadanStatus | undefined) => RamadanStatus | undefined,
      onFailed?: () => void
    ): boolean => {
      if (!deps.canMark(day)) return false;
      get().loadDay(day);
      const before = get().marks[day]?.[kind];
      const status = next(before);
      const at = now();
      put(day, kind, status);
      scheduleWrite(() => {
        try {
          queries.setRamadanLog(deps.getDb(), day, kind, status ?? null, { now: at });
        } catch {
          put(day, kind, before);
          onFailed?.();
        }
      });
      return true;
    };

    return {
      marks: {},
      owedAdjust: null,

      loadDay(day) {
        // Never over a cached day: a write may still be on its way to the database.
        if (get().marks[day] !== undefined) return;
        let marks = NONE;
        try {
          marks = read(day)[day] ?? NONE;
        } catch {
          // A database that cannot answer shows "not marked", never a crash.
        }
        set((state) => ({ marks: { ...state.marks, [day]: marks } }));
      },

      loadAll() {
        if (get().owedAdjust !== null) return;
        try {
          const stored = read();
          const owedAdjust = queries
            .listQadaEvents(deps.getDb(), { types: FAST_EVENTS })
            .reduce((sum, event) => sum + event.delta, 0);
          // The cache wins, for the same reason as in `loadDay`.
          set((state) => ({ marks: { ...stored, ...state.marks }, owedAdjust }));
        } catch {
          // Left unread: the count is not shown rather than shown wrong.
        }
      },

      toggle: (day, kind, onFailed) =>
        write(day, kind, (current) => (current === undefined ? 'done' : undefined), onFailed),

      markNotFasting: (day, status, onFailed) => write(day, 'fast', () => status, onFailed),

      adjustOwed(delta, onFailed) {
        const move = (by: number) =>
          set((state) => ({
            owedAdjust: state.owedAdjust === null ? null : state.owedAdjust + by,
          }));
        if (get().owedAdjust === null) return;
        const at = now();
        move(delta);
        scheduleWrite(() => {
          try {
            queries.appendQadaEvent(deps.getDb(), {
              type: delta < 0 ? 'fastTick' : 'fastAdd',
              prayer: null,
              delta,
              at,
            });
          } catch {
            move(-delta);
            onFailed?.();
          }
        });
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
