/**
 * When Ramadan starts and ends (D229): the expected date, and the days the person sets.
 *
 * Nobody can compute the first day of Ramadan or the day of Eid for everybody: many countries
 * announce them the evening before. So the app has an *expected* date from its own calendar (the
 * ±2 day shift included), and for each Hijri year the person may set the real first day, the real
 * Eid day, or both, before or after it happened. A day that is set wins over the calendar; a day
 * that is not set falls back to it. Nothing here ever needs an answer.
 *
 * This is the one place that says which days are Ramadan. The header, History, the widgets, the
 * fasting counts and the Umm al-Qura Isha all go through {@link hijriDate} or {@link ramadanOf}.
 *
 * Pure TypeScript, no clock reads.
 */

import { addDays, diffDays, isValidDay } from './dates';
import { RAMADAN_MONTH, toHijri, type HijriDate } from './hijri';
import type { CalculationSettings, PrayerDay, RamadanDates, RamadanDatesByYear } from './types';

/** What decides a Hijri date: the shift, and the Ramadan days the person set. */
export type HijriSettings = Pick<CalculationSettings, 'hijriOffset' | 'ramadanDates'>;

/** The countdown starts this many days before the first fast. */
export const COUNTDOWN_DAYS = 14;

/** A lunar month is 29 or 30 days. The evening of day 29 is when the question is asked. */
export const SHORT_MONTH = 29;
export const LONG_MONTH = 30;

/** How far a set first day may be from the app's own calendar. Two for the shift, two to choose. */
const MAX_FIRST_DRIFT = 4;
/** Travelling between countries can make 28 or 31 fasts. The app allows it and never suggests it. */
const MIN_FASTS = 28;
const MAX_FASTS = 31;

/** One year's Ramadan, as the app understands it now. */
export interface RamadanOfYear {
  /** Hijri year. */
  year: number;
  /** The first fast. */
  first: PrayerDay;
  /** 1 Shawwal: the day after the last fast. */
  eid: PrayerDay;
  /** The calendar's own first day, whatever was set. */
  expectedFirst: PrayerDay;
  firstSet: boolean;
  eidSet: boolean;
}

/** The calendar's 1 Ramadan and 1 Shawwal by Hijri year, before any shift. */
const calendarYears = new Map<number, { first: PrayerDay; eid: PrayerDay }>();

/** 1 Ramadan 1448, the anchor the other years are found from. */
const ANCHOR = { year: 1448, first: '2027-02-08' };
const MEAN_YEAR_DAYS = 354.367;

function calendarYear(year: number): { first: PrayerDay; eid: PrayerDay } {
  const cached = calendarYears.get(year);
  if (cached !== undefined) return cached;
  // The estimate lands within a few days, so stepping to the exact day takes one or two moves.
  let first = addDays(ANCHOR.first, Math.round((year - ANCHOR.year) * MEAN_YEAR_DAYS));
  while (toHijri(first, 0).month < RAMADAN_MONTH) first = addDays(first, 1);
  while (toHijri(first, 0).month > RAMADAN_MONTH) first = addDays(first, -1);
  first = addDays(first, 1 - toHijri(first, 0).day);
  let eid = addDays(first, SHORT_MONTH);
  if (toHijri(eid, 0).month === RAMADAN_MONTH) eid = addDays(eid, 1);
  const found = { first, eid };
  calendarYears.set(year, found);
  return found;
}

/**
 * One year's Ramadan.
 *
 * With only the first day set, Eid stays where the calendar has it if that makes 29 or 30 fasts,
 * and moves by as little as it must otherwise.
 *
 * @param year - Hijri year.
 * @param hijri - The user's shift and set days.
 */
