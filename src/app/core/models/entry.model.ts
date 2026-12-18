import { CategoryProgress, CategoryType, PeriodType } from './category.model';

export const ENTRY_NOTE_MAX = 500;

interface EntryBase {
  readonly id: string;
  readonly categoryId: string;
  readonly categoryNameSnapshot: string;
  readonly period: PeriodType;
  /** Clave local: YYYY-MM-DD, YYYY-Www (semana ISO) o YYYY-MM. */
  readonly periodKey: string;
  readonly timeZone: string;
  /** Instante absoluto en formato ISO 8601 UTC. */
  readonly occurredAt: string;
  /** Momento de alta en UTC, opcional para registros antiguos. */
  readonly createdAt?: string;
  readonly note: string;
}

export interface MonetaryEntry extends EntryBase {
  readonly type: 'monetary';
  readonly currency: string;
  readonly amountMinorUnits: number;
  readonly limitMinorUnitsSnapshot: number;
}

export interface QuantityEntry extends EntryBase {
  readonly type: 'quantity';
  readonly unit: string;
  readonly amount: number;
  readonly limitSnapshot: number;
}

export type Entry = MonetaryEntry | QuantityEntry;

export type EntryPageCursor = Pick<Entry, 'occurredAt' | 'id'>;

export interface EntryPage {
  readonly entries: Entry[];
  readonly nextCursor: EntryPageCursor | null;
}

export type QuickEntryUndoResult =
  { readonly status: 'removed' } | { readonly status: 'changed'; readonly entry: Entry };

export interface EntryTotal {
  readonly type: CategoryType;
  readonly unit: string;
  readonly amount: number;
}

export interface EntryDay {
  readonly date: string;
  readonly entries: readonly Entry[];
  readonly totals: readonly EntryTotal[];
}

export interface EntryPeriod {
  readonly key: string;
  readonly date: string;
  readonly days: readonly EntryDay[];
}

export interface EntryPeriodProgress {
  readonly progress: CategoryProgress;
  readonly limitSource: 'recorded' | 'current' | 'unavailable';
}

export interface CategoryHistoryPeriod extends EntryPeriod {
  readonly totals: readonly EntryTotal[];
  readonly progress: readonly EntryPeriodProgress[];
}

export interface CategoryHistory {
  readonly currentProgress: CategoryProgress;
  readonly periods: readonly CategoryHistoryPeriod[];
  readonly totals: readonly EntryTotal[];
  readonly dayCount: number;
}

export interface CategoryTrendPeriod {
  readonly start: string;
  readonly amount: number | null;
}

export interface EntryDraft {
  readonly date: string;
  readonly amount: string | number | null;
  readonly note: string;
}
