/**
 * Ramadan mode (D220, D229, D230): what Today's list and the Ramadan card hold at an instant, and
 * what the marks add up to.
 *
 * **There is no new day-boundary logic here.** A prayer day runs Fajr → next Fajr and a fast also
 * starts at Fajr, so the fast of prayer day D is simply D's. The night *before* a fast belongs to
 * the previous prayer day, which gives two derived facts:
 *
 * - `fasting`: D may be fasted. Covers the iftar time and the fast's own seal.
 * - `fastingTomorrow`: D + 1 may be fasted. Covers suhoor and Taraweeh.
 *
 * Which days are Ramadan is `domain/ramadanDates`: the calendar's, unless the person set them.
 * Iftar is the day's Maghrib and the end of suhoor is the next day's Fajr: nothing is computed that
 * the timeline does not already hold.
 *
 * Pure TypeScript, no clock reads.
 */

import { addDays, daysBetween, diffDays } from './dates';
import { expandExemptDays } from './exemptions';
import { RAMADAN_MONTH } from './hijri';
import {
  hijriDate,
  LONG_MONTH,
  ramadanStanding,
  type HijriSettings,
  type RamadanOfYear,
  type RamadanStanding,
} from './ramadanDates';
import type {
  ExemptPeriod,
  PrayerDay,
  RamadanKind,
  RamadanMode,
  RamadanOffer,
  RamadanStatus,
} from './types';

/** The two facts a prayer day carries about Ramadan. */
export interface RamadanDay {
  /** The day itself may be a fasting day. */
  fasting: boolean;
  /** The next day may be a fasting day. */
  fastingTomorrow: boolean;
}

/** An ordinary day; also every day while the mode is off. */
export const NOT_RAMADAN: RamadanDay = Object.freeze({ fasting: false, fastingTomorrow: false });

/**
 * What a widget needs to know. A day 30 nobody has answered for counts as a fast: a widget cannot
 * ask, and somebody who is fasting needs the iftar time more than somebody at Eid minds seeing it.
 *
 * @param day - Prayer day (`YYYY-MM-DD`), today or later.
 * @param mode - `'off'` answers {@link NOT_RAMADAN} for every day.
 */
export function ramadanDay(day: PrayerDay, hijri: HijriSettings, mode: RamadanMode): RamadanDay {
  if (mode === 'off') return NOT_RAMADAN;
  const fasting = ramadanStanding(day, hijri).number !== null;
  const fastingTomorrow = ramadanStanding(addDays(day, 1), hijri).number !== null;
  return fasting || fastingTomorrow ? { fasting, fastingTomorrow } : NOT_RAMADAN;
}

/** The instants of a prayer day that Ramadan needs. */
export interface RamadanTimes {
  maghrib: Date;
  isha: Date;
  /** The next day's Fajr, or `null` when it cannot be computed. */
  nextFajr: Date | null;
}

/** What Ramadan adds to the day's list of prayers, each in its own place in time (D230). */
export interface RamadanRows {
  /** Just above Maghrib, on a day that may be a fast. */
  iftar: {
    at: Date;
    /** From iftar until the next Fajr the row asks about the fast; before it, there is no answer. */
    asks: boolean;
    /** Day 30 with no Eid day set: the time is for whoever is fasting. */
    ifFasting: boolean;
  } | null;
  /** Under Isha once it has started, on a night before a fast. */
  taraweeh: boolean;
  /** The last line of the list, from Maghrib, on a night before a fast. */
  suhoorEnds: Date | null;
}

/** Whether `standing`'s day is the last fast, as far as the dates say. */
function isLastFast({ number, first, eid }: RamadanStanding): boolean {
  return number !== null && addDays(first, number) >= eid;
}

/**
 * The rows Ramadan adds to Today's list.
 *
 * On the evening of day 29 with no Eid day set the night's two rows wait for the answer: nobody
 * knows yet whether tomorrow is a fast.
 *
 * @param now - Epoch ms.
 */
export function ramadanRows(
  standing: RamadanStanding,
  times: RamadanTimes,
  now: number
): RamadanRows {
  const { number, daysUntil, isEid, unsure, asksEid } = standing;
  const evening = now >= times.maghrib.getTime();
  const fastTomorrow =
    daysUntil === 1 || (number !== null && !unsure && !asksEid && !isLastFast(standing));
  const night = evening && fastTomorrow;
  return {
    iftar:
      number === null || isEid ? null : { at: times.maghrib, asks: evening, ifFasting: unsure },
    taraweeh: night && now >= times.isha.getTime(),
    suhoorEnds: night ? times.nextFajr : null,
  };
}

/** What the Ramadan card says. The times and the marks are in the list ({@link ramadanRows}). */
export type RamadanMoment =
  /**
   * The two weeks before: how long to go, and a way to set the date. `asks` on the evening before
   * an expected first day: "Does Ramadan start tomorrow?"
   */
  | { kind: 'countdown'; days: number; asks: boolean }
  /**
   * One quiet line with a way to change the date: the first three days of a date nobody confirmed,
   * and the evening after "Yes, Eid", so that a wrong tap can be taken back.
   */
  | { kind: 'note'; note: 'expected' | 'eidTomorrow' }
  /** The evening of day 29 with no Eid day set: "Is tomorrow Eid?" */
  | { kind: 'ended'; suhoorEnds: Date | null }
  /** Day 30 with no Eid day set: "Is today Eid?" */
  | { kind: 'unsure' }
  /** Eid, for one day, because the person said so. */
  | { kind: 'eid'; canStillFast: boolean };

/** The expected date is named on the card for this many days. */
const EXPECTED_NOTE_DAYS = 3;

