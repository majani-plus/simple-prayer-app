import { addDays, daysBetween } from './dates';
import { isRamadan } from './hijri';
import {
  NOT_RAMADAN,
  ramadanDay,
  ramadanMoment,
  type RamadanTimes,
  fastingSummary,
} from './ramadan';

const FIRST = '2027-02-08'; // 1 Ramadan 1448, Umm al-Qura
const LAST = '2027-03-08'; // 29 Ramadan; 9 March is Eid

const at = (iso: string) => new Date(iso);
const times: RamadanTimes = {
  maghrib: at('2027-02-16T17:20:00Z'),
  isha: at('2027-02-16T18:42:00Z'),
  nextFajr: at('2027-02-17T05:35:00Z'),
};
const FAST_DAY = { fasting: true, fastingTomorrow: true };

describe('isRamadan', () => {
  it('covers exactly the 29 days of Ramadan 1448', () => {
    const days = daysBetween('2027-01-01', '2027-04-01').filter((day) => isRamadan(day, 0));
    expect(days).toEqual(daysBetween(FIRST, LAST));
  });

  it.each([-2, -1, 1, 2])('moves with the user’s Hijri shift of %i', (offset) => {
    expect(isRamadan(addDays(FIRST, -offset), offset)).toBe(true);
    expect(isRamadan(addDays(FIRST, -offset - 1), offset)).toBe(false);
  });

  it('refuses a day that does not exist', () => {
    expect(() => isRamadan('2027-02-30', 0)).toThrow(RangeError);
  });
});

describe('ramadanDay', () => {
  it('starts on the evening before the first fast', () => {
    expect(ramadanDay(addDays(FIRST, -2), 0, 'auto')).toBe(NOT_RAMADAN);
    expect(ramadanDay(addDays(FIRST, -1), 0, 'auto')).toEqual({
      fasting: false,
      fastingTomorrow: true,
    });
    expect(ramadanDay(FIRST, 0, 'auto')).toEqual(FAST_DAY);
  });

  it('ends with the last fast', () => {
    expect(ramadanDay(LAST, 0, 'auto')).toEqual({ fasting: true, fastingTomorrow: false });
    expect(ramadanDay(addDays(LAST, 1), 0, 'auto')).toBe(NOT_RAMADAN);
  });

  it('is nothing at all when turned off', () => {
    expect(ramadanDay(FIRST, 0, 'off')).toBe(NOT_RAMADAN);
  });
});

describe('ramadanMoment', () => {
  it('names iftar, with the fast’s seal, until Maghrib', () => {
    expect(ramadanMoment(FAST_DAY, times, times.maghrib.getTime() - 1)).toEqual({
      meal: 'iftar',
      at: times.maghrib,
      counting: true,
      fast: true,
      taraweeh: false,
    });
  });

  it('names the end of suhoor from Maghrib, and keeps the fast’s seal', () => {
    expect(ramadanMoment(FAST_DAY, times, times.maghrib.getTime())).toEqual({
      meal: 'suhoor',
      at: times.nextFajr,
      counting: true,
      fast: true,
      taraweeh: false,
    });
  });

  it('offers Taraweeh from Isha', () => {
    const isha = times.isha.getTime();
    expect(ramadanMoment(FAST_DAY, times, isha - 1)?.taraweeh).toBe(false);
    expect(ramadanMoment(FAST_DAY, times, isha)?.taraweeh).toBe(true);
  });

  it('shows nothing on the day before Ramadan, then suhoor and Taraweeh without a fast', () => {
    const eve = { fasting: false, fastingTomorrow: true };
    expect(ramadanMoment(eve, times, times.maghrib.getTime() - 1)).toBeNull();
    expect(ramadanMoment(eve, times, times.isha.getTime())).toMatchObject({
      meal: 'suhoor',
      fast: false,
      taraweeh: true,
    });
  });

  it('keeps the last fast markable on Eid eve, with no suhoor, countdown or Taraweeh', () => {
    const last = { fasting: true, fastingTomorrow: false };
    expect(ramadanMoment(last, times, times.isha.getTime())).toEqual({
      meal: 'iftar',
      at: times.maghrib,
      counting: false,
      fast: true,
      taraweeh: false,
    });
  });

  it('names no suhoor when the next Fajr cannot be computed', () => {
    const night = times.isha.getTime();
    const noFajr = { ...times, nextFajr: null };
    expect(ramadanMoment(FAST_DAY, noFajr, night)).toMatchObject({ meal: 'iftar', fast: true });
    expect(ramadanMoment({ fasting: false, fastingTomorrow: true }, noFajr, night)).toBeNull();
  });

  it('is nothing on an ordinary day', () => {
    expect(ramadanMoment(NOT_RAMADAN, times, times.isha.getTime())).toBeNull();
  });
});

