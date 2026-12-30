import { addDays, daysBetween } from './dates';
import { RAMADAN_MONTH, toHijri } from './hijri';
import {
  eidChoices,
  firstDayChoices,
  hijriDate,
  isRamadanDay,
  ramadanOf,
  ramadanStanding,
  sanitizeRamadanDates,
  withRamadanDates,
  type HijriSettings,
} from './ramadanDates';

const PLAIN: HijriSettings = { hijriOffset: 0 };
const set = (first: string, eid?: string, hijriOffset = 0): HijriSettings => ({
  hijriOffset,
  ramadanDates: { 1448: eid === undefined ? { first } : { first, eid } },
});

describe('ramadanOf', () => {
  it('finds every year’s Ramadan where the calendar has it', () => {
    for (let year = 1440; year <= 1500; year += 1) {
      const { first, eid } = ramadanOf(year, PLAIN);
      expect(toHijri(first, 0)).toEqual({ year, month: 9, day: 1 });
      expect(toHijri(eid, 0)).toEqual({ year, month: 10, day: 1 });
    }
  });

  it('moves the expected date with the Hijri shift, and a set day wins over it', () => {
    expect(ramadanOf(1448, { hijriOffset: -1 })).toMatchObject({
      first: '2027-02-09',
      expectedFirst: '2027-02-09',
      eid: '2027-03-10',
      firstSet: false,
    });
    expect(ramadanOf(1448, set('2027-02-07', undefined, -1))).toMatchObject({
      first: '2027-02-07',
      expectedFirst: '2027-02-09',
      firstSet: true,
    });
  });

  it('keeps the calendar’s Eid when it fits the set first day, and 29 or 30 fasts always', () => {
    expect(ramadanOf(1448, set('2027-02-07')).eid).toBe('2027-03-09'); // 30 fasts
    expect(ramadanOf(1448, set('2027-02-06')).eid).toBe('2027-03-08'); // 30, not 31
    expect(ramadanOf(1448, set('2027-02-09')).eid).toBe('2027-03-10'); // 29, not 28
  });

  it('does not change other years', () => {
    expect(ramadanOf(1449, set('2027-02-07', '2027-03-09'))).toEqual(ramadanOf(1449, PLAIN));
  });
});

describe('hijriDate', () => {
  const winter = daysBetween('2026-06-20', '2027-12-31');

  it('is the calendar’s date exactly while nothing is set', () => {
    for (const day of winter) expect(hijriDate(day, PLAIN)).toEqual(toHijri(day, 0));
  });

  it('is unchanged when the days set are the expected ones', () => {
    const same = set('2027-02-08', '2027-03-09');
    for (const day of winter) expect(hijriDate(day, same)).toEqual(toHijri(day, 0));
  });

  it.each([
    ['2027-02-06', undefined],
    ['2027-02-07', undefined],
    ['2027-02-09', undefined],
    ['2027-02-10', undefined],
    ['2027-02-07', '2027-03-08'],
    ['2027-02-08', '2027-03-10'],
    ['2027-02-09', '2027-03-11'],
    ['2027-02-08', '2027-03-08'],
    ['2027-02-08', '2027-03-11'],
  ])('puts whole months on both sides of Ramadan from %s to %s', (first, eid) => {
    const hijri = set(first, eid);
    const ramadan = ramadanOf(1448, hijri);
    expect(hijriDate(ramadan.first, hijri)).toEqual({ year: 1448, month: 9, day: 1 });
    expect(hijriDate(addDays(ramadan.first, -1), hijri)).toMatchObject({ month: 8, day: 30 });
    expect(hijriDate(ramadan.eid, hijri)).toEqual({ year: 1448, month: 10, day: 1 });
    expect(hijriDate(addDays(ramadan.eid, -1), hijri).month).toBe(9);

    let previous = hijriDate(winter[0], hijri);
    for (const day of winter.slice(1)) {
      const date = hijriDate(day, hijri);
      // Never a 31st, and the months always follow each other. Two days' difference may repeat a
      // date where Sha'ban begins, a month before anybody is looking.
      expect(date.day).toBeLessThanOrEqual(30);
      const months = date.year * 12 + date.month - (previous.year * 12 + previous.month);
      expect(months === 0 ? date.day >= previous.day - 1 : months === 1).toBe(true);
      previous = date;
    }
    // Far from Ramadan nothing moved.
    expect(hijriDate('2026-12-20', hijri)).toEqual(toHijri('2026-12-20', 0));
    expect(hijriDate('2027-05-20', hijri)).toEqual(toHijri('2027-05-20', 0));
  });

  it('agrees with ramadanOf about which days are fasts', () => {
    for (const hijri of [PLAIN, set('2027-02-09'), set('2027-02-07', '2027-03-09')]) {
      const { first, eid } = ramadanOf(1448, hijri);
      const days = winter.filter(
        (day) => toHijri(day, 0).year === 1448 && isRamadanDay(day, hijri)
      );
      expect(days).toEqual(daysBetween(first, addDays(eid, -1)));
    }
  });

  it('refuses a day that does not exist', () => {
    expect(() => hijriDate('2027-02-30', PLAIN)).toThrow(RangeError);
  });
});

