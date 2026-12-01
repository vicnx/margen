import { MonetaryCategory } from '../models/category-data.model';
import { MonetaryEntry } from '../models/entry.model';
import { getCategoryProgress } from './category-progress';

describe('getCategoryProgress', () => {
  it('totals matching entries in the current period after changing its frequency', () => {
    const category: MonetaryCategory = {
      id: 'food', name: 'Alimentación', type: 'monetary', currency: 'EUR', limitMinorUnits: 10_000,
      period: 'monthly', createdAt: '2026-01-01', updatedAt: '2026-02-01', archived: false,
    };
    const entry: MonetaryEntry = {
      id: 'expense', categoryId: category.id, categoryNameSnapshot: 'Comida',
      type: 'monetary', currency: 'EUR', amountMinorUnits: 8000, limitMinorUnitsSnapshot: 9000,
      period: 'weekly', periodKey: '2026-W05', timeZone: 'Europe/Madrid',
      occurredAt: '2026-01-31T23:15:00Z', note: '',
    };

    const progress = getCategoryProgress(category, [
      entry,
      { ...entry, id: 'previous', occurredAt: '2026-01-31T10:00:00Z' },
      { ...entry, id: 'other-currency', currency: 'USD' },
    ], '2026-02');

    expect(progress.consumed).toBe(8000);
    expect(progress.limit).toBe(10_000);
    expect(entry.periodKey).toBe('2026-W05');
  });
});
