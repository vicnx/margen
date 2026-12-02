import { Category } from '../models/category-data.model';
import { CategoryHistory, Entry } from '../models/entry.model';
import { getCategoryProgress, getHistoryPeriodProgress } from './category-progress';
import {
  groupDaysByPeriod,
  groupEntriesByDay,
  sumEntryAmounts,
  summarizeEntryDays,
} from './entry-history';
import { getCalendarPeriodKey } from './period';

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