describe('ramadanStanding', () => {
  it('counts the last 14 days and then the fasts', () => {
    expect(ramadanStanding('2027-01-24', PLAIN)).toMatchObject({ daysUntil: null, number: null });
    expect(ramadanStanding('2027-01-25', PLAIN).daysUntil).toBe(14);
    expect(ramadanStanding('2027-02-07', PLAIN)).toMatchObject({ daysUntil: 1, asksStart: true });
    expect(ramadanStanding('2027-02-08', PLAIN)).toMatchObject({ daysUntil: null, number: 1 });
  });

  it('asks nothing once both days are set', () => {
    const both = set('2027-02-08', '2027-03-10');
    for (const day of daysBetween('2027-01-20', '2027-03-20')) {
      const { asksStart, asksEid, unsure } = ramadanStanding(day, both);
      expect([asksStart, asksEid, unsure]).toEqual([false, false, false]);
    }
  });

  it('still asks about Eid when only the first day is set', () => {
    expect(ramadanStanding('2027-03-07', set('2027-02-07')).asksEid).toBe(true);
    expect(ramadanStanding('2027-03-08', set('2027-02-07'))).toMatchObject({
      unsure: true,
      number: 30,
    });
  });
});

describe('withRamadanDates', () => {
  it('sets, changes and clears the first day', () => {
    const table = withRamadanDates(PLAIN, 1448, { first: '2027-02-09' });
    expect(table).toEqual({ 1448: { first: '2027-02-09' } });
    expect(
      withRamadanDates({ hijriOffset: 0, ramadanDates: table }, 1448, { first: null })
    ).toEqual({});
  });

  it('keeps the first day with the Eid day it was answered against', () => {
    expect(withRamadanDates(PLAIN, 1448, { eid: '2027-03-10' })).toEqual({
      1448: { first: '2027-02-08', eid: '2027-03-10' },
    });
  });

  it('drops an Eid day that no longer fits a new first day', () => {
    const before = set('2027-02-08', '2027-03-08');
    expect(withRamadanDates(before, 1448, { first: '2027-02-10' })).toEqual({
      1448: { first: '2027-02-10' },
    });
    expect(withRamadanDates(before, 1448, { first: '2027-02-07' })).toEqual({
      1448: { first: '2027-02-07', eid: '2027-03-08' },
    });
  });

  it('ignores a day that cannot be true, and leaves other years alone', () => {
    const before = { hijriOffset: 0, ramadanDates: { 1447: { first: '2026-02-19' } } };
    expect(withRamadanDates(before, 1448, { first: '2027-05-01' })).toEqual(before.ramadanDates);
    expect(withRamadanDates(before, 1448, { eid: '2027-05-01' })).toEqual(before.ramadanDates);
    expect(withRamadanDates(before, 1448, { first: '2027-02-08' })).toEqual({
      1447: { first: '2026-02-19' },
      1448: { first: '2027-02-08' },
    });
  });

  it('offers the expected day with two on each side, and four Eid days', () => {
    expect(firstDayChoices(1448, { hijriOffset: 1 })[2]).toBe('2027-02-07');
    expect(firstDayChoices(1448, set('2027-02-10'))).toEqual(
      daysBetween('2027-02-06', '2027-02-10')
    );
    expect(eidChoices(1448, set('2027-02-09'))).toEqual(daysBetween('2027-03-09', '2027-03-12'));
    // Every day offered can be saved, at either end of the shift.
    for (const hijriOffset of [-2, 2]) {
      for (const first of firstDayChoices(1448, { hijriOffset })) {
        expect(withRamadanDates({ hijriOffset }, 1448, { first })).toEqual({ 1448: { first } });
      }
    }
  });
});

describe('sanitizeRamadanDates', () => {
  it('keeps days that could be true and nothing else', () => {
    expect(
      sanitizeRamadanDates({
        1447: { first: '2026-02-18', eid: 'soon' },
        1448: { first: '2027-02-08', eid: '2027-03-10' },
        1449: { first: '2027-02-08' },
        1450: { eid: '2029-02-14' },
        x: { first: '2027-02-08' },
      })
    ).toEqual({
      1447: { first: '2026-02-18' },
      1448: { first: '2027-02-08', eid: '2027-03-10' },
    });
    for (const junk of [null, undefined, 'x', 4, []])
      expect(sanitizeRamadanDates(junk)).toEqual({});
  });

  it('knows Ramadan’s number', () => expect(RAMADAN_MONTH).toBe(9));
});
