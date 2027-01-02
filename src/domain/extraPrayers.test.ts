import {
  duhaStart,
  DUHA_AFTER_SUNRISE_MINUTES,
  DUHA_AFTER_SUNRISE_MINUTES_TURKEY,
  extraPrayerStart,
} from './extraPrayers';
import { computeDayTimes } from './prayerTimes';
import { PRAYERS, type DayTimes } from './types';
import { createDefaultSettings } from '../stores/settingsStore';

const calculation = createDefaultSettings().calculation;
const CAIRO = { latitude: 30.04, longitude: 31.24, countryCode: 'EG' };
const ISTANBUL = { latitude: 41.01, longitude: 28.98, countryCode: 'TR' };

const minutesAfterSunrise = (times: DayTimes) =>
  ((duhaStart(times)?.getTime() ?? NaN) - times.times.sunrise.getTime()) / 60_000;

describe('duhaStart', () => {
  it('waits for the sun to be up, and longer where the calendar is Turkish', () => {
    expect(minutesAfterSunrise(computeDayTimes('2027-01-02', CAIRO, calculation))).toBe(
      DUHA_AFTER_SUNRISE_MINUTES
    );
    expect(minutesAfterSunrise(computeDayTimes('2027-01-02', ISTANBUL, calculation))).toBe(
      DUHA_AFTER_SUNRISE_MINUTES_TURKEY
    );
  });

  it('has no time on a day too short to hold it', () => {
    const times = computeDayTimes('2027-01-02', CAIRO, calculation);
    const short = new Date(times.times.sunrise.getTime() + 10 * 60_000);
    expect(duhaStart({ ...times, times: { ...times.times, dhuhr: short } })).toBeNull();
  });
});

it('opens Witr with Isha', () => {
  const times = computeDayTimes('2027-01-02', CAIRO, calculation);
  expect(extraPrayerStart('witr', times)).toEqual(times.times.isha);
});

it('keeps them out of the five', () => {
  expect(PRAYERS).toHaveLength(5);
});