/**
 * @param standing - The day, from {@link ramadanStanding}.
 * @param times - The prayer day's instants.
 * @param now - Epoch ms.
 * @returns The card's content, or `null` when there is nothing to say or ask, as on most fasts.
 */
export function ramadanMoment(
  standing: RamadanStanding,
  times: RamadanTimes,
  now: number
): RamadanMoment | null {
  const { number, daysUntil } = standing;
  const evening = now >= times.maghrib.getTime();

  if (standing.isEid) {
    const fasts = diffDays(standing.first, standing.eid);
    return { kind: 'eid', canStillFast: fasts < LONG_MONTH };
  }
  if (standing.unsure) return { kind: 'unsure' };
  if (evening && standing.asksEid) return { kind: 'ended', suhoorEnds: times.nextFajr };
  if (daysUntil !== null) {
    return { kind: 'countdown', days: daysUntil, asks: evening && standing.asksStart };
  }
  if (number === null) return null;
  if (evening && standing.eidSet && isLastFast(standing)) {
    return { kind: 'note', note: 'eidTomorrow' };
  }
  return !standing.firstSet && number <= EXPECTED_NOTE_DAYS
    ? { kind: 'note', note: 'expected' }
    : null;
}

// ---------------------------------------------------------------------------
// Filling in fasts (D229)
// ---------------------------------------------------------------------------

/** One day of a Ramadan, for the grids that fill in several at once. */
export interface FastDay {
  day: PrayerDay;
  /** Which fast it is, from 1. */
  number: number;
}

/** Every fast of a Ramadan, up to `until` when given. */
export function fastDays(ramadan: RamadanOfYear, until?: PrayerDay): FastDay[] {
  const last = addDays(ramadan.eid, -1);
  return daysBetween(ramadan.first, until !== undefined && until < last ? until : last).map(
    (day, index) => ({ day, number: index + 1 })
  );
}

export interface RamadanOfferInput {
  standing: RamadanStanding;
  today: PrayerDay;
  /** Every stored mark, by prayer day. */
  marks: Readonly<Record<PrayerDay, RamadanDayMarks>>;
  isExempt: (day: PrayerDay) => boolean;
  /** The Hijri year each offer was last answered in. */
  seen: Readonly<Record<RamadanOffer, number>>;
  /** Whether anything at all was marked before this Ramadan. */
  marksThings: boolean;
}

/** No offer in the first days: the expected-date line is there, and yesterday has its own card. */
const OFFER_FROM_DAY = 4;

/**
 * The one-time offer to fill in fasts, if there is one. It is only ever for somebody who marks
 * things in this app: a person who opens it for the prayer times is never asked about days.
 *
 * @returns `during`: back in the middle of Ramadan with several days unmarked. `after`: Ramadan is
 * over, some fasts were marked and some were not. `null` otherwise.
 */
export function ramadanOffer({
  standing,
  today,
  marks,
  isExempt,
  seen,
  marksThings,
}: RamadanOfferInput):
  { kind: 'during'; from: number; to: number } | { kind: 'after'; fasted: number } | null {
  const { number, year } = standing;
  const unmarked = (days: FastDay[]) =>
    days.filter(({ day }) => marks[day]?.fast === undefined && !isExempt(day));

  if (number !== null) {
    if (number < OFFER_FROM_DAY || standing.unsure || !marksThings || seen.during >= year)
      return null;
    const missing = unmarked(fastDays(standing, addDays(today, -1)));
    // One day alone is the yesterday card's, or somebody's own choice.
    if (missing.length < 2) return null;
    return { kind: 'during', from: missing[0].number, to: missing[missing.length - 1].number };
  }
  // From the day after Eid until the end of Shawwal. An Eid day nobody set is just another day.
  const sinceEid = diffDays(standing.eid, today);
  if (sinceEid < (standing.eidSet ? 1 : 0) || sinceEid >= LONG_MONTH) return null;
  if (seen.after >= year) return null;
  const days = fastDays(standing);
  const fasted = days.filter(({ day }) => marks[day]?.fast === 'done').length;
  if (fasted === 0 || unmarked(days).length === 0) return null;
  return { kind: 'after', fasted };
}

// ---------------------------------------------------------------------------
// Days fasted, and fasts to make up (D223)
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
  hijri: HijriSettings;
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
 * @returns The totals. Days that are not Ramadan by the dates as they stand are left out, as they
 * are everywhere else.
 */
export function fastingSummary({
  marks,
  periods,
  exemptionEnabled,
  hijri: settings,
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
    const hijri = hijriDate(day, settings);
    if (hijri.month !== RAMADAN_MONTH) continue;
    inYear(hijri.year);
    owed += 1;
  }

  for (const [day, { fast, taraweeh }] of Object.entries(marks)) {
    if (fast !== undefined && !excused.has(day)) {
      const hijri = hijriDate(day, settings);
      if (hijri.month === RAMADAN_MONTH) {
        const year = inYear(hijri.year);
        if (fast === 'done') year.fasted += 1;
        if (fast === 'owed') owed += 1;
      }
    }
    if (taraweeh !== undefined) {
      // Taraweeh is prayed the night before its fast, so it belongs to the next day's month.
      const hijri = hijriDate(addDays(day, 1), settings);
      if (hijri.month === RAMADAN_MONTH) inYear(hijri.year).taraweeh += 1;
    }
  }

  const year = years.size === 0 ? null : Math.max(...years.keys());
  const latest = year === null ? undefined : years.get(year);
  return { year, fasted: latest?.fasted ?? 0, taraweeh: latest?.taraweeh ?? 0, owed };
}
