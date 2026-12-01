import { Category } from '../models/category-data.model';
import { CategoryProgress, PeriodType } from '../models/category.model';
import { Entry, EntryPeriodProgress, EntryTotal } from '../models/entry.model';
import { getCalendarPeriodKey, getPeriodKey } from './period';

export function getCategoryProgress(
  category: Category,
  entries: readonly Entry[],
  day: string,
): CategoryProgress {
  const activePeriodKey = getCalendarPeriodKey(day, category.period);
  let consumed = 0;
  for (const entry of entries) {
    if (entry.categoryId !== category.id) continue;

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
    name: category.name,
    type: category.type,
    unit: category.type === 'monetary' ? category.currency : category.unit,
    period: category.period,
    limit: category.type === 'monetary' ? category.limitMinorUnits : category.limit,
    consumed,
  };
}

export function getHistoryPeriodProgress(
  current: CategoryProgress,
  entries: readonly Entry[],
  totals: readonly EntryTotal[],
  useCurrentLimit: boolean,
): EntryPeriodProgress[] {
  return totals.map((total) => {
    const matchesCurrent = total.type === current.type && total.unit === current.unit;
    const recordedLimit = useCurrentLimit && matchesCurrent
      ? undefined
      : getRecordedLimit(entries, total, current.period);
    const limitSource = recordedLimit !== undefined
      ? 'recorded'
      : matchesCurrent ? 'current' : 'unavailable';

    return {
      progress: {
        ...current,
        type: total.type,
        unit: total.unit,
        limit: recordedLimit ?? (matchesCurrent ? current.limit : 0),
        consumed: total.amount,
      },
      limitSource,
    };
  });
}

function getRecordedLimit(entries: readonly Entry[], total: EntryTotal, period: PeriodType): number | undefined {
  let latest = '';
  let limit: number | undefined;
  for (const entry of entries) {
    if (entry.period !== period || entry.type !== total.type) continue;

    const unit = entry.type === 'monetary' ? entry.currency : entry.unit;
    const recordedAt = entry.createdAt ?? entry.occurredAt;
    if (unit !== total.unit || recordedAt <= latest) continue;

    latest = recordedAt;
    limit = entry.type === 'monetary' ? entry.limitMinorUnitsSnapshot : entry.limitSnapshot;
  }
  return limit;
}