describe('fastingSummary', () => {
  // 1 Ramadan 1448 is 8 February 2027; the last fast is 8 March.
  const base = {
    marks: {},
    periods: [],
    exemptionEnabled: true,
    hijriOffset: 0,
    today: '2027-02-20',
  };
  const period = (startDay: string, endDay: string | null) => ({ startDay, endDay, createdAt: 0 });

  it('owes nothing for days nobody marked', () => {
    expect(fastingSummary({ ...base, today: '2027-04-01' })).toEqual({
      year: null,
      fasted: 0,
      taraweeh: 0,
      owed: 0,
    });
  });

  it('counts fasts, Taraweeh from the evening before, and only the fasts to make up', () => {
    const marks = {
      '2027-02-07': { taraweeh: 'done' },
      '2027-02-08': { fast: 'done', taraweeh: 'done' },
      '2027-02-09': { fast: 'owed' },
      '2027-02-10': { fast: 'notOwed' },
      '2027-02-11': {},
    } as const;
    expect(fastingSummary({ ...base, marks })).toEqual({
      year: 1448,
      fasted: 1,
      taraweeh: 2,
      owed: 1,
    });
  });

  it('owes excused Ramadan days up to today, and none outside Ramadan', () => {
    expect(fastingSummary({ ...base, periods: [period('2027-02-18', null)] }).owed).toBe(3);
    expect(fastingSummary({ ...base, periods: [period('2027-02-18', '2027-02-25')] }).owed).toBe(3);
    expect(fastingSummary({ ...base, periods: [period('2027-02-05', '2027-02-09')] }).owed).toBe(2);
    expect(
      fastingSummary({
        ...base,
        today: '2027-04-01',
        periods: [period('2027-03-07', '2027-03-12')],
      }).owed
    ).toBe(2);
  });

  it('lets an excused day win over its mark, and counts it once', () => {
    const marks = { '2027-02-18': { fast: 'done' }, '2027-02-19': { fast: 'owed' } } as const;
    const periods = [period('2027-02-18', '2027-02-19')];
    expect(fastingSummary({ ...base, marks, periods })).toMatchObject({ fasted: 0, owed: 2 });
  });

  it('keeps what is owed when excused days are switched off, but then believes a mark', () => {
    const periods = [period('2027-02-18', '2027-02-19')];
    const off = { ...base, exemptionEnabled: false, periods };
    expect(fastingSummary(off).owed).toBe(2);
    expect(fastingSummary({ ...off, marks: { '2027-02-18': { fast: 'done' } } })).toMatchObject({
      fasted: 1,
      owed: 1,
    });
  });

  it('makes no debt out of a Ramadan before the app counted fasts', () => {
    // 1447 began on 18 February 2026.
    expect(fastingSummary({ ...base, periods: [period('2026-02-20', '2026-02-26')] }).owed).toBe(0);
  });

  it('shows the latest year but owes from every year', () => {
    const marks = {
      '2027-02-09': { fast: 'owed' },
      '2027-02-10': { fast: 'done' },
      '2028-02-05': { fast: 'done' },
    } as const;
    expect(fastingSummary({ ...base, marks, today: '2028-02-05' })).toEqual({
      year: 1449,
      fasted: 1,
      taraweeh: 0,
      owed: 1,
    });
  });
});
