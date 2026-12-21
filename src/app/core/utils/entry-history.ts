import { CategoryType, PeriodType } from '../models/category.model';
import { Entry, EntryDay, EntryPeriod, EntryTotal } from '../models/entry.model';
import { sumDecimalAmounts } from './decimal-amount';
import { getCalendarPeriodKey, getPeriodKey } from './period';

export function getEntryDay(entry: Entry): string {
  return getPeriodKey(new Date(entry.occurredAt), 'daily', entry.timeZone);
}

export function getEntryRecordedAt(entry: Entry): string {
  return entry.createdAt ?? entry.occurredAt;
}

export function getEntryRecordedTime(entry: Entry, locale: string) {
  const timestamp = getEntryRecordedAt(entry);
  const date = new Date(timestamp);
  const hour = new Intl.DateTimeFormat(locale, {
    timeZone: entry.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  return { timestamp, hour, day: getPeriodKey(date, 'daily', entry.timeZone) };
}

export function getEntryCalendarPeriod(entry: Entry, period: PeriodType): string {
  return getCalendarPeriodKey(getEntryDay(entry), period);
}

export function getEntryAmount(entry: Entry): EntryTotal {
  return entry.type === 'monetary'
    ? { type: entry.type, unit: entry.currency, amount: entry.amountMinorUnits }
    : { type: entry.type, unit: entry.unit, amount: entry.amount };
}

export function sumEntryAmounts(entries: readonly Entry[]): EntryTotal[] {
  const groups = new Map<string, { type: CategoryType; unit: string; amounts: number[] }>();
  for (const entry of entries) {
    const { type, unit, amount } = getEntryAmount(entry);
    const key = `${type}:${unit}`;
    const group = groups.get(key);
    if (group) group.amounts.push(amount);
    else groups.set(key, { type, unit, amounts: [amount] });
  }
  return Array.from(groups.values(), ({ type, unit, amounts }) => ({
    type,
    unit,
    amount: sumAmounts(type, amounts),
  }));
}

export function sumAmounts(type: CategoryType, amounts: readonly number[]): number {
  return type === 'quantity'
    ? sumDecimalAmounts(amounts)
    : amounts.reduce((total, amount) => total + amount, 0);
}

export function groupEntriesByDay(
  entries: readonly Entry[],
): ReadonlyMap<string, readonly Entry[]> {
  const byDay = new Map<string, Entry[]>();
  for (const entry of entries) {
    const date = getEntryDay(entry);
    const dayEntries = byDay.get(date);
    if (dayEntries) dayEntries.push(entry);
    else byDay.set(date, [entry]);
  }

  return byDay;
}

export function summarizeEntryDays(
  entriesByDay: ReadonlyMap<string, readonly Entry[]>,
  today?: string,
): EntryDay[] {
  return Array.from(entriesByDay, ([date, dayEntries]) => ({
    date,
    entries: dayEntries,
    totals: sumEntryAmounts(dayEntries),
  })).sort((first, second) =>
    today
      ? compareHistoryKeys(first.date, second.date, today)
      : second.date.localeCompare(first.date),
  );
}

export function groupDaysByPeriod(
  days: readonly EntryDay[],
  period: PeriodType,
  today: string,
): EntryPeriod[] {
  const grouped = new Map<string, { key: string; date: string; days: EntryDay[] }>();
  const currentKey = getCalendarPeriodKey(today, period);
  for (const day of days) {
    const key = getCalendarPeriodKey(day.date, period);
    const group = grouped.get(key);
    if (group) group.days.push(day);
    else grouped.set(key, { key, date: day.date, days: [day] });
  }

  return [...grouped.values()].sort((first, second) =>
    compareHistoryKeys(first.key, second.key, currentKey),
  );
}

/** Hoy y el pasado, del más reciente al más antiguo, seguidos de las fechas futuras. */
function compareHistoryKeys(first: string, second: string, current: string): number {
  const firstIsFuture = first > current;
  const secondIsFuture = second > current;
  if (firstIsFuture !== secondIsFuture) return firstIsFuture ? 1 : -1;

  return firstIsFuture ? first.localeCompare(second) : second.localeCompare(first);
}
