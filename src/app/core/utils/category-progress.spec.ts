import { MonetaryCategory } from '../models/category-data.model';
import { CategoryProgress } from '../models/category.model';
import { MonetaryEntry } from '../models/entry.model';
import { getCategoryProgress, getHistoryPeriodProgress } from './category-progress';
import { groupEntriesByDay, sumEntryAmounts } from './entry-history';

describe('getCategoryProgress', () => {
  it('totals matching entries in the current period after changing its frequency', () => {
    const category: MonetaryCategory = {
      id: 'food',
      name: 'Alimentación',
      type: 'monetary',
      currency: 'EUR',
      limitMinorUnits: 10_000,
      period: 'monthly',
      createdAt: '2026-01-01',
      updatedAt: '2026-02-01',
      archived: false,
    };
    const entry: MonetaryEntry = {
      id: 'expense',
      categoryId: category.id,
      categoryNameSnapshot: 'Comida',
      type: 'monetary',
      currency: 'EUR',
      amountMinorUnits: 8000,
      limitMinorUnitsSnapshot: 9000,
      period: 'weekly',
      periodKey: '2026-W05',
      timeZone: 'Europe/Madrid',
      occurredAt: '2026-01-31T23:15:00Z',
      note: '',
    };

    const entriesByDay = groupEntriesByDay([
      entry,
      { ...entry, id: 'previous', occurredAt: '2026-01-31T10:00:00Z' },
      { ...entry, id: 'other-currency', currency: 'USD' },
      { ...entry, id: 'other-category', categoryId: 'other' },
    ]);
    const progress = getCategoryProgress(category, entriesByDay, '2026-02-01');

    expect(progress.consumed).toBe(8000);
    expect(progress.limit).toBe(10_000);
    expect(entry.periodKey).toBe('2026-W05');
  });
});

describe('getHistoryPeriodProgress', () => {
  const current: CategoryProgress = {
    name: 'Comidas',
    type: 'monetary',
    unit: 'EUR',
    period: 'monthly',
    limit: 30_000,
    consumed: 0,
  };
  const expense: MonetaryEntry = {
    id: 'older',
    categoryId: 'meals',
    categoryNameSnapshot: current.name,
    type: 'monetary',
    currency: 'EUR',
    amountMinorUnits: 4000,
    limitMinorUnitsSnapshot: 15_000,
    period: 'monthly',
    periodKey: '2026-02',
    timeZone: 'Europe/Madrid',
    occurredAt: '2026-02-20T12:00:00Z',
    createdAt: '2026-02-20T12:00:00Z',
    note: '',
  };

  it('uses the last compatible snapshot for past periods and the live limit for the active period', () => {
    const entries = [
      expense,
      {
        ...expense,
        id: 'added-later',
        createdAt: '2026-02-24T12:00:00Z',
        limitMinorUnitsSnapshot: 20_000,
      },
      {
        ...expense,
        id: 'weekly',
        period: 'weekly' as const,
        createdAt: '2026-02-26T12:00:00Z',
        limitMinorUnitsSnapshot: 5000,
      },
    ];
    const totals = sumEntryAmounts(entries);

    expect(getHistoryPeriodProgress(current, entries, totals, false)[0]).toMatchObject({
      limitSource: 'recorded',
      progress: { limit: 20_000, consumed: 12_000 },
    });
    expect(getHistoryPeriodProgress(current, entries, totals, true)[0]).toMatchObject({
      limitSource: 'current',
      progress: { limit: 30_000, consumed: 12_000 },
    });
  });

  it('keeps currencies separate and preserves a recorded zero limit', () => {
    const entries = [
      { ...expense, limitMinorUnitsSnapshot: 0 },
      { ...expense, id: 'usd', currency: 'USD', period: 'weekly' as const },
    ];
    const results = getHistoryPeriodProgress(current, entries, sumEntryAmounts(entries), false);

    expect(results).toMatchObject([
      { limitSource: 'recorded', progress: { unit: 'EUR', limit: 0, consumed: 4000 } },
      { limitSource: 'unavailable', progress: { unit: 'USD', limit: 0, consumed: 4000 } },
    ]);
  });
});
