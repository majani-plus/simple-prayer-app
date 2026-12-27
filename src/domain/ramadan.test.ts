import { addDays, daysBetween } from './dates';
import { isRamadan } from './hijri';
import { NOT_RAMADAN, ramadanDay, ramadanMoment, type RamadanTimes } from './ramadan';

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
