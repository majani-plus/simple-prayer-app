/**
 * The Ramadan card and the History row (D220).
 *
 * Which day is a fasting day and what the card names at an instant is `domain/ramadan`'s, tested
 * there. Asserted here is what the person meets: nothing at all outside Ramadan, a time and a seal
 * inside it, one tap to mark and one to clear, and never the word "missed".
 */

import { act, configure, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet } from 'react-native';

import { IftarRow, RamadanCard, RamadanDayRows, SuhoorRow, TaraweehRow } from '../RamadanCard';
import { initI18n } from '@/i18n';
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

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Rigid: 'rigid' },
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
}));

configure({ defaultIncludeHiddenElements: true });

/** The ninth fast of 1448, and the instants of its prayer day. */
const DAY = '2027-02-16';
const TIMES = {
  maghrib: new Date(2027, 1, 16, 17, 20),
  isha: new Date(2027, 1, 16, 18, 42),
  nextFajr: new Date(2027, 1, 17, 5, 35),
};
const at = (hour: number, minute = 0) => new Date(2027, 1, 16, hour, minute).getTime();

const onSetFirstDay = jest.fn();
const onFill = jest.fn();
const onNotFasting = jest.fn();

const iftarAt = (asOf: number, props: { isExempt?: boolean; ifFasting?: boolean } = {}) => (
  <IftarRow
    day={DAY}
    iftar={{
      at: TIMES.maghrib,
      asks: asOf >= TIMES.maghrib.getTime(),
      ifFasting: props.ifFasting ?? false,
    }}
    isExempt={props.isExempt ?? false}
    onNotFasting={onNotFasting}
  />
);

async function iftar(asOf: number, props: Parameters<typeof iftarAt>[1] = {}) {
  jest.setSystemTime(asOf);
  await render(iftarAt(asOf, props));
}

const press = async (testID: string) => {
  await act(async () => {
    fireEvent.press(screen.getByTestId(testID));
  });
};

const toggle = jest.fn((day: string, kind: 'fast' | 'taraweeh') => {
  useRamadanStore.setState((state) => ({
    marks: {
      ...state.marks,
      [day]: {
        ...state.marks[day],
        [kind]: state.marks[day]?.[kind] === undefined ? 'done' : undefined,
      },
    },
  }));
  return true;
});

const markNotFasting = jest.fn((day: string, status: 'owed' | 'notOwed') => {
  useRamadanStore.setState({ marks: { [day]: { fast: status } } });
  return true;
});

beforeAll(() => {
  initI18n();
});

