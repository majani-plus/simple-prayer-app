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
import { expandExemptDays } from './exemptions';
import { isRamadan, RAMADAN_MONTH, toHijri } from './hijri';
import type { ExemptPeriod, PrayerDay, RamadanKind, RamadanMode, RamadanStatus } from './types';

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

// ---------------------------------------------------------------------------
// Days fasted, and fasts to make up (D224)
// ---------------------------------------------------------------------------

/**
 * Excused days before this are never turned into fasts to make up. The app began counting with
 * Ramadan 1448 (February 2027), and somebody whose older records it can see may have made those
 * fasts up long ago. They can add any that are left by hand.
 */
export const FASTS_COUNTED_FROM: PrayerDay = '2027-01-01';

/** The marks of one day, as the store caches them. */
export type RamadanDayMarks = Readonly<Partial<Record<RamadanKind, RamadanStatus>>>;

export interface FastingInput {
  /** Every stored mark, by prayer day. */
  marks: Readonly<Record<PrayerDay, RamadanDayMarks>>;
  /** Every recorded excused period, whether or not the feature is switched on now. */
  periods: ExemptPeriod[];
  /** Whether excused days are switched on. Off, a day's own mark is believed over a period. */
  exemptionEnabled: boolean;
  hijriOffset: number;
  today: PrayerDay;
}

/** What the marks add up to. */
export interface FastingSummary {
  /** The latest Hijri year with anything in it, or `null` when there is nothing at all. */
  year: number | null;
  /** Days fasted in that year's Ramadan. */
  fasted: number;
  /** Nights of Taraweeh in that year's Ramadan. */
  taraweeh: number;
  /** Fasts to make up from every Ramadan, before what was added or made up by hand. */
  owed: number;
}

/**
 * Counts the fasts. A fast is owed for two reasons only: the person marked the day as one to make
 * up, or it was an excused day, whose prayers are lifted but whose fast is not. **A day with no
 * mark is never owed**: not marking says nothing about not fasting.
 *
 * An excused day wins over a mark on it, because bleeding that begins before Maghrib ends that
 * day's fast.
 *
 * @returns The totals. Days that are not Ramadan by the current Hijri shift are left out, as they
 * are everywhere else.
 */
export function fastingSummary({
  marks,
  periods,
  exemptionEnabled,
  hijriOffset,
  today,
}: FastingInput): FastingSummary {
  const years = new Map<number, { fasted: number; taraweeh: number }>();
  const inYear = (year: number) => {
    const found = years.get(year) ?? { fasted: 0, taraweeh: 0 };
    years.set(year, found);
    return found;
  };
  let owed = 0;

  const excused = expandExemptDays(periods, FASTS_COUNTED_FROM, today);
  for (const day of excused) {
    if (!exemptionEnabled && marks[day]?.fast !== undefined) {
      excused.delete(day);
      continue;
    }
    const hijri = toHijri(day, hijriOffset);
    if (hijri.month !== RAMADAN_MONTH) continue;
    inYear(hijri.year);
    owed += 1;
  }

  for (const [day, { fast, taraweeh }] of Object.entries(marks)) {
    if (fast !== undefined && !excused.has(day)) {
      const hijri = toHijri(day, hijriOffset);
      if (hijri.month === RAMADAN_MONTH) {
        const year = inYear(hijri.year);
        if (fast === 'done') year.fasted += 1;
        if (fast === 'owed') owed += 1;
      }
    }
    if (taraweeh !== undefined) {
      // Taraweeh is prayed the night before its fast, so it belongs to the next day's month.
      const hijri = toHijri(addDays(day, 1), hijriOffset);
      if (hijri.month === RAMADAN_MONTH) inYear(hijri.year).taraweeh += 1;
    }
  }

  const year = years.size === 0 ? null : Math.max(...years.keys());
  const latest = year === null ? undefined : years.get(year);
  return { year, fasted: latest?.fasted ?? 0, taraweeh: latest?.taraweeh ?? 0, owed };
}
