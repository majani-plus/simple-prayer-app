import { addDays, daysBetween } from './dates';
import {
  fastDays,
  fastingSummary,
  NOT_RAMADAN,
  ramadanDay,
  ramadanMoment,
  ramadanOffer,
  type RamadanDayMarks,
  type RamadanOfferInput,
  type RamadanTimes,
} from './ramadan';
import { ramadanOf, ramadanStanding, type HijriSettings } from './ramadanDates';

const FIRST = '2027-02-08'; // 1 Ramadan 1448, Umm al-Qura
const LAST = '2027-03-08'; // 29 Ramadan; 9 March is Eid by the calendar
const PLAIN: HijriSettings = { hijriOffset: 0 };
const set = (first: string, eid?: string): HijriSettings => ({
  hijriOffset: 0,
  ramadanDates: { 1448: eid === undefined ? { first } : { first, eid } },
});

const at = (iso: string) => new Date(iso);
const times: RamadanTimes = {
  maghrib: at('2027-02-16T17:20:00Z'),
  isha: at('2027-02-16T18:42:00Z'),
  nextFajr: at('2027-02-17T05:35:00Z'),
};
const NOON = times.maghrib.getTime() - 1;
const EVENING = times.maghrib.getTime();
const NIGHT = times.isha.getTime();
/** The card on a day, by its own dates; the instants are the same for every day here. */
const card = (day: string, now: number, hijri = PLAIN, t = times) =>
  ramadanMoment(ramadanStanding(day, hijri), t, now);

describe('ramadanDay', () => {
  const FAST_DAY = { fasting: true, fastingTomorrow: true };

  it('starts on the evening before the first fast', () => {
    expect(ramadanDay(addDays(FIRST, -2), PLAIN, 'auto')).toBe(NOT_RAMADAN);
    expect(ramadanDay(addDays(FIRST, -1), PLAIN, 'auto')).toEqual({
      fasting: false,
      fastingTomorrow: true,
    });
    expect(ramadanDay(FIRST, PLAIN, 'auto')).toEqual(FAST_DAY);
  });

  it('keeps the iftar time on a day 30 nobody answered for, and stops after it', () => {
    expect(ramadanDay(LAST, PLAIN, 'auto')).toEqual(FAST_DAY);
    expect(ramadanDay('2027-03-09', PLAIN, 'auto')).toEqual({
      fasting: true,
      fastingTomorrow: false,
    });
    expect(ramadanDay('2027-03-10', PLAIN, 'auto')).toBe(NOT_RAMADAN);
  });

  it('ends with the last fast once the Eid day is set', () => {
    const eid = set(FIRST, '2027-03-09');
    expect(ramadanDay(LAST, eid, 'auto')).toEqual({ fasting: true, fastingTomorrow: false });
    expect(ramadanDay('2027-03-09', eid, 'auto')).toBe(NOT_RAMADAN);
  });

  it('is nothing at all when turned off', () => {
    expect(ramadanDay(FIRST, PLAIN, 'off')).toBe(NOT_RAMADAN);
  });
});

describe('ramadanMoment, before Ramadan', () => {
  it('counts down from two weeks before', () => {
    expect(card('2027-01-24', NOON)).toBeNull();
    expect(card('2027-01-25', NOON)).toEqual({ kind: 'countdown', days: 14 });
    expect(card('2027-01-25', NIGHT)).toEqual({ kind: 'countdown', days: 14 });
    expect(card('2027-02-07', NOON)).toEqual({ kind: 'countdown', days: 1 });
  });

  it('asks on the evening before, beside the time suhoor ends', () => {
    expect(card('2027-02-07', EVENING)).toMatchObject({
      kind: 'meal',
      meal: 'suhoor',
      fast: false,
      taraweeh: false,
      asksStart: true,
      note: null,
    });
    // Still asked after midnight: the prayer day runs until Fajr.
    expect(card('2027-02-07', times.nextFajr!.getTime() - 1)).toMatchObject({
      asksStart: true,
      taraweeh: true,
    });
  });

  it('after "Yes, tomorrow" says so once, with a way back', () => {
    expect(card('2027-02-07', EVENING, set(FIRST))).toMatchObject({
      meal: 'suhoor',
      asksStart: false,
      note: 'startsTomorrow',
    });
  });

  it('after "Not yet" goes back to the countdown, and tomorrow is an ordinary day', () => {
    const late = set('2027-02-09');
    expect(card('2027-02-07', EVENING, late)).toEqual({ kind: 'countdown', days: 2 });
    expect(card('2027-02-08', NOON, late)).toEqual({ kind: 'countdown', days: 1 });
    // The date is known now, so the next evening does not ask again.
    expect(card('2027-02-08', EVENING, late)).toMatchObject({ meal: 'suhoor', asksStart: false });
  });

  it('keeps the countdown when the next Fajr cannot be computed', () => {
    expect(card('2027-02-07', NIGHT, PLAIN, { ...times, nextFajr: null })).toEqual({
      kind: 'countdown',
      days: 1,
    });
  });
});