beforeEach(() => {
  jest.useFakeTimers();
  toggle.mockClear();
  onSetFirstDay.mockClear();
  onFill.mockClear();
  onNotFasting.mockClear();
  useSettingsStore.getState().setRamadanDates(1448, { first: null, eid: null });
  useSettingsStore.getState().setRamadanMode('auto');
  useSettingsStore.getState().setTimeFormat('12h');
  useRamadanStore.setState({ marks: {}, toggle, markNotFasting, loadDay: jest.fn() });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('IftarRow (D230)', () => {
  it('names the time by day, and has nothing to answer yet', async () => {
    await iftar(at(13, 10));
    expect(screen.getByText('Iftar')).toBeTruthy();
    expect(screen.getByText('5:20 pm')).toBeTruthy();
    expect(screen.getByTestId('iftar-row-countdown')).toBeTruthy();
    expect(screen.getByTestId('iftar-row-waiting')).toBeTruthy();
    expect(screen.queryByText('I fasted')).toBeNull();
    expect(screen.queryByText('Not fasting')).toBeNull();
  });

  it('asks from iftar, and "I fasted" becomes a seal that one tap clears', async () => {
    await iftar(at(17, 20));
    expect(screen.queryByTestId('iftar-row-countdown')).toBeNull();
    expect(screen.getByText('Not fasting')).toBeTruthy();
    await press('iftar-row-fast-yes');
    expect(toggle).toHaveBeenLastCalledWith(DAY, 'fast', expect.any(Function));
    expect(screen.queryByTestId('iftar-row-fast-yes')).toBeNull();
    expect(screen.getByText('Fasted')).toBeTruthy();
    expect(screen.getByTestId('iftar-row-seal').props.accessibilityLabel).toBe('Fasted, marked');
    await press('iftar-row-seal');
    expect(screen.getByTestId('iftar-row-fast-yes')).toBeTruthy();
  });

  it('opens the two choices for "Not fasting", and then says which it was', async () => {
    await iftar(at(19));
    await press('iftar-row-fast-no');
    expect(onNotFasting).toHaveBeenCalled();
    expect(toggle).not.toHaveBeenCalled();
    await act(async () => void markNotFasting(DAY, 'owed'));
    expect(screen.getByText('Not fasting · to make up later')).toBeTruthy();
    expect(screen.queryByTestId('iftar-row-fast-yes')).toBeNull();
  });

  it('shows a "not fasting" from the menu before iftar too', async () => {
    markNotFasting(DAY, 'notOwed');
    await iftar(at(13));
    expect(screen.getByText('Not fasting · not required')).toBeTruthy();
    expect(screen.getByTestId('iftar-row-seal')).toBeTruthy();
  });

  it('asks nothing of an excused day', async () => {
    await iftar(at(19), { isExempt: true });
    expect(screen.getByTestId('iftar-row-seal').props.accessibilityLabel).toBe(
      'Not fasting, to make up later'
    );
    await press('iftar-row-seal');
    expect(toggle).not.toHaveBeenCalled();
    expect(screen.queryByTestId('iftar-row-fast-yes')).toBeNull();
  });

  it('never turns a day that may be Eid into a fast to make up', async () => {
    await iftar(at(19), { ifFasting: true });
    expect(screen.getByText('if you are fasting')).toBeTruthy();
    expect(screen.getByTestId('iftar-row-fast-yes')).toBeTruthy();
    expect(screen.queryByTestId('iftar-row-fast-no')).toBeNull();
  });
});

describe('the night’s rows (D230)', () => {
  it('marks Taraweeh with one tap', async () => {
    await render(<TaraweehRow day={DAY} />);
    expect(screen.getByText('not marked')).toBeTruthy();
    await press('ramadan-taraweeh-row-seal');
    expect(toggle).toHaveBeenLastCalledWith(DAY, 'taraweeh', expect.any(Function));
    expect(screen.getByText('marked')).toBeTruthy();
  });

  it('counts down to the end of suhoor', async () => {
    jest.setSystemTime(at(19));
    await render(<SuhoorRow at={TIMES.nextFajr} />);
    expect(screen.getByText('Suhoor ends')).toBeTruthy();
    expect(screen.getByText('5:35 am')).toBeTruthy();
    expect(screen.getByTestId('suhoor-row-countdown')).toBeTruthy();
  });
});

describe('RamadanCard', () => {
  it('has nothing to say on most days of Ramadan, or with the setting off', async () => {
    await cardOn(DAY, 13);
    expect(screen.toJSON()).toBeNull();
    await cardOn(DAY, 19);
    expect(screen.toJSON()).toBeNull();
    useSettingsStore.getState().setRamadanMode('off');
    await cardOn('2027-02-07', 19);
    expect(screen.toJSON()).toBeNull();
  });

  it('says in the first days that the date is only expected, with a way to change it', async () => {
    await cardOn('2027-02-09', 13);
    expect(screen.getByText('Day 2. This is the expected date.')).toBeTruthy();
    await press('ramadan-card-change');
    expect(onSetFirstDay).toHaveBeenCalled();
  });
});

describe('RamadanDayRows', () => {
  it('says "not marked", never "missed", and can be marked later', async () => {
    await render(<RamadanDayRows day={DAY} isExempt={false} isha={null} />);
    expect(screen.getByText('not marked')).toBeTruthy();
    expect(screen.queryByText(/miss/i)).toBeNull();
    await press('ramadan-fast-row-seal');
    expect(screen.getByText('marked')).toBeTruthy();
  });

  it('takes "did not fast" in two taps, and then stops offering it', async () => {
    await render(<RamadanDayRows day={DAY} isExempt={false} isha={null} />);
    expect(screen.queryByTestId('ramadan-fast-row-choices')).toBeNull();
    await press('ramadan-fast-row-not-fasted');
    await press('ramadan-fast-row-choices-owed');
    expect(markNotFasting).toHaveBeenCalledWith(DAY, 'owed', expect.any(Function));
    expect(screen.getByText('Not fasting')).toBeTruthy();
    expect(screen.getByText('to make up later')).toBeTruthy();
    expect(screen.queryByTestId('ramadan-fast-row-not-fasted')).toBeNull();
  });

  it('says an excused day is made up later, and offers nothing', async () => {
    await render(<RamadanDayRows day={DAY} isExempt isha={TIMES.isha} />);
    expect(screen.getByText('to make up later')).toBeTruthy();
    expect(screen.queryByTestId('ramadan-fast-row-not-fasted')).toBeNull();
  });

  it('is absent on an ordinary day', async () => {
    await render(<RamadanDayRows day="2027-04-07" isExempt={false} isha={TIMES.isha} />);
    expect(screen.toJSON()).toBeNull();
  });

  it('adds the night before a fast once Isha has started, the last evening of Shaʿban included', async () => {
    jest.setSystemTime(new Date(2027, 1, 8, 9));
    await render(
      <RamadanDayRows day="2027-02-07" isExempt={false} isha={new Date(2027, 1, 7, 18, 36)} />
    );
    expect(screen.queryByTestId('ramadan-fast-row')).toBeNull();
    await press('ramadan-taraweeh-row-seal');
    expect(toggle).toHaveBeenLastCalledWith('2027-02-07', 'taraweeh', expect.any(Function));
  });
});

/** The card on another prayer day, with that day's instants. */
async function cardOn(day: string, hour: number, minute = 0) {
  const [year, month, date] = day.split('-').map(Number);
  const asOf = new Date(year, month - 1, date, hour, minute).getTime();
  jest.setSystemTime(asOf);
  await render(
    <RamadanCard
      day={day}
      times={{
        maghrib: new Date(year, month - 1, date, 17, 20),
        isha: new Date(year, month - 1, date, 18, 42),
        nextFajr: new Date(year, month - 1, date + 1, 5, 35),
      }}
      asOf={asOf}
      onSetFirstDay={onSetFirstDay}
      onFill={onFill}
    />
  );
}

const dates = () => useSettingsStore.getState().calculation.ramadanDates?.[1448];

describe('the dates (D229)', () => {
  it('gives very large text the whole width, with the button under it', async () => {
    const direction = (testID: string) =>
      StyleSheet.flatten(screen.getByTestId(testID).props.style)?.flexDirection;
    const window = Dimensions.get('window');
    const device = Dimensions.get('screen');
    try {
      Dimensions.set({ window: { ...window, fontScale: 1 }, screen: device });
      await cardOn('2027-01-25', 13);
      expect(direction('ramadan-card-soon')).toBe('row');
      await screen.unmount();
      Dimensions.set({ window: { ...window, fontScale: 3 }, screen: device });
      await cardOn('2027-01-25', 13);
      expect(direction('ramadan-card-soon')).toBeUndefined();
      await cardOn('2027-02-08', 13);
      expect(direction('ramadan-card')).toBeUndefined();
    } finally {
      Dimensions.set({ window, screen: device });
    }
  });

  it('counts down from two weeks before, and says the date is only expected', async () => {
    await cardOn('2027-01-24', 13);
    expect(screen.toJSON()).toBeNull();
    await cardOn('2027-01-25', 13);
    expect(screen.getByText('in about 14 days')).toBeTruthy();
    expect(screen.getByText('Expected Monday, February 8')).toBeTruthy();
    await press('ramadan-card-set-date');
    expect(onSetFirstDay).toHaveBeenCalled();
  });

  it('names the date plainly once it is set', async () => {
    useSettingsStore.getState().setRamadanDates(1448, { first: '2027-02-09' });
    await cardOn('2027-02-06', 13);
    expect(screen.getByText('in 3 days')).toBeTruthy();
    expect(screen.getByText('Starts Tuesday, February 9')).toBeTruthy();
    expect(screen.getByText('Change')).toBeTruthy();
  });

  it.each([
    ['yes', '2027-02-08'],
    ['no', '2027-02-09'],
  ])('asks on the evening before, and "%s" stores the first day', async (answer, first) => {
    await cardOn('2027-02-07', 18);
    expect(screen.getByText('Does Ramadan start tomorrow?')).toBeTruthy();
    await press(`ramadan-card-start-${answer}`);
    expect(dates()).toEqual({ first });
    expect(screen.queryByText('Does Ramadan start tomorrow?')).toBeNull();
  });

  it('says "today" past midnight, for the same day', async () => {
    await cardOn('2027-02-07', 25);
    expect(screen.getByText('Does Ramadan start today, Monday?')).toBeTruthy();
    await press('ramadan-card-start-yes');
    expect(dates()).toEqual({ first: '2027-02-08' });
  });

  it('asks about Eid on the evening of day 29, not before', async () => {
    await cardOn('2027-03-08', 13);
    expect(screen.queryByText('Is tomorrow Eid?')).toBeNull();
    await cardOn('2027-03-08', 18);
    expect(screen.getByText('Is tomorrow Eid?')).toBeTruthy();
    expect(screen.getByText('If you fast tomorrow, suhoor ends at 5:35 am.')).toBeTruthy();
    await press('ramadan-card-eid-no');
    expect(dates()).toEqual({ first: '2027-02-08', eid: '2027-03-10' });
  });

  it('claims nothing on an unanswered day 30, and asks once more', async () => {
    await cardOn('2027-03-09', 9);
    expect(screen.queryByText('Eid Mubarak')).toBeNull();
    expect(screen.getByText('Is today Eid?')).toBeTruthy();
    await press('ramadan-card-eid-yes');
    expect(screen.getByText('Eid Mubarak')).toBeTruthy();
    expect(screen.queryByText(/You fasted/)).toBeNull();
  });

  it('counts the marked fasts on Eid, and lets the day be a fast after all', async () => {
    useSettingsStore.getState().setRamadanDates(1448, { eid: '2027-03-09' });
    useRamadanStore.setState({
      marks: { '2027-02-08': { fast: 'done' }, '2027-02-09': { fast: 'done' } },
    });
    await cardOn('2027-03-09', 9);
    expect(screen.getByText('You fasted 2 days this Ramadan.')).toBeTruthy();
    await press('ramadan-card-eid-still-fasting');
    expect(dates()?.eid).toBe('2027-03-10');
    expect(screen.queryByText('Eid Mubarak')).toBeNull();
  });

  it('takes a wrong Eid answer back the same evening', async () => {
    useSettingsStore.getState().setRamadanDates(1448, { eid: '2027-03-09' });
    await cardOn('2027-03-08', 20);
    expect(screen.getByText('Tomorrow is Eid.')).toBeTruthy();
    await press('ramadan-card-change');
    expect(dates()?.eid).toBeUndefined();
  });
});
