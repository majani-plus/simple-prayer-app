/**
 * Ramadan mode (D220): which days are fasting days, and what the Ramadan card says at an instant.
 *
 * **There is no new day-boundary logic here.** A prayer day runs Fajr → next Fajr and a fast also
 * starts at Fajr, so the fast of prayer day D is simply D's. The night *before* a fast belongs to
 * the previous prayer day, which gives two derived facts:
 *
 * - `fasting` — D is in Ramadan. Covers the iftar time and the fast's own seal.
 * - `fastingTomorrow` — D + 1 is in Ramadan. Covers suhoor and Taraweeh. True on the last evening
 *   of Sha'ban, when Taraweeh starts; false on the last evening of Ramadan, which is Eid eve.
 *
 * "In Ramadan" is the Hijri date the app already shows, the user's ±2 day shift included, so there
 * is one thing to correct when a local announcement differs. Iftar is the day's Maghrib and the end
 * of suhoor is the next day's Fajr: nothing is computed that the timeline does not already hold.
 *
 * Pure TypeScript, no clock reads.
 */

import { addDays } from './dates';
import { isRamadan } from './hijri';
import type { PrayerDay, RamadanMode } from './types';

/** The two facts a prayer day carries about Ramadan. */
export interface RamadanDay {
  /** The day itself is a fasting day. */
  fasting: boolean;
  /** The next day is a fasting day. */
  fastingTomorrow: boolean;
}

/** An ordinary day; also every day while the mode is off. */
export const NOT_RAMADAN: RamadanDay = Object.freeze({ fasting: false, fastingTomorrow: false });

/**
 * @param day - Prayer day (`YYYY-MM-DD`).
 * @param hijriOffset - The user's Hijri date shift, in days.
 * @param mode - `'off'` answers {@link NOT_RAMADAN} for every day.
 * @returns What the day has to do with Ramadan.
 */
export function ramadanDay(day: PrayerDay, hijriOffset: number, mode: RamadanMode): RamadanDay {
  if (mode === 'off') return NOT_RAMADAN;
  const fasting = isRamadan(day, hijriOffset);
  const fastingTomorrow = isRamadan(addDays(day, 1), hijriOffset);
  return fasting || fastingTomorrow ? { fasting, fastingTomorrow } : NOT_RAMADAN;
}

/** The instants of a prayer day the card needs. */
export interface RamadanTimes {
  maghrib: Date;
  isha: Date;
  /** The next day's Fajr, or `null` when it cannot be computed. */
  nextFajr: Date | null;
}

/** What the Ramadan card shows. */
export interface RamadanMoment {
  /** Which time the card names. */
  meal: 'iftar' | 'suhoor';
  at: Date;
  /** Whether `at` is still ahead, so a countdown makes sense. */
  counting: boolean;
  /** Whether the fast's seal is offered: any time on a fasting day. */
  fast: boolean;
  /** Whether the Taraweeh seal is offered: from Isha, on a night before a fast. */
  taraweeh: boolean;
}

/**
 * @param ramadan - From {@link ramadanDay}.
 * @param times - The prayer day's instants.
 * @param now - Epoch ms.
 * @returns The card's content, or `null` when there is no card at this instant.
 */
export function ramadanMoment(
  ramadan: RamadanDay,
  times: RamadanTimes,
  now: number
): RamadanMoment | null {
  const { fasting, fastingTomorrow } = ramadan;
  if (now >= times.maghrib.getTime() && fastingTomorrow && times.nextFajr !== null) {
    return {
      meal: 'suhoor',
      at: times.nextFajr,
      counting: times.nextFajr.getTime() > now,
      fast: fasting,
      taraweeh: now >= times.isha.getTime(),
    };
  }
  // Fajr to Maghrib, and the last evening of all: the fast can still be marked until Fajr, but
  // there is no suhoor to name, so the card keeps the iftar time without a countdown.
  if (!fasting) return null;
  return {
    meal: 'iftar',
    at: times.maghrib,
    counting: times.maghrib.getTime() > now,
    fast: true,
    taraweeh: false,
  };
}
