import { Category } from '../models/category-data.model';
import { CategoryHistory, CategoryTrendPeriod, Entry } from '../models/entry.model';
import { getCategoryProgress, getHistoryPeriodProgress } from './category-progress';
import {
  groupDaysByPeriod,
  groupEntriesByDay,
  sumEntryAmounts,
  summarizeEntryDays,
} from './entry-history';
import { getCalendarPeriodKey, getCalendarPeriodStart, shiftCalendarDate } from './period';

export function buildCategoryHistory(
  category: Category,
  entries: readonly Entry[],
  today: string,
): CategoryHistory {
  const categoryEntries = entries.filter((entry) => entry.categoryId === category.id);
  const entriesByDay = groupEntriesByDay(categoryEntries);
  const currentProgress = getCategoryProgress(category, entriesByDay, today);
  const currentKey = getCalendarPeriodKey(today, category.period);
  const days = summarizeEntryDays(entriesByDay, today);
  const periods = groupDaysByPeriod(days, category.period, today).map((period) => {
    const periodEntries = period.days.flatMap((day) => day.entries);
    const totals = sumEntryAmounts(periodEntries);
    return {
      ...period,
      totals,
      progress: getHistoryPeriodProgress(
        currentProgress,
        periodEntries,
        totals,
        period.key >= currentKey,
      ),
    };
  });

  return {
    currentProgress,
    periods,
    totals: sumEntryAmounts(categoryEntries),
    dayCount: days.length,
  };
}

export function getCategoryTrend(history: CategoryHistory, today: string): CategoryTrendPeriod[] {
  const { period, type, unit } = history.currentProgress;
  const totalsByPeriod = new Map(history.periods.map(({ key, totals }) => [key, totals]));
  const trend: CategoryTrendPeriod[] = [];
  let start = getCalendarPeriodStart(today, period);

  for (let index = 0; index < 6; index++) {
    start = shiftCalendarDate(start, period, -1);
    const key = getCalendarPeriodKey(start, period);
    const amount = totalsByPeriod
      .get(key)
      ?.find((total) => total.type === type && total.unit === unit)?.amount;
    trend.push({ start, amount: amount ?? null });
  }

  return trend.reverse();
}