export function ramadanOf(year: number, hijri: HijriSettings): RamadanOfYear {
  const calendar = calendarYear(year);
  const expectedFirst = addDays(calendar.first, -hijri.hijriOffset);
  const expectedEid = addDays(calendar.eid, -hijri.hijriOffset);
  const set = hijri.ramadanDates?.[year];
  const first = set?.first ?? expectedFirst;
  const shortest = addDays(first, SHORT_MONTH);
  const longest = addDays(first, LONG_MONTH);
  const eid =
    set?.eid ?? (expectedEid < shortest ? shortest : expectedEid > longest ? longest : expectedEid);
  return {
    year,
    first,
    eid,
    expectedFirst,
    firstSet: set?.first !== undefined,
    eidSet: set?.eid !== undefined,
  };
}

/**
 * The Hijri date the app shows for a day: the calendar's, with Ramadan where the person put it.
 *
 * Moving Ramadan moves the month on each side of it too, so the day before the first fast is
 * always the end of Sha'ban and the day of Eid is always 1 Shawwal. Other months, and other
 * years, keep the calendar's dates.
 *
 * @throws RangeError on a malformed day, as {@link toHijri}.
 */
export function hijriDate(day: PrayerDay, hijri: HijriSettings): HijriDate {
  const calendar = toHijri(day, hijri.hijriOffset);
  const { year } = calendar;
  if (hijri.ramadanDates?.[year] === undefined) return calendar;

  const { first, eid, expectedFirst } = ramadanOf(year, hijri);
  if (day >= first && day < eid) {
    // A 31st fast is real for somebody who travelled, but no Hijri month has a 31st day.
    const number = Math.min(LONG_MONTH, diffDays(first, day) + 1);
    return { year, month: RAMADAN_MONTH, day: number };
  }
  const before = day < first;
  const calendarEid = addDays(calendarYear(year).eid, -hijri.hijriOffset);
  const moved = before ? diffDays(first, expectedFirst) : diffDays(eid, calendarEid);
  const shifted = toHijri(day, hijri.hijriOffset + moved);
  const neighbour = before ? RAMADAN_MONTH - 1 : RAMADAN_MONTH + 1;
  return shifted.month === neighbour ||
    calendar.month === neighbour ||
    calendar.month === RAMADAN_MONTH
    ? shifted
    : calendar;
}

/** Whether a day is one of Ramadan's fasts, by the dates as they stand. */
export function isRamadanDay(day: PrayerDay, hijri: HijriSettings): boolean {
  return hijriDate(day, hijri).month === RAMADAN_MONTH;
}

/**
 * Where a prayer day stands in relation to this Hijri year's Ramadan, and which question, if any,
 * the app may ask on it. What the clock adds (from Maghrib on, for the two evening questions) is
 * the caller's.
 */
export interface RamadanStanding extends RamadanOfYear {
  /** Which fast this day is, from 1. `null` outside Ramadan. */
  number: number | null;
  /** Days until the first fast while the countdown shows, 1 to {@link COUNTDOWN_DAYS}. */
  daysUntil: number | null;
  /** The evening before an expected first day nobody has confirmed. */
  asksStart: boolean;
  /** The evening of day 29 with no Eid day set. */
  asksEid: boolean;
  /**
   * Day 30 with no Eid day set. It may be the last fast or it may be Eid, and the app does not
   * claim either: the iftar time stays, and the question is asked again in the morning.
   */
  unsure: boolean;
  /** The Eid day, only when the person said so. The app never announces Eid by itself. */
  isEid: boolean;
}

/** @returns The day's {@link RamadanStanding} in the Hijri year it falls in. */
export function ramadanStanding(day: PrayerDay, hijri: HijriSettings): RamadanStanding {
  const ramadan = ramadanOf(toHijri(day, hijri.hijriOffset).year, hijri);
  const since = diffDays(ramadan.first, day);
  const unsure = !ramadan.eidSet && since === SHORT_MONTH;
  const inside = since >= 0 && (day < ramadan.eid || unsure);
  return {
    ...ramadan,
    number: inside ? since + 1 : null,
    daysUntil: since < 0 && since >= -COUNTDOWN_DAYS ? -since : null,
    asksStart: since === -1 && !ramadan.firstSet,
    asksEid: since === SHORT_MONTH - 1 && !ramadan.eidSet,
    unsure,
    isEid: ramadan.eidSet && day === ramadan.eid,
  };
}

