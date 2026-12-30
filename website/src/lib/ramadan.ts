/**
 * The Ramadan timetable: which days, and when each fast begins and ends.
 *
 * Nothing here is new arithmetic. The days come from the app's own Hijri calendar (Umm al-Qura),
 * the end of suhoor is the day's Fajr and iftar is its Maghrib, exactly as in the app's Ramadan
 * card (D220). A country that announces another first day changes the numbering of the days and
 * not the times, so the page offers the next day as a second possible start.
 */
import { addDays } from './domain/dates';
import { computeDayTimes } from './domain/prayerTimes';
import { isRamadanDay } from './domain/ramadanDates';
import type { PrayerDay } from './domain/types';
import { WEB_SETTINGS } from './schedule';

export interface RamadanDates {
  /** The Gregorian year the first fast falls in, e.g. 2027. */
  year: number;
  /** The evening before the first fast. */
  taraweeh: PrayerDay;
  first: PrayerDay;
  last: PrayerDay;
  eid: PrayerDay;
}

const isRamadan = (day: PrayerDay) => isRamadanDay(day, { hijriOffset: 0 });

/** The Ramadan that `today` is in, or the next one. */
export function ramadanFrom(today: PrayerDay): RamadanDates {
  let first = today;
  if (isRamadan(first)) while (isRamadan(addDays(first, -1))) first = addDays(first, -1);
  else while (!isRamadan(first)) first = addDays(first, 1);
  let last = first;
  while (isRamadan(addDays(last, 1))) last = addDays(last, 1);
  return {
    year: Number(first.slice(0, 4)),
    taraweeh: addDays(first, -1),
    first,
    last,
    eid: addDays(last, 1),
  };
}

export interface FastTimes {
  suhoorEnds: Date;
  iftar: Date;
}

export function fastTimes(
  day: PrayerDay,
  place: { lat: number; lon: number; countryCode: string }
): FastTimes {
  const { times } = computeDayTimes(
    day,
    { latitude: place.lat, longitude: place.lon, countryCode: place.countryCode },
    WEB_SETTINGS
  );
  return { suhoorEnds: times.fajr, iftar: times.maghrib };
}

/** A calendar day as an instant to format in UTC, so no zone can move it to its neighbour. */
export const dayInstant = (day: PrayerDay): Date => new Date(`${day}T12:00:00Z`);
