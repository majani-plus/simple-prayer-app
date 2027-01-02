/** Setting Ramadan's dates and filling in its fasts (D229). */

import { act, configure, fireEvent, render, screen } from '@testing-library/react-native';

import { EidSheet, FillFastsSheet, FirstDaySheet } from '../RamadanSheets';
import { initI18n } from '@/i18n';
import { useRamadanStore } from '@/stores/ramadanStore';
import { useSettingsStore } from '@/stores/settingsStore';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));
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

configure({ defaultIncludeHiddenElements: true });

const dates = () => useSettingsStore.getState().calculation.ramadanDates?.[1448];
const press = async (testID: string) => {
  await act(async () => {
    fireEvent.press(screen.getByTestId(testID));
  });
};
const toggle = jest.fn((day: string) => {
  useRamadanStore.setState((state) => ({
    marks: {
      ...state.marks,
      [day]: { fast: state.marks[day]?.fast === undefined ? 'done' : undefined },
    },
  }));
  return true;
});

beforeAll(() => {
  initI18n();
});

beforeEach(() => {
  toggle.mockClear();
  useRamadanStore.setState({ marks: {}, toggle, loadAll: jest.fn() });
  useSettingsStore.getState().setRamadanDates(1448, { first: null, eid: null });
});

describe('FirstDaySheet', () => {
  const onClose = jest.fn();
  const onSaved = jest.fn();
  const open = (today: string) =>
    render(<FirstDaySheet visible year={1448} today={today} onClose={onClose} onSaved={onSaved} />);

  it('offers five days around the expected one, and stores the one saved', async () => {
    await open('2027-01-25');
    for (const day of ['06', '07', '08', '09', '10']) {
      expect(screen.getByTestId(`first-day-sheet-2027-02-${day}`)).toBeTruthy();
    }
    expect(screen.getByTestId('first-day-sheet-2027-02-08').props.accessibilityLabel).toBe(
      'Monday, February 8, expected'
    );
    await press('first-day-sheet-2027-02-09');
    expect(dates()).toBeUndefined();
    await press('first-day-sheet-save');
    expect(dates()).toEqual({ first: '2027-02-09' });
    expect(onSaved).toHaveBeenCalledWith('2027-02-09');
  });

  it('says a mark outside Ramadan is kept but not counted', async () => {
    useRamadanStore.setState({ marks: { '2027-02-08': { fast: 'done' } } });
    await open('2027-02-10');
    expect(screen.queryByTestId('first-day-sheet-kept')).toBeNull();
    await press('first-day-sheet-2027-02-09');
    expect(screen.getByText(/You marked a fast on Monday, February 8/)).toBeTruthy();
    expect(useRamadanStore.getState().marks['2027-02-08']?.fast).toBe('done');
  });

  it('goes back to the expected date', async () => {
    useSettingsStore.getState().setRamadanDates(1448, { first: '2027-02-07' });
    await open('2027-02-10');
    await press('first-day-sheet-use-expected');
    expect(dates()).toBeUndefined();
  });

  it('does not offer the expected date when setting Eid has stored that same day', async () => {
    useSettingsStore.getState().setRamadanDates(1448, { eid: '2027-03-10' });
    await open('2027-02-10');
    expect(screen.queryByTestId('first-day-sheet-use-expected')).toBeNull();
    await screen.unmount();
    useSettingsStore.getState().setRamadanDates(1448, { first: '2027-02-09' });
    await open('2027-02-10');
    await press('first-day-sheet-use-expected');
    expect(dates()?.first).toBe('2027-02-08');
  });
});

describe('EidSheet', () => {
  it('suggests a scholar for 28 or 31 fasts, and allows them', async () => {
    await render(<EidSheet visible year={1448} onClose={jest.fn()} />);
    expect(screen.queryByTestId('eid-sheet-save')).toBeNull();
    await press('eid-sheet-2027-03-10');
    expect(screen.queryByTestId('eid-sheet-unusual')).toBeNull();
    await press('eid-sheet-2027-03-11');
    expect(screen.getByTestId('eid-sheet-unusual')).toBeTruthy();
    await press('eid-sheet-save');
    expect(dates()).toEqual({ first: '2027-02-08', eid: '2027-03-11' });
  });
});

describe('FillFastsSheet', () => {
  it('shows the days so far without today, and marks one with a tap', async () => {
    useSettingsStore.getState().setRamadanDates(1448, { first: '2027-02-07' });
    await render(
      <FillFastsSheet visible kind="first" year={1448} today="2027-02-10" onClose={jest.fn()} />
    );
    expect(screen.getByText('Ramadan started on Sunday, February 7. Today is day 4.')).toBeTruthy();
    expect(screen.queryByTestId('fill-fasts-sheet-grid-4')).toBeNull();
    expect(screen.getByTestId('fill-fasts-sheet-grid-1').props.accessibilityLabel).toBe(
      'Day 1, Sunday, February 7, Fasted, not marked'
    );
    await press('fill-fasts-sheet-grid-1');
    expect(toggle).toHaveBeenLastCalledWith('2027-02-07', 'fast', expect.any(Function));
  });

  it('"all of them" fills only the blanks', async () => {
    useRamadanStore.setState({
      marks: { '2027-02-08': { fast: 'done' }, '2027-02-09': { fast: 'owed' } },
    });
    await render(
      <FillFastsSheet visible kind="during" year={1448} today="2027-02-13" onClose={jest.fn()} />
    );
    await press('fill-fasts-sheet-all');
    expect(toggle.mock.calls.map(([day]) => day)).toEqual([
      '2027-02-10',
      '2027-02-11',
      '2027-02-12',
    ]);
  });

  it('after Ramadan it asks which day Eid was, and the thirtieth fast appears with it', async () => {
    await render(
      <FillFastsSheet visible kind="after" year={1448} today="2027-03-16" onClose={jest.fn()} />
    );
    expect(screen.queryByTestId('fill-fasts-sheet-grid-30')).toBeNull();
    await press('fill-fasts-sheet-eid-2027-03-10');
    expect(dates()?.eid).toBe('2027-03-10');
    expect(screen.getByTestId('fill-fasts-sheet-grid-30')).toBeTruthy();
  });
});
