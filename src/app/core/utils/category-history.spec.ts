import { MonetaryCategory } from '../models/category-data.model';
import { MonetaryEntry } from '../models/entry.model';
import { buildCategoryHistory } from './category-history';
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
      limitSource: 'current', progress: { consumed: 250, limit: 20_000 },
    });
    expect(history.periods[1]!.progress[0]).toMatchObject({
      limitSource: 'recorded', progress: { consumed: 3950, limit: 15_000 },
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
});
