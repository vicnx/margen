import { PeriodType } from './category.model';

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

export interface EntryDraft {
  readonly date: string;
  readonly amount: number | null;
  readonly note: string;
}
