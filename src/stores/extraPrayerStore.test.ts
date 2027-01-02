import { createTestDb, type TestDb } from '../db/__tests__/testDb';
import { listExtraPrayerLogs } from '../db/queries';
import { createExtraPrayerStore, type ExtraPrayerStoreDeps } from './extraPrayerStore';

jest.mock('./trackingStore', () => ({ getTrackingActions: jest.fn() }));

const DAY = '2027-01-02';
let harness: TestDb;

beforeEach(() => {
  harness = createTestDb();
});
afterEach(() => {
  harness.close();
});

const makeStore = (deps: Partial<ExtraPrayerStoreDeps> = {}) =>
  createExtraPrayerStore({
    getDb: () => harness.db,
    canMark: () => true,
    scheduleWrite: (run) => run(),
    ...deps,
  });
const stored = () => listExtraPrayerLogs(harness.db).map((log) => `${log.day} ${log.prayer}`);

it('marks, stores and clears one without touching the other', () => {
  const store = makeStore();
  store.getState().toggle(DAY, 'duha');
  store.getState().toggle(DAY, 'witr');
  expect(store.getState().marks[DAY]).toEqual({ duha: true, witr: true });
  expect(stored()).toEqual([`${DAY} duha`, `${DAY} witr`]);
  store.getState().toggle(DAY, 'duha');
  expect(store.getState().marks[DAY]).toEqual({ witr: true });
  expect(stored()).toEqual([`${DAY} witr`]);
});

it('reads what an earlier session stored, and toggles from it', () => {
  makeStore().getState().toggle(DAY, 'witr');
  const reader = makeStore();
  reader.getState().loadDay(DAY);
  expect(reader.getState().marks[DAY]).toEqual({ witr: true });
  makeStore().getState().toggle(DAY, 'witr');
  expect(stored()).toEqual([]);
});

it('refuses a day that cannot be marked', () => {
  const store = makeStore({ canMark: () => false });
  expect(store.getState().toggle(DAY, 'duha')).toBe(false);
  expect(stored()).toEqual([]);
});

it('puts the seal back and says so when the write fails', () => {
  const failed = jest.fn();
  const queue: (() => void)[] = [];
  let broken = false;
  const store = makeStore({
    getDb: () => {
      if (broken) throw new Error('disk full');
      return harness.db;
    },
    scheduleWrite: (run) => void queue.push(run),
  });
  store.getState().toggle(DAY, 'duha', failed);
  broken = true;
  queue.forEach((run) => run());
  expect(store.getState().marks[DAY]).toEqual({});
  expect(failed).toHaveBeenCalledTimes(1);
});
