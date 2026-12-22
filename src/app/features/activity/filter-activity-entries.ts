import { ActivityFilter } from '../../core/models/activity-filter.model';
import { Entry } from '../../core/models/entry.model';

export function filterActivityEntries(entries: Entry[], { type, categoryId }: ActivityFilter) {
  if (!type && !categoryId) return entries;
  return entries.filter(
    (entry) => (!type || entry.type === type) && (!categoryId || entry.categoryId === categoryId),
  );
}
