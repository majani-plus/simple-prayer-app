import { createTestDb, type TestDb } from '../db/__tests__/testDb';
import { listRamadanLogs } from '../db/queries';
import { createRamadanStore, type RamadanStoreDeps } from './ramadanStore';

jest.mock('./trackingStore', () => ({ getTrackingActions: jest.fn() }));

const DAY = '2027-02-16';
let harness: TestDb;

beforeEach(() => {
  harness = createTestDb();
});
afterEach(() => {
  harness.close();
});

const makeStore = (deps: Partial<RamadanStoreDeps> = {}) =>
  createRamadanStore({
    getDb: () => harness.db,
    canMark: () => true,
    now: () => 1000,
    scheduleWrite: (run) => run(),
    ...deps,
  });

it('marks, stores and clears one seal without touching the other', () => {
  const store = makeStore();
  store.getState().toggle(DAY, 'fast');
  store.getState().toggle(DAY, 'taraweeh');
  expect(store.getState().marks[DAY]).toEqual({ fast: true, taraweeh: true });
  expect(listRamadanLogs(harness.db)).toEqual([
    { day: DAY, kind: 'fast', status: 'done', loggedAt: 1000, updatedAt: 1000 },
    { day: DAY, kind: 'taraweeh', status: 'done', loggedAt: 1000, updatedAt: 1000 },
  ]);

  store.getState().toggle(DAY, 'fast');
  expect(store.getState().marks[DAY]).toEqual({ taraweeh: true });
  expect(listRamadanLogs(harness.db, DAY).map((log) => log.kind)).toEqual(['taraweeh']);
});

it('reads what an earlier session stored, and toggles from it', () => {
  makeStore().getState().toggle(DAY, 'fast');
  const next = makeStore();
  next.getState().toggle(DAY, 'fast');
  expect(listRamadanLogs(harness.db)).toEqual([]);

  makeStore().getState().toggle(DAY, 'fast');
  const reader = makeStore();
  reader.getState().loadDay(DAY);
  expect(reader.getState().marks[DAY]).toEqual({ fast: true });
});

it('changes the cache before the write, and a re-read in between does not undo it', () => {
  const queue: (() => void)[] = [];
  const store = makeStore({ scheduleWrite: (run) => void queue.push(run) });
  store.getState().toggle(DAY, 'fast');
  store.getState().loadDay(DAY);
  expect(store.getState().marks[DAY]).toEqual({ fast: true });
  expect(listRamadanLogs(harness.db)).toEqual([]);
  // Two quick taps land in order and end where the finger left it.
  store.getState().toggle(DAY, 'fast');
  queue.forEach((run) => run());
  expect(listRamadanLogs(harness.db)).toEqual([]);
});

it('refuses a day that cannot be marked', () => {
  const store = makeStore({ canMark: () => false });
  expect(store.getState().toggle(DAY, 'fast')).toBe(false);
  expect(store.getState().marks[DAY]).toBeUndefined();
  expect(listRamadanLogs(harness.db)).toEqual([]);
});

it('puts the seal back and says so when the write fails', () => {
  const failed = jest.fn();
  const store = makeStore({
    getDb: () => {
      throw new Error('closed');
    },
  });
  expect(store.getState().toggle(DAY, 'fast', failed)).toBe(true);
  expect(store.getState().marks[DAY]).toEqual({});
  expect(failed).toHaveBeenCalledTimes(1);
});
