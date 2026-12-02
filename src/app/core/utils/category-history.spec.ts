import { MonetaryCategory, QuantityCategory } from '../models/category-data.model';
import { evaluateCategoryLimit } from '../models/category.model';
import { MonetaryEntry, QuantityEntry } from '../models/entry.model';
import { buildCategoryHistory, getCategoryTrend } from './category-history';
import { getCategoryProgress } from './category-progress';
import { groupEntriesByDay } from './entry-history';

describe('buildCategoryHistory', () => {
  const category: MonetaryCategory = {
    id: 'meals',
    name: 'Comidas',
    type: 'monetary',
    currency: 'EUR',
    period: 'monthly',
    limitMinorUnits: 20_000,
    createdAt: '2025-12-01T10:00:00Z',
    updatedAt: '2026-01-01T10:00:00Z',
    archived: false,
  };
  const expense: MonetaryEntry = {
    id: 'current',
    categoryId: category.id,
    categoryNameSnapshot: category.name,
    type: 'monetary',
    currency: 'EUR',
    period: 'monthly',
    periodKey: '2025-12',
    occurredAt: '2025-12-31T23:15:00Z',
    timeZone: 'Europe/Madrid',
    limitMinorUnitsSnapshot: 15_000,
    amountMinorUnits: 250,
    note: '',
  };

  it('uses the recorded local day for progress and history when a stored period key disagrees', () => {
    const entries = [
      expense,
      { ...expense, id: 'past', timeZone: 'UTC', amountMinorUnits: 3950 },
      { ...expense, id: 'foreign', currency: 'USD', amountMinorUnits: 700 },
      { ...expense, id: 'future', occurredAt: '2026-03-01T10:00:00Z', amountMinorUnits: 3100 },
      { ...expense, id: 'other', categoryId: 'other', amountMinorUnits: 900 },
    ];

    const history = buildCategoryHistory(category, entries, '2026-01-01');
    expect(history.currentProgress).toEqual(
      getCategoryProgress(category, groupEntriesByDay(entries), '2026-01-01'),
    );
    expect(history.currentProgress).toMatchObject({ consumed: 250, limit: 20_000 });
    expect(history.periods.map((period) => period.key)).toEqual(['2026-01', '2025-12', '2026-03']);
    expect(history.periods[0]!.progress[0]).toMatchObject({
      limitSource: 'current',
      progress: { consumed: 250, limit: 20_000 },
    });
    expect(history.periods[1]!.progress[0]).toMatchObject({
      limitSource: 'recorded',
      progress: { consumed: 3950, limit: 15_000 },
    });
    expect(history.totals).toEqual([
      { type: 'monetary', unit: 'EUR', amount: 7300 },
      { type: 'monetary', unit: 'USD', amount: 700 },
    ]);
    expect(history.dayCount).toBe(3);
    expect(expense.periodKey).toBe('2025-12');
  });

  it('shows the configured limit and an empty history for a new category', () => {
    const history = buildCategoryHistory(category, [], '2026-01-01');

    expect(history.currentProgress).toMatchObject({ consumed: 0, limit: 20_000 });
    expect(history).toMatchObject({ periods: [], totals: [], dayCount: 0 });
  });

  it('reaches the same exact limit in current progress and period totals after many decimal entries', () => {
    const quantity: QuantityCategory = {
      ...category,
      type: 'quantity',
      unit: 'unidades',
      limit: 10,
    };
    const entry: QuantityEntry = {
      ...expense,
      type: 'quantity',
      unit: quantity.unit,
      amount: 0.1,
      limitSnapshot: quantity.limit,
    };
    const entries = Array.from({ length: 100 }, (_, index) => ({
      ...entry,
      id: `${index}`,
      occurredAt: index < 50 ? '2026-01-01T10:00:00Z' : '2026-01-02T10:00:00Z',
    }));

    const history = buildCategoryHistory(quantity, entries, '2026-01-02');
    expect(history.totals[0]!.amount).toBe(10);
    expect(history.periods[0]!.days.map((day) => day.totals[0]!.amount)).toEqual([5, 5]);
    for (const progress of [history.currentProgress, history.periods[0]!.progress[0]!.progress]) {
      expect(evaluateCategoryLimit(progress)).toEqual({
        status: 'exceeded',
        percentage: 100,
        remaining: 0,
      });
    }
  });

  it('compares the last six completed months in order using only the current type and currency', () => {
    const today = '2026-01-03';
    const history = buildCategoryHistory(
      category,
      [
        { ...expense, id: 'outside', occurredAt: '2025-06-30T12:00:00Z' },
        { ...expense, id: 'december', occurredAt: '2025-12-01T12:00:00Z', amountMinorUnits: 1230 },
        { ...expense, id: 'other-currency', occurredAt: '2025-11-20T12:00:00Z', currency: 'USD' },
        {
          ...expense,
          id: 'other-type',
          type: 'quantity',
          unit: 'EUR',
          amount: 25,
          limitSnapshot: 100,
          occurredAt: '2025-12-15T12:00:00Z',
        },
        { ...expense, id: 'january', occurredAt: '2026-01-02T12:00:00Z' },
        { ...expense, id: 'next', occurredAt: '2026-02-01T12:00:00Z' },
      ],
      today,
    );

    expect(getCategoryTrend(history, today)).toEqual([
      { start: '2025-07-01', amount: null },
      { start: '2025-08-01', amount: null },
      { start: '2025-09-01', amount: null },
      { start: '2025-10-01', amount: null },
      { start: '2025-11-01', amount: null },
      { start: '2025-12-01', amount: 1230 },
    ]);
  });

  it.each([
    { period: 'daily', earliest: '2025-12-30', latest: '2026-01-04' },
    { period: 'weekly', earliest: '2025-11-24', latest: '2025-12-29' },
  ] as const)('uses closed $period calendar periods and the stored time zone', (expected) => {
    const today = '2026-01-05';
    const quantity: QuantityCategory = {
      ...category,
      period: expected.period,
      type: 'quantity',
      unit: 'unidades',
      limit: 10,
    };
    const entry: QuantityEntry = {
      ...expense,
      type: 'quantity',
      unit: quantity.unit,
      amount: 2.5,
      limitSnapshot: 10,
      occurredAt: '2026-01-05T00:30:00Z',
      timeZone: 'America/New_York',
    };
    const trend = getCategoryTrend(buildCategoryHistory(quantity, [entry], today), today);

    expect(trend).toHaveLength(6);
    expect(trend[0]).toEqual({ start: expected.earliest, amount: null });
    expect(trend.at(-1)).toEqual({ start: expected.latest, amount: 2.5 });
  });
});