describe('ramadanMoment, during Ramadan', () => {
  it('names iftar, with the fast’s seal, until Maghrib', () => {
    expect(card('2027-02-16', NOON)).toEqual({
      kind: 'meal',
      meal: 'iftar',
      at: times.maghrib,
      counting: true,
      fast: true,
      taraweeh: false,
      asksStart: false,
      note: null,
    });
  });

  it('names the end of suhoor from Maghrib, and offers Taraweeh from Isha', () => {
    expect(card('2027-02-16', EVENING)).toMatchObject({
      meal: 'suhoor',
      at: times.nextFajr,
      fast: true,
      taraweeh: false,
    });
    expect(card('2027-02-16', NIGHT - 1)).toMatchObject({ taraweeh: false });
    expect(card('2027-02-16', NIGHT)).toMatchObject({ taraweeh: true });
  });

  it('says for three days that nobody confirmed the date, and never once it is set', () => {
    for (const day of ['2027-02-08', '2027-02-09', '2027-02-10']) {
      expect(card(day, NOON)).toMatchObject({ note: 'expected' });
      expect(card(day, NOON, set(FIRST))).toMatchObject({ note: null });
    }
    expect(card('2027-02-11', NOON)).toMatchObject({ note: null });
  });

  it('starts at once when today or an earlier day is set as the first', () => {
    expect(card('2027-02-07', NOON, set('2027-02-07'))).toMatchObject({
      meal: 'iftar',
      fast: true,
    });
    expect(ramadanStanding('2027-02-10', set('2027-02-07')).number).toBe(4);
  });

  it('names no suhoor when the next Fajr cannot be computed', () => {
    expect(card('2027-02-16', NIGHT, PLAIN, { ...times, nextFajr: null })).toMatchObject({
      meal: 'iftar',
      fast: true,
      counting: false,
    });
  });
});

describe('ramadanMoment, the end', () => {
  it('asks on the evening of day 29, not before Maghrib', () => {
    expect(card(LAST, NOON)).toMatchObject({ kind: 'meal', meal: 'iftar' });
    expect(card(LAST, EVENING)).toEqual({ kind: 'ended', suhoorEnds: times.nextFajr });
  });

  it.each(['2027-02-07', '2027-02-08', '2027-02-09'])(
    'counts day 29 from the first day it was given (%s), whatever the calendar says',
    (first) => {
      expect(card(addDays(first, 28), EVENING, set(first))?.kind).toBe('ended');
      expect(card(addDays(first, 29), NOON, set(first))?.kind).toBe('unsure');
      expect(card(addDays(first, 30), NOON, set(first))).toBeNull();
    }
  );

  it('asks in a year whose calendar has 30 days too', () => {
    // 1447 has 30 fasts by the calendar: 18 February to 19 March 2026.
    expect(ramadanOf(1447, PLAIN)).toMatchObject({ first: '2026-02-18', eid: '2026-03-20' });
    expect(card('2026-03-18', EVENING)?.kind).toBe('ended');
    expect(card('2026-03-19', NOON)?.kind).toBe('unsure');
    expect(card('2026-03-20', NOON)).toBeNull();
  });

  it('after "Yes, Eid" keeps the last fast markable, with a way back, then shows Eid for a day', () => {
    const eid = set(FIRST, '2027-03-09');
    expect(card(LAST, NIGHT, eid)).toEqual({
      kind: 'meal',
      meal: 'iftar',
      at: times.maghrib,
      counting: false,
      fast: true,
      taraweeh: false,
      asksStart: false,
      note: 'eidTomorrow',
    });
    expect(card('2027-03-09', NOON, eid)).toEqual({ kind: 'eid', canStillFast: true });
    expect(card('2027-03-10', NOON, eid)).toBeNull();
  });

  it('after "One more fast" shows suhoor and Taraweeh, then day 30, then Eid', () => {
    const eid = set(FIRST, '2027-03-10');
    expect(card(LAST, NIGHT, eid)).toMatchObject({ meal: 'suhoor', taraweeh: true, note: null });
    expect(card('2027-03-09', NOON, eid)).toMatchObject({ meal: 'iftar', fast: true });
    // Nobody asks on the evening of day 30.
    expect(card('2027-03-09', EVENING, eid)).toMatchObject({ meal: 'iftar', note: 'eidTomorrow' });
    expect(card('2027-03-10', NOON, eid)).toEqual({ kind: 'eid', canStillFast: false });
  });

  it('never claims Eid when nobody said so', () => {
    const kinds = daysBetween('2027-03-08', '2027-03-20').flatMap((day) =>
      [NOON, EVENING].map((now) => card(day, now)?.kind)
    );
    expect(kinds).not.toContain('eid');
  });

  it('follows an Eid day after 28 or 31 fasts', () => {
    expect(card('2027-03-08', NOON, set(FIRST, '2027-03-08'))).toMatchObject({ kind: 'eid' });
    expect(card('2027-03-10', NOON, set(FIRST, '2027-03-11'))).toMatchObject({ meal: 'iftar' });
  });
});

