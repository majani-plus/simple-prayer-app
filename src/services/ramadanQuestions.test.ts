/** The two Ramadan questions as the OS holds them (D229). When to ask is `domain/ramadanQuestions`. */

import {
  createFakeNotificationAdapter,
  createNotificationService,
  type SyncInput,
} from './notifications';
import { parseRamadanAnswer, RAMADAN_NO_ACTION, RAMADAN_YES_ACTION } from './ramadanQuestions';
import type { RamadanQuestion } from '../domain/ramadanQuestions';
import type { ReminderSettings } from '../domain/types';

const QUESTION: RamadanQuestion = {
  kind: 'start',
  day: '2027-02-07',
  year: 1448,
  at: new Date('2027-02-07T18:00:00Z'),
  expiresAt: new Date('2027-02-08T05:00:00Z'),
  answers: { yes: { first: '2027-02-08' }, no: { first: '2027-02-09' } },
};

const input = (patch: Partial<SyncInput> = {}): SyncInput => ({
  now: new Date('2027-02-07T09:00:00Z'),
  days: [],
  reminders: {} as ReminderSettings,
  statuses: {},
  exemptDays: new Set(),
  locale: 'en',
  ramadanQuestions: [QUESTION],
  ...patch,
});

function setup(platform: 'ios' | 'android' = 'android') {
  const adapter = createFakeNotificationAdapter({ platform });
  const service = createNotificationService(adapter, {
    translate: (key, params) => (params === undefined ? key : `${key}(${JSON.stringify(params)})`),
  });
  return { adapter, service };
}

it('schedules the question with its buttons and its dates, once', async () => {
  const { adapter, service } = setup();
  await service.sync(input());
  const [request] = [...adapter.scheduled.values()];
  expect(request).toMatchObject({
    title: 'notifications.ramadan.startTitle',
    body: 'notifications.ramadan.startBody({"date":"Monday, February 8"})',
    categoryId: 'ramadan-start',
    fireAt: QUESTION.at,
  });
  expect(adapter.categories.get('ramadan-start')?.actions).toEqual([
    { identifier: RAMADAN_YES_ACTION, title: 'ramadan.ask.yesTomorrow', opensApp: true },
    { identifier: RAMADAN_NO_ACTION, title: 'ramadan.ask.notYet', opensApp: true },
  ]);
  expect(parseRamadanAnswer(RAMADAN_NO_ACTION, request.data)).toEqual({
    year: 1448,
    dates: { first: '2027-02-09' },
  });

  await service.sync(input());
  expect(adapter.calls.schedule).toBe(1);
});

it('is taken back from the schedule and the tray once it is answered', async () => {
  const { adapter, service } = setup('ios');
  await service.sync(input());
  const [request] = [...adapter.scheduled.values()];
  adapter.scheduled.clear();
  adapter.presented.set(request.identifier, {
    ...request,
    data: { ...request.data },
  });

  const asked = new Date('2027-02-07T18:05:00Z');
  await service.sync(input({ now: asked }));
  expect(adapter.presented.size).toBe(1);
  expect(adapter.scheduled.size).toBe(0);

  await service.sync(input({ now: asked, ramadanQuestions: [] }));
  expect(adapter.presented.size).toBe(0);
});

it('is replaced when the language changes, and goes with everything else on cancelAll', async () => {
  const { adapter, service } = setup();
  await service.sync(input());
  await service.sync(input({ locale: 'tr' }));
  expect([...adapter.scheduled.keys()]).toEqual([expect.stringMatching(/:tr$/)]);
  await service.cancelAll();
  expect(adapter.scheduled.size).toBe(0);
});

it('reads no answer from a plain tap or a payload it does not know', () => {
  expect(parseRamadanAnswer('prayed', { year: 1448, yes: { first: '2027-02-08' } })).toBeNull();
  expect(parseRamadanAnswer(RAMADAN_YES_ACTION, { year: 1448 })).toBeNull();
  expect(parseRamadanAnswer(RAMADAN_YES_ACTION, { year: 1448, yes: { first: 'x' } })).toBeNull();
});
