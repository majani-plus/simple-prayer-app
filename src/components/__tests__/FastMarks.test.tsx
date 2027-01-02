/** The fasts under History's calendar (D229). */

import { renderHook } from '@testing-library/react-native';

import { useFastMarks } from '../FastMarks';
import { daysBetween } from '@/domain/dates';
import { useRamadanStore } from '@/stores/ramadanStore';
import { useSettingsStore } from '@/stores/settingsStore';

jest.mock('react-native-mmkv', () => {
  const values = new Map<string, string>();
  return {
    createMMKV: () => ({
      set: (key: string, value: string) => void values.set(key, value),
      getString: (key: string) => values.get(key),
      remove: (key: string) => void values.delete(key),
    }),
  };
});

const FEBRUARY = daysBetween('2027-02-01', '2027-02-28');
const marksOn = async (today: string) =>
  (await renderHook(() => useFastMarks(FEBRUARY, today))).result.current;

beforeEach(() => {
  useRamadanStore.setState({ marks: {}, loadAll: jest.fn() });
  useSettingsStore.getState().setRamadanMode('auto');
});

it('shows nothing to somebody who marked no fast', async () => {
  expect(await marksOn('2027-02-12')).toEqual({});
});

it('shows every fast up to today once one is marked, by the dates as they stand', async () => {
  useRamadanStore.setState({
    marks: { '2027-02-08': { fast: 'done' }, '2027-02-09': { fast: 'owed' } },
  });
  expect(await marksOn('2027-02-10')).toEqual({
    '2027-02-08': 'fasted',
    '2027-02-09': 'notFasting',
    '2027-02-10': 'unmarked',
  });
  useSettingsStore.getState().setRamadanMode('off');
  expect(await marksOn('2027-02-10')).toEqual({});
});
