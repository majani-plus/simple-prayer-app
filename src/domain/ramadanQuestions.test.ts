import { addDays } from './dates';
import { isAnswerOpen, ramadanQuestions, type RamadanQuestionInput } from './ramadanQuestions';
import { PRAYERS, type DayTimes, type PrayerDay, type ReminderSettings } from './types';

const at = (day: PrayerDay, hour: number) =>
  new Date(`${day}T${String(hour).padStart(2, '0')}:00:00Z`);

function dayTimes(day: PrayerDay): DayTimes {
  const times = {
    fajr: at(day, 5),
    sunrise: at(day, 7),
    dhuhr: at(day, 12),
    asr: at(day, 15),
    maghrib: at(day, 17),
    isha: at(day, 19),
    middleOfTheNight: at(day, 23),
    lastThirdOfTheNight: at(addDays(day, 1), 1),
  };
  return { day, times, method: 'ummAlQura' } as DayTimes;
}

const reminders = (adhanEnabled: boolean): ReminderSettings =>
  Object.fromEntries(
    PRAYERS.map((prayer) => [
      prayer,
      {
        adhanEnabled,
        sound: 'system',
        preReminderEnabled: false,
        preReminderMinutes: 15,
        nudgeEnabled: true,
      },
    ])
  ) as ReminderSettings;

const ask = (today: PrayerDay, patch: Partial<RamadanQuestionInput> = {}) =>
  ramadanQuestions({
    now: at(today, 9),
    days: Array.from({ length: 5 }, (_, index) => dayTimes(addDays(today, index))),
    hijri: { hijriOffset: 0 },
    mode: 'auto',
    reminders: reminders(true),
    exemptDays: new Set(),
    ...patch,
  });

describe('ramadanQuestions', () => {
  it('asks an hour after Maghrib on the evening before, with a date behind each answer', () => {
    expect(ask('2027-02-05')).toEqual([
      {
        kind: 'start',
        day: '2027-02-07',
        year: 1448,
        at: at('2027-02-07', 18),
        expiresAt: at('2027-02-08', 5),
        answers: { yes: { first: '2027-02-08' }, no: { first: '2027-02-09' } },
      },
    ]);
  });

  it('asks about Eid on the evening of day 29', () => {
    expect(ask('2027-03-08')).toEqual([
      expect.objectContaining({
        kind: 'eid',
        day: '2027-03-08',
        answers: { yes: { eid: '2027-03-09' }, no: { eid: '2027-03-10' } },
      }),
    ]);
  });

  it('counts day 29 from the first day that was set', () => {
    const hijri = { hijriOffset: 0, ramadanDates: { 1448: { first: '2027-02-09' } } };
    expect(ask('2027-03-08', { hijri })[0].day).toBe('2027-03-09');
  });

  it('asks nothing once the date is set, and nothing on ordinary days', () => {
    const first = { hijriOffset: 0, ramadanDates: { 1448: { first: '2027-02-08' } } };
    expect(ask('2027-02-05', { hijri: first })).toEqual([]);
    const eid = {
      hijriOffset: 0,
      ramadanDates: { 1448: { first: '2027-02-08', eid: '2027-03-10' } },
    };
    expect(ask('2027-03-07', { hijri: eid })).toEqual([]);
    expect(ask('2027-06-01')).toEqual([]);
  });

  it('keeps a question that was already asked until Fajr, and drops it after', () => {
    expect(ask('2027-02-07', { now: at('2027-02-08', 1) })).toHaveLength(1);
    expect(ask('2027-02-07', { now: at('2027-02-08', 5) })).toEqual([]);
  });

  it('is quiet for anyone who asked for quiet', () => {
    expect(ask('2027-02-05', { mode: 'off' })).toEqual([]);
    expect(ask('2027-02-05', { reminders: reminders(false) })).toEqual([]);
    const exemptDays = new Set(['2027-02-07']);
    expect(ask('2027-02-05', { exemptDays })).toEqual([]);
    expect(ask('2027-02-05', { exemptDays, reminderKeptDays: exemptDays })).toHaveLength(1);
  });
});

it('stores an answer only while that date is not set', () => {
  const open = { hijriOffset: 0 };
  const firstSet = { hijriOffset: 0, ramadanDates: { 1448: { first: '2027-02-08' } } };
  expect(isAnswerOpen(open, 1448, { first: '2027-02-08' })).toBe(true);
  expect(isAnswerOpen(firstSet, 1448, { first: '2027-02-09' })).toBe(false);
  expect(isAnswerOpen(firstSet, 1448, { eid: '2027-03-09' })).toBe(true);
});