/**
 * The year whose dates Settings offers: this Hijri year's Ramadan until a month after it ended,
 * then the next one.
 */
export function currentRamadanYear(day: PrayerDay, hijri: HijriSettings): number {
  const { year } = toHijri(day, hijri.hijriOffset);
  return diffDays(ramadanOf(year, hijri).eid, day) >= LONG_MONTH ? year + 1 : year;
}

// ---------------------------------------------------------------------------
// Setting the days
// ---------------------------------------------------------------------------

/** Whether a day can be this year's first fast at all. */
export function isPossibleFirst(year: number, day: PrayerDay): boolean {
  return Math.abs(diffDays(day, calendarYear(year).first)) <= MAX_FIRST_DRIFT;
}

/** Whether a day can be Eid after a Ramadan that started on `first`. */
export function isPossibleEid(first: PrayerDay, day: PrayerDay): boolean {
  const fasts = diffDays(first, day);
  return fasts >= MIN_FASTS && fasts <= MAX_FASTS;
}

/** The first days offered to choose from: the expected one, and two on each side. */
export function firstDayChoices(year: number, hijri: HijriSettings): PrayerDay[] {
  const { expectedFirst } = ramadanOf(year, hijri);
  return [-2, -1, 0, 1, 2].map((step) => addDays(expectedFirst, step));
}

/** The Eid days offered: after 28, 29, 30 or 31 fasts. */
export function eidChoices(year: number, hijri: HijriSettings): PrayerDay[] {
  const { first } = ramadanOf(year, hijri);
  return [MIN_FASTS, SHORT_MONTH, LONG_MONTH, MAX_FASTS].map((fasts) => addDays(first, fasts));
}

/**
 * One year's days after a change. `null` clears a day back to the calendar's.
 *
 * An Eid day that no longer fits the first day is dropped rather than kept wrong: the app then
 * goes by the calendar again, and asks on day 29 as usual.
 *
 * @returns A new table. An impossible day changes nothing.
 */
export function withRamadanDates(
  hijri: HijriSettings,
  year: number,
  change: { first?: PrayerDay | null; eid?: PrayerDay | null }
): RamadanDatesByYear {
  const { [year]: current = {}, ...others } = hijri.ramadanDates ?? {};
  const pick = (key: 'first' | 'eid') =>
    change[key] === undefined ? current[key] : (change[key] ?? undefined);

  let first = pick('first');
  if (first !== undefined && !isPossibleFirst(year, first)) first = current.first;
  const start = first ?? ramadanOf(year, { hijriOffset: hijri.hijriOffset }).first;
  let eid = pick('eid');
  if (eid !== undefined && !isPossibleEid(start, eid)) {
    eid = current.eid !== undefined && isPossibleEid(start, current.eid) ? current.eid : undefined;
  }
  // The Eid day was chosen against a first day, so keep that one from moving under it later.
  if (eid !== undefined) first = start;

  const next: RamadanDates = {
    ...(first === undefined ? {} : { first }),
    ...(eid === undefined ? {} : { eid }),
  };
  return Object.keys(next).length === 0 ? others : { ...others, [year]: next };
}

/** Rebuilds the table from untrusted storage, keeping only days that could be true. */
export function sanitizeRamadanDates(input: unknown): RamadanDatesByYear {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return {};
  const clean: Record<number, RamadanDates> = {};
  for (const [key, value] of Object.entries(input)) {
    const year = Number(key);
    if (!Number.isInteger(year) || year < 1440 || year > 1600) continue;
    if (typeof value !== 'object' || value === null) continue;
    const { first, eid } = value as { first?: unknown; eid?: unknown };
    if (!isValidDay(first) || !isPossibleFirst(year, first)) continue;
    clean[year] = isValidDay(eid) && isPossibleEid(first, eid) ? { first, eid } : { first };
  }
  return clean;
}
