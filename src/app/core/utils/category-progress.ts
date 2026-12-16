import { Category } from '../models/category-data.model';
import { CategoryProgress, PeriodType } from '../models/category.model';
import { Entry, EntryPeriodProgress, EntryTotal } from '../models/entry.model';
import { getEntryAmount, getEntryRecordedAt, sumAmounts } from './entry-history';
import { getCalendarPeriodKey } from './period';

export function getCategoryProgress(
  category: Category,
  entriesByDay: ReadonlyMap<string, readonly Entry[]>,
  day: string,
): CategoryProgress {
  const activePeriodKey = getCalendarPeriodKey(day, category.period);
  const unit = category.type === 'monetary' ? category.currency : category.unit;
  const amounts: number[] = [];
  for (const [date, entries] of entriesByDay) {
    if (getCalendarPeriodKey(date, category.period) !== activePeriodKey) continue;

    for (const entry of entries) {
      if (entry.categoryId !== category.id || entry.type !== category.type) continue;
      const entryAmount = getEntryAmount(entry);
      if (entryAmount.unit === unit) amounts.push(entryAmount.amount);
    }
  }

  return {
    name: category.name,
    type: category.type,
    unit,
    period: category.period,
    limit: category.type === 'monetary' ? category.limitMinorUnits : category.limit,
    consumed: sumAmounts(category.type, amounts),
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
    const recordedLimit =
      useCurrentLimit && matchesCurrent
        ? undefined
        : getRecordedLimit(entries, total, current.period);
    const limitSource =
      recordedLimit !== undefined ? 'recorded' : matchesCurrent ? 'current' : 'unavailable';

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

function getRecordedLimit(
  entries: readonly Entry[],
  total: EntryTotal,
  period: PeriodType,
): number | undefined {
  let latest = '';
  let limit: number | undefined;
  for (const entry of entries) {
    if (entry.period !== period || entry.type !== total.type) continue;

    const unit = entry.type === 'monetary' ? entry.currency : entry.unit;
    const recordedAt = getEntryRecordedAt(entry);
    if (unit !== total.unit || recordedAt <= latest) continue;

    latest = recordedAt;
    limit = entry.type === 'monetary' ? entry.limitMinorUnitsSnapshot : entry.limitSnapshot;
  }
  return limit;
}
