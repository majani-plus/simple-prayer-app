/**
 * Duha and Witr (D231): prayers a person can choose to see and mark beside the five.
 *
 * They are kept apart from `PRAYERS` on purpose. Nothing here is ever missed, late or owed, and no
 * streak, statistic or qada counter reads them: an unmarked one is only "not marked". The app calls
 * them by name and never "optional", because Witr is wajib in the Hanafi school.
 *
 * Pure TypeScript, no clock reads.
 */

import type { DayTimes, ExtraPrayer } from './types';

/**
 * Minutes from sunrise to Duha. The time begins once the sun is a spear's length up, which sources
 * put at 15 to 20 minutes, and the Turkish ones (TDV İslâm Ansiklopedisi) at 45 to 50. The later
 * figure of each is used, so the app never shows a time that somebody's calendar calls too early.
 */
export const DUHA_AFTER_SUNRISE_MINUTES = 20;
export const DUHA_AFTER_SUNRISE_MINUTES_TURKEY = 50;

/**
 * @param times - The day's computed times.
 * @returns When Duha begins, or `null` on a day too short to hold it before Dhuhr.
 */
export function duhaStart(times: DayTimes): Date | null {
  const minutes =
    times.method === 'turkey' ? DUHA_AFTER_SUNRISE_MINUTES_TURKEY : DUHA_AFTER_SUNRISE_MINUTES;
  const start = times.times.sunrise.getTime() + minutes * 60_000;
  return start < times.times.dhuhr.getTime() ? new Date(start) : null;
}

/**
 * @param times - The day's computed times.
 * @returns When an extra prayer can first be prayed. Witr opens with Isha.
 */
export function extraPrayerStart(prayer: ExtraPrayer, times: DayTimes): Date | null {
  return prayer === 'duha' ? duhaStart(times) : times.times.isha;
}
