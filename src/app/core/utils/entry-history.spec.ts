import { MonetaryEntry, QuantityEntry } from '../models/entry.model';
import {
  groupDaysByPeriod,
  groupEntriesByDay,
  sumEntryAmounts,
  summarizeEntryDays,
} from './entry-history';

const expense: MonetaryEntry = {
  id: 'expense',
  categoryId: 'category',
  categoryNameSnapshot: 'Compras',
  type: 'monetary',
  currency: 'EUR',
  amountMinorUnits: 125,
  limitMinorUnitsSnapshot: 1000,
  period: 'weekly',
  periodKey: '2026-W14',
  timeZone: 'Europe/Madrid',
  occurredAt: '2026-03-31T22:30:00Z',
  note: '',
};

describe('summarizeEntryDays', () => {
  it('groups by the recorded local day even when two records share an instant and stored week', () => {
    const previousDay = { ...expense, id: 'past', timeZone: 'UTC' };
    const sameDay = {
      ...expense,
      id: 'later',
      amountMinorUnits: 230,
      occurredAt: '2026-04-01T10:00:00Z',
    };

    const entriesByDay = groupEntriesByDay([previousDay, sameDay, expense]);
    const days = summarizeEntryDays(entriesByDay, '2026-04-01');

    expect(days.map((day) => day.date)).toEqual(['2026-04-01', '2026-03-31']);
    expect(days[0]!.entries.map((entry) => entry.id)).toEqual(['later', 'expense']);
    expect(days[0]!.totals).toEqual([{ type: 'monetary', unit: 'EUR', amount: 355 }]);
  });

  it('starts with today, follows with earlier days, and puts future days last', () => {
    const entries = [
      { ...expense, id: 'later', occurredAt: '2026-04-04T10:00:00Z' },
      { ...expense, id: 'old', occurredAt: '2026-03-30T10:00:00Z' },
      { ...expense, id: 'tomorrow', occurredAt: '2026-04-02T10:00:00Z' },
      { ...expense, id: 'yesterday', occurredAt: '2026-03-31T10:00:00Z' },
      expense,
    ];

    const days = summarizeEntryDays(groupEntriesByDay(entries), '2026-04-01');
    expect(days.map((day) => day.date)).toEqual([
      '2026-04-01',
      '2026-03-31',
      '2026-03-30',
      '2026-04-02',
      '2026-04-04',
    ]);
  });
});

describe('sumEntryAmounts', () => {
  it('keeps small stored decimals that are represented in scientific notation', () => {
    const quantity: QuantityEntry = {
      ...expense,
      id: 'quantity',
      type: 'quantity',
      unit: 'kg',
      amount: 1e-8,
      limitSnapshot: 1,
    };

    expect(sumEntryAmounts([quantity, { ...quantity, id: 'other' }])[0]!.amount).toBe(2e-8);
  });

  it('preserves separate totals when previous records used a different type, currency or unit', () => {
    const quantity: QuantityEntry = {
      ...expense,
      id: 'quantity',
      type: 'quantity',
      unit: 'cajas',
      amount: 2,
      limitSnapshot: 10,
    };

    expect(
      sumEntryAmounts([
        expense,
        { ...expense, id: 'foreign', currency: 'USD' },
        quantity,
        { ...quantity, id: 'other-unit', unit: 'kg', amount: 1.5 },
        { ...quantity, id: 'second-quantity', amount: 3 },
      ]),
    ).toEqual([
      { type: 'monetary', unit: 'EUR', amount: 125 },
      { type: 'monetary', unit: 'USD', amount: 125 },
      { type: 'quantity', unit: 'cajas', amount: 5 },
      { type: 'quantity', unit: 'kg', amount: 1.5 },
    ]);
  });
});

describe('groupDaysByPeriod', () => {
  it('keeps individual days together in their ISO week across the New Year', () => {
    const entriesByDay = groupEntriesByDay([
      { ...expense, id: 'monday', occurredAt: '2021-01-04T10:00:00Z' },
      { ...expense, id: 'thursday', occurredAt: '2020-12-31T10:00:00Z' },
      { ...expense, id: 'sunday', occurredAt: '2021-01-03T10:00:00Z' },
    ]);

    const days = summarizeEntryDays(entriesByDay, '2021-01-04');
    const periods = groupDaysByPeriod(days, 'weekly', '2021-01-04');
    expect(periods.map((group) => group.key)).toEqual(['2021-W01', '2020-W53']);
    expect(periods[1]!.days.map((day) => day.date)).toEqual(['2021-01-03', '2020-12-31']);
  });
});
