import { Category } from '../models/category-data.model';
import { CategoryLimitPreview } from '../models/category.model';
import { Entry } from '../models/entry.model';
import { getPeriodKey } from './period';

export function getCategoryProgress(
  category: Category,
  entries: readonly Entry[],
  activePeriodKey: string,
): CategoryLimitPreview {
  let consumed = 0;
  for (const entry of entries) {
    const periodKey = entry.period === category.period
      ? entry.periodKey
      : getPeriodKey(new Date(entry.occurredAt), category.period, entry.timeZone);
    if (periodKey !== activePeriodKey) continue;

    if (entry.type === 'monetary' && category.type === 'monetary' && entry.currency === category.currency) {
      consumed += entry.amountMinorUnits;
    }
    if (entry.type === 'quantity' && category.type === 'quantity' && entry.unit === category.unit) {
      consumed += entry.amount;
    }
  }

  return {
    id: category.id,
    name: category.name,
    type: category.type,
    unit: category.type === 'monetary' ? category.currency : category.unit,
    period: category.period,
    limit: category.type === 'monetary' ? category.limitMinorUnits : category.limit,
    consumed,
  };
}