describe('fastDays', () => {
  it('lists the fasts by number, up to a day when asked', () => {
    const ramadan = ramadanOf(1448, set('2027-02-07', '2027-03-09'));
    expect(fastDays(ramadan)).toHaveLength(30);
    expect(fastDays(ramadan)[29]).toEqual({ day: '2027-03-08', number: 30 });
    expect(fastDays(ramadan, '2027-02-09').map(({ number }) => number)).toEqual([1, 2, 3]);
    expect(fastDays(ramadan, '2027-02-06')).toEqual([]);
  });
});

describe('ramadanOffer', () => {
  const marked = (from: string, to: string): Record<string, RamadanDayMarks> =>
    Object.fromEntries(daysBetween(from, to).map((day) => [day, { fast: 'done' }]));
  const offer = (today: string, more: Partial<RamadanOfferInput> = {}, hijri = PLAIN) =>
    ramadanOffer({
      standing: ramadanStanding(today, hijri),
      today,
      marks: {},
      isExempt: () => false,
      seen: { during: 0, after: 0 },
      marksThings: true,
      ...more,
    });

  it('offers the days so far to somebody back on day 12', () => {
    expect(offer('2027-02-19')).toEqual({ kind: 'during', from: 1, to: 11 });
    expect(offer('2027-02-19', { marks: marked(FIRST, '2027-02-10') })).toEqual({
      kind: 'during',
      from: 4,
      to: 11,
    });
  });

  it('is never made to somebody who marks nothing, or twice in one year', () => {
    expect(offer('2027-02-19', { marksThings: false })).toBeNull();
    expect(offer('2027-02-19', { seen: { during: 1448, after: 0 } })).toBeNull();
    expect(offer('2027-02-19', { seen: { during: 1447, after: 0 } })).not.toBeNull();
  });

  it('leaves the first days, a single day, excused days and day 30 alone', () => {
    expect(offer('2027-02-10')).toBeNull();
    expect(offer('2027-02-19', { marks: marked(FIRST, '2027-02-17') })).toBeNull();
    expect(offer('2027-02-19', { isExempt: () => true })).toBeNull();
    expect(offer('2027-03-09')).toBeNull();
  });

  it('offers the rest after Ramadan, only to somebody who marked a fast', () => {
    const marks = marked(FIRST, '2027-02-19');
    expect(offer('2027-03-17', { marks })).toEqual({ kind: 'after', fasted: 12 });
    expect(offer('2027-03-17')).toBeNull();
    expect(offer('2027-03-17', { marks: marked(FIRST, LAST) })).toBeNull();
    expect(offer('2027-03-17', { marks, seen: { during: 0, after: 1448 } })).toBeNull();
  });

  it('waits for the day after Eid, and is gone when Shawwal ends', () => {
    const marks = marked(FIRST, '2027-02-19');
    const eid = set(FIRST, '2027-03-10');
    expect(offer('2027-03-10', { marks }, eid)).toBeNull();
    expect(offer('2027-03-11', { marks }, eid)).not.toBeNull();
    expect(offer('2027-04-07', { marks })).not.toBeNull();
    expect(offer('2027-04-08', { marks })).toBeNull();
    expect(offer('2027-06-01', { marks })).toBeNull();
  });
});

describe('fastingSummary', () => {
  // 1 Ramadan 1448 is 8 February 2027; the last fast is 8 March.
  const base = {
    marks: {},
    periods: [],
    exemptionEnabled: true,
    hijri: PLAIN,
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

  it('leaves a mark outside the set dates uncounted, and counts it again when they move back', () => {
    const marks = { '2027-02-08': { fast: 'done' }, '2027-02-09': { fast: 'done' } } as const;
    expect(fastingSummary({ ...base, marks }).fasted).toBe(2);
    expect(fastingSummary({ ...base, marks, hijri: set('2027-02-09') }).fasted).toBe(1);
  });

  it('counts a 30th fast once the Eid day allows it', () => {
    const marks = { '2027-03-09': { fast: 'done' } } as const;
    const late = { ...base, marks, today: '2027-03-12' };
    expect(fastingSummary(late).fasted).toBe(0);
    expect(fastingSummary({ ...late, hijri: set(FIRST, '2027-03-10') }).fasted).toBe(1);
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
