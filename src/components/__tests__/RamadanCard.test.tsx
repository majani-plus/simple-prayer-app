/**
 * The Ramadan card and the History row (D220).
 *
 * Which day is a fasting day and what the card names at an instant is `domain/ramadan`'s, tested
 * there. Asserted here is what the person meets: nothing at all outside Ramadan, a time and a seal
 * inside it, one tap to mark and one to clear, and never the word "missed".
 */

import { act, configure, fireEvent, render, screen } from '@testing-library/react-native';

import { RamadanCard, RamadanFastRow } from '../RamadanCard';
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

async function card(asOf: number, props: { day?: string; isExempt?: boolean } = {}) {
  jest.setSystemTime(asOf);
  await render(<RamadanCard day={DAY} times={TIMES} asOf={asOf} isExempt={false} {...props} />);
}

const press = async (testID: string) => {
  await act(async () => {
    fireEvent.press(screen.getByTestId(testID));
  });
};

const toggle = jest.fn((day: string, kind: 'fast' | 'taraweeh') => {
  useRamadanStore.setState((state) => ({
    marks: { ...state.marks, [day]: { ...state.marks[day], [kind]: state.marks[day]?.[kind] === undefined ? 'done' : undefined } },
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
  useSettingsStore.getState().setRamadanMode('auto');
  useSettingsStore.getState().setTimeFormat('12h');
  useRamadanStore.setState({ marks: {}, toggle, markNotFasting, loadDay: jest.fn() });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('RamadanCard', () => {
  it('names the iftar time by day, with the fast to mark and no Taraweeh', async () => {
    await card(at(13, 10));
    expect(screen.getByText('Iftar')).toBeTruthy();
    expect(screen.getByText('5:20 pm')).toBeTruthy();
    expect(screen.getByTestId('ramadan-card-countdown')).toBeTruthy();
    expect(screen.getByTestId('ramadan-card-fast').props.accessibilityLabel).toBe(
      'Fasted, not marked'
    );
    expect(screen.queryByTestId('ramadan-card-taraweeh')).toBeNull();
  });

  it('turns to suhoor at Maghrib and adds Taraweeh at Isha', async () => {
    await card(at(17, 30));
    expect(screen.getByText('Suhoor ends')).toBeTruthy();
    expect(screen.getByText('5:35 am')).toBeTruthy();
    expect(screen.queryByTestId('ramadan-card-taraweeh')).toBeNull();

    await screen.rerender(
      <RamadanCard day={DAY} times={TIMES} asOf={at(19)} isExempt={false} />
    );
    expect(screen.getByTestId('ramadan-card-taraweeh')).toBeTruthy();
    expect(screen.getByTestId('ramadan-card-fast')).toBeTruthy();
  });

  it('marks with one tap and clears with one more', async () => {
    await card(at(13));
    await press('ramadan-card-fast');
    expect(toggle).toHaveBeenLastCalledWith(DAY, 'fast', expect.any(Function));
    expect(screen.getByTestId('ramadan-card-fast').props.accessibilityLabel).toBe('Fasted, marked');
    await press('ramadan-card-fast');
    expect(screen.getByTestId('ramadan-card-fast').props.accessibilityLabel).toBe(
      'Fasted, not marked'
    );
  });

  it('asks nothing of an excused day', async () => {
    await card(at(19), { isExempt: true });
    const seal = screen.getByTestId('ramadan-card-fast');
    expect(seal.props.accessibilityLabel).toBe('Not fasting, to make up later');
    await press('ramadan-card-fast');
    expect(toggle).not.toHaveBeenCalled();
    expect(screen.queryByTestId('ramadan-card-taraweeh')).toBeNull();
  });

  it('renders nothing on an ordinary day or with the setting off', async () => {
    await card(at(13), { day: '2027-04-16' });
    expect(screen.toJSON()).toBeNull();
    await act(async () => useSettingsStore.getState().setRamadanMode('off'));
    await screen.rerender(<RamadanCard day={DAY} times={TIMES} asOf={at(13)} isExempt={false} />);
    expect(screen.toJSON()).toBeNull();
  });
});

describe('RamadanFastRow', () => {
  it('says "not marked", never "missed", and can be marked later', async () => {
    await render(<RamadanFastRow day={DAY} isExempt={false} />);
    expect(screen.getByText('not marked')).toBeTruthy();
    expect(screen.queryByText(/miss/i)).toBeNull();
    await press('ramadan-fast-row-seal');
    expect(screen.getByText('marked')).toBeTruthy();
  });

  it('takes "did not fast" in two taps, and then stops offering it', async () => {
    await render(<RamadanFastRow day={DAY} isExempt={false} />);
    expect(screen.queryByTestId('ramadan-fast-row-choices')).toBeNull();
    await press('ramadan-fast-row-not-fasted');
    await press('ramadan-fast-row-choices-owed');
    expect(markNotFasting).toHaveBeenCalledWith(DAY, 'owed', expect.any(Function));
    expect(screen.getByText('Not fasting')).toBeTruthy();
    expect(screen.getByText('to make up later')).toBeTruthy();
    expect(screen.queryByTestId('ramadan-fast-row-not-fasted')).toBeNull();
  });

  it('says an excused day is made up later, and offers nothing', async () => {
    await render(<RamadanFastRow day={DAY} isExempt />);
    expect(screen.getByText('to make up later')).toBeTruthy();
    expect(screen.queryByTestId('ramadan-fast-row-not-fasted')).toBeNull();
  });

  it('is absent on a day that was not a fast, the last evening of Shaʿban included', async () => {
    await render(<RamadanFastRow day="2027-02-07" isExempt={false} />);
    expect(screen.toJSON()).toBeNull();
  });
});
