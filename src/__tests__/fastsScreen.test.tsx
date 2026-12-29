/**
 * Days fasted and fasts to make up (D224): the screen and History's card, on the real store with
 * its database writes held back.
 */

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import FastsScreen from '@/app/fasts';
import { FastingCard } from '@/components/FastingCard';
import { initI18n } from '@/i18n';
import { useRamadanStore } from '@/stores/ramadanStore';
import { useTrackingStore } from '@/stores/trackingStore';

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
jest.mock('expo-router', () => ({ useRouter: () => ({ canGoBack: () => true, back: jest.fn() }) }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const adjustOwed = jest.fn((delta: number) =>
  useRamadanStore.setState((state) => ({ owedAdjust: (state.owedAdjust ?? 0) + delta }))
);

const press = (testID: string) =>
  act(async () => {
    fireEvent.press(screen.getByTestId(testID));
  });

beforeAll(() => {
  initI18n();
});

beforeEach(() => {
  adjustOwed.mockClear();
  useTrackingStore.setState({ hydrated: true, exemptPeriods: [], todayDay: () => '2027-02-20' });
  useRamadanStore.setState({ marks: {}, owedAdjust: 0, loadAll: jest.fn(), adjustOwed });
});

describe('FastsScreen', () => {
  it('counts down one tap at a time, to nothing left', async () => {
    useRamadanStore.setState({
      marks: { '2027-02-09': { fast: 'owed' }, '2027-02-10': { fast: 'owed' } },
    });
    await render(<FastsScreen />);
    expect(screen.getByLabelText('2 fasts still to make up')).toBeTruthy();
    await press('fasts-make-up');
    expect(screen.getByLabelText('1 fast still to make up')).toBeTruthy();
    await press('fasts-make-up');
    expect(screen.getByText('No fasts to make up')).toBeTruthy();
    expect(screen.queryByTestId('fasts-make-up')).toBeNull();
  });

  it('counts excused days in Ramadan', async () => {
    useTrackingStore.setState({
      exemptPeriods: [{ startDay: '2027-02-12', endDay: '2027-02-16', createdAt: 0 }],
    });
    await render(<FastsScreen />);
    expect(screen.getByLabelText('5 fasts still to make up')).toBeTruthy();
  });

  it('adds one that shows, even after days were corrected below what was made up', async () => {
    useRamadanStore.setState({ owedAdjust: -2 });
    await render(<FastsScreen />);
    expect(screen.getByTestId('fasts-none')).toBeTruthy();
    await press('fasts-add');
    expect(screen.getByLabelText('1 fast still to make up')).toBeTruthy();
  });
});

describe('FastingCard', () => {
  it('is absent for somebody who marks nothing', async () => {
    await render(<FastingCard onPress={jest.fn()} />);
    expect(screen.toJSON()).toBeNull();
  });

  it('says what was done and what is left, and leaves out a zero', async () => {
    useRamadanStore.setState({
      marks: {
        '2027-02-08': { fast: 'done' },
        '2027-02-09': { fast: 'done' },
        '2027-02-10': { fast: 'owed' },
      },
    });
    await render(<FastingCard onPress={jest.fn()} />);
    expect(screen.getByTestId('fasting-card').props.accessibilityLabel).toBe(
      'Ramadan 1448, 2 days fasted, 1 fast to make up'
    );
    expect(screen.queryByTestId('fasting-card-taraweeh')).toBeNull();
  });
});
