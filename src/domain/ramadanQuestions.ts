/**
 * The two notifications a year about Ramadan's dates (D229): "Does Ramadan start tomorrow?" on the
 * evening before the expected first day, and "Is tomorrow Eid?" on the evening of day 29.
 *
 * They are the card's own two questions, so {@link ramadanStanding} decides both: a date that is
 * already set asks nothing. Each answer is a date rather than a word, so an answer given the next
 * morning still means the day it was asked about.
 *
 * Pure TypeScript, no clock reads.
 */

import { addDays } from './dates';
import { ramadanStanding, type HijriSettings } from './ramadanDates';
import {
  PRAYERS,
  type DayTimes,
  type PrayerDay,
  type RamadanDates,
  type RamadanMode,
  type ReminderSettings,
} from './types';

/**
 * How long after Maghrib the question arrives. Countries announce the moon in the first hour or so
 * after sunset, and it keeps clear of iftar and of Maghrib's own reminder.
 */
export const QUESTION_AFTER_MAGHRIB_MINUTES = 60;

export interface RamadanQuestion {
  kind: 'start' | 'eid';
  /** The prayer day whose evening it is asked on. */
  day: PrayerDay;
  /** Hijri year the answer belongs to. */
  year: number;
  at: Date;
  /** The next Fajr: Today asks in its own words from then on. */
  expiresAt: Date;
  /** What each button sets. */
  answers: { yes: RamadanDates; no: RamadanDates };
}

export interface RamadanQuestionInput {
  now: Date;
  /** Consecutive prayer days, as the notification plan has them. */
  days: readonly DayTimes[];
  hijri: HijriSettings;
  mode: RamadanMode;
  reminders: ReminderSettings;
  exemptDays: ReadonlySet<PrayerDay>;
  reminderKeptDays?: ReadonlySet<PrayerDay>;
}

/**
 * The questions still open in the planned days, those already asked this evening included.
 *
 * None with Ramadan off, none for somebody who has every prayer-time reminder off, and none on an
 * excused day whose reminders were paused: those people asked this app to be quiet.
 */
export function ramadanQuestions({
  now,
  days,
  hijri,
  mode,
  reminders,
  exemptDays,
  reminderKeptDays,
}: RamadanQuestionInput): RamadanQuestion[] {
  if (mode === 'off' || !PRAYERS.some((prayer) => reminders[prayer].adhanEnabled)) return [];
  const questions: RamadanQuestion[] = [];
  days.forEach(({ day, times }, index) => {
    if (exemptDays.has(day) && reminderKeptDays?.has(day) !== true) return;
    const { asksStart, asksEid, year } = ramadanStanding(day, hijri);
    if (!asksStart && !asksEid) return;
    // The last planned day has no next Fajr yet. It is asked once the window has moved on.
    const nextFajr = days[index + 1]?.times.fajr;
    const at = new Date(times.maghrib.getTime() + QUESTION_AFTER_MAGHRIB_MINUTES * 60_000);
    // `!(a < b)` also refuses an unresolvable polar time.
    if (nextFajr === undefined || !(at < nextFajr) || !(now < nextFajr)) return;
    const date = asksStart ? 'first' : 'eid';
    questions.push({
      kind: asksStart ? 'start' : 'eid',
      day,
      year,
      at,
      expiresAt: nextFajr,
      answers: { yes: { [date]: addDays(day, 1) }, no: { [date]: addDays(day, 2) } },
    });
  });
  return questions;
}

/**
 * Whether an answer from a notification may still be stored: only while nobody has set that date.
 * The system can hand the same press over again on a later launch, and it must not undo a date the
 * person has changed since.
 */
export function isAnswerOpen(hijri: HijriSettings, year: number, answer: RamadanDates): boolean {
  const set = hijri.ramadanDates?.[year];
  return answer.eid === undefined ? set?.first === undefined : set?.eid === undefined;
}
