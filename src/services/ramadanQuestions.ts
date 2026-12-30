/**
 * How the two Ramadan questions (D229, `domain/ramadanQuestions`) look as notifications.
 *
 * They are not prayer reminders, so they stay out of the plan and its payload, exactly as the
 * ongoing notification does: an identifier says everything the request depends on, and a request
 * whose identifier is no longer wanted is taken away.
 *
 * Their buttons open the app, unlike "I prayed". The answer changes dates that the times, the
 * widgets and the schedule all depend on, so the app has to run anyway, and Today then shows it.
 */

import { isValidDay, parseDay } from '../domain/dates';
import type { RamadanQuestion } from '../domain/ramadanQuestions';
import type { RamadanDates } from '../domain/types';
import { SHORT_MONTH } from '../domain/ramadanDates';
import { formatDate, formatNumber } from '../i18n/numerals';

export const RAMADAN_QUESTION_PREFIX = 'ramadan-question';
export const RAMADAN_CHANNEL_ID = 'ramadan-dates';
export const RAMADAN_START_CATEGORY_ID = 'ramadan-start';
export const RAMADAN_EID_CATEGORY_ID = 'ramadan-eid';
export const RAMADAN_YES_ACTION = 'ramadan-yes';
export const RAMADAN_NO_ACTION = 'ramadan-no';

type Translate = (key: string, params?: Record<string, unknown>) => string;

export interface RamadanQuestionData extends Record<string, unknown> {
  url: string;
  fireAt: number;
  expiresAt: number;
  year: number;
  yes: RamadanDates;
  no: RamadanDates;
  /** Never present; declared so the adapter can read the field off every payload shape. */
  pauseAudio?: undefined;
}

/** A date chosen on a question's button. */
export interface RamadanAnswer {
  year: number;
  dates: RamadanDates;
}

export function isRamadanQuestionId(identifier: string | null | undefined): boolean {
  return identifier?.startsWith(`${RAMADAN_QUESTION_PREFIX}:`) === true;
}

/** Everything the request's words, time and answers depend on. */
export function ramadanQuestionId(question: RamadanQuestion, locale: string): string {
  const minute = Math.round(question.at.getTime() / 60_000);
  return [RAMADAN_QUESTION_PREFIX, question.kind, question.day, minute, locale].join(':');
}

export function ramadanQuestionContent(
  question: RamadanQuestion,
  translate: Translate,
  locale: string
): { title: string; body: string; categoryId: string } {
  if (question.kind === 'eid') {
    return {
      title: translate('notifications.ramadan.eidTitle'),
      body: translate('notifications.ramadan.eidBody', {
        short: formatNumber(SHORT_MONTH, locale),
      }),
      categoryId: RAMADAN_EID_CATEGORY_ID,
    };
  }
  const expected = question.answers.yes.first ?? question.day;
  return {
    title: translate('notifications.ramadan.startTitle'),
    body: translate('notifications.ramadan.startBody', {
      date: formatDate(parseDay(expected), locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    }),
    categoryId: RAMADAN_START_CATEGORY_ID,
  };
}

/** The two pairs of buttons, in the current language. */
export function ramadanCategories(translate: Translate) {
  const pair = (id: string, yes: string, no: string) => ({
    id,
    actions: [
      { identifier: RAMADAN_YES_ACTION, title: translate(yes), opensApp: true },
      { identifier: RAMADAN_NO_ACTION, title: translate(no), opensApp: true },
    ],
  });
  return [
    pair(RAMADAN_START_CATEGORY_ID, 'ramadan.ask.yesTomorrow', 'ramadan.ask.notYet'),
    pair(RAMADAN_EID_CATEGORY_ID, 'ramadan.ask.yesEid', 'ramadan.ask.oneMore'),
  ];
}

/** The answer a button press carries, or `null` for any other press or a payload we cannot read. */
export function parseRamadanAnswer(action: string, data: unknown): RamadanAnswer | null {
  const choice = action === RAMADAN_YES_ACTION ? 'yes' : action === RAMADAN_NO_ACTION ? 'no' : null;
  if (choice === null || data === null || typeof data !== 'object') return null;
  const { year, [choice]: dates } = data as Record<string, unknown>;
  if (typeof year !== 'number' || dates === null || typeof dates !== 'object') return null;
  const { first, eid } = dates as Record<string, unknown>;
  if (isValidDay(first)) return { year, dates: { first } };
  if (isValidDay(eid)) return { year, dates: { eid } };
  return null;
}
