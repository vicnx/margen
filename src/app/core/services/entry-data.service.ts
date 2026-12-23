import { Injectable, inject } from '@angular/core';

import { Category } from '../models/category-data.model';
import { CategoryType, PeriodType } from '../models/category.model';
import {
  Entry,
  ENTRY_NOTE_MAX,
  EntryDraft,
  QuantityEntry,
  EntryRemovalResult,
} from '../models/entry.model';
import { FieldValidationError } from '../models/field-error.model';
import { getEntryCalendarPeriod, getEntryDay, getEntryRecordedAt } from '../utils/entry-history';
import { createId } from '../utils/id';
import { toMinorUnits } from '../utils/money';
import {
  getCalendarPeriodKey,
  getCalendarPeriodStart,
  getLocalTimeZone,
  getPeriodKey,
  isValidTimeZone,
  shiftCalendarDate,
} from '../utils/period';
import { MargenDatabase } from './margen-database';

@Injectable({ providedIn: 'root' })
export class EntryDataService {
  private readonly database = inject(MargenDatabase);

  async listForCategory(categoryId: string): Promise<Entry[]> {
    const entries = await this.database.entries.where('categoryId').equals(categoryId).toArray();
    return entries.sort((first, second) =>
      getEntryRecordedAt(second).localeCompare(getEntryRecordedAt(first)),
    );
  }

  async listForMonth(day: string): Promise<Entry[]> {
    const start = getCalendarPeriodStart(day, 'monthly');
    return this.listForMonths(start, shiftCalendarDate(start, 'monthly', 1));
  }

  async listForMonths(start: string, endExclusive: string): Promise<Entry[]> {
    const from = shiftCalendarDate(start, 'daily', -1) + 'T00:00:00.000Z';
    const until = shiftCalendarDate(endExclusive, 'daily', 1) + 'T00:00:00.000Z';
    const first = getCalendarPeriodKey(start, 'monthly');
    const end = getCalendarPeriodKey(endExclusive, 'monthly');
    const entries = await this.database.entries.where('occurredAt').between(from, until).toArray();
    return entries.reverse().filter((entry) => {
      const month = getEntryCalendarPeriod(entry, 'monthly');
      return month >= first && month < end;
    });
  }

  listForCurrentPeriods(
    categories: readonly Pick<Category, 'id' | 'period'>[],
    today: string,
  ): Promise<Entry[]> {
    if (categories.length === 0) return Promise.resolve([]);

    const table = this.database.entries;
    return this.database.transaction('r', table, async () => {
      const byCategory = await Promise.all(
        categories.map(async ({ id, period }) => {
          const { from, until, key } = periodRange(today, period);
          // Filtrar después de toArray permite leer el intervalo en bloque sin recorrer un cursor.
          const entries = await table
            .where('[categoryId+occurredAt]')
            .between([id, from], [id, until])
            .toArray();
          return entries.filter((entry) => getEntryCalendarPeriod(entry, period) === key);
        }),
      );
      return byCategory.flat();
    });
  }

  create(categoryId: string, draft: EntryDraft, expectedType?: CategoryType): Promise<Entry> {
    return this.database.transaction(
      'rw',
      this.database.categories,
      this.database.entries,
      async () => {
        const category = await this.database.categories.get(categoryId);
        if (!category || category.archived) {
          throw new Error('Selecciona una categoría activa para registrar.');
        }
        if (expectedType && category.type !== expectedType) {
          throw new Error('La categoría cambió de tipo. Vuelve a abrir Inicio para actualizarla.');
        }
        const entryBase = {
          id: createId(),
          categoryId,
          categoryNameSnapshot: category.name,
          createdAt: new Date().toISOString(),
          period: category.period,
          ...readEntryDate(draft.date, category.period),
          note: draft.note.trim(),
        };
        const entry: Entry =
          category.type === 'monetary'
            ? {
                ...entryBase,
                type: 'monetary',
                currency: category.currency,
                amountMinorUnits: readAmount(draft.amount, category.type),
                limitMinorUnitsSnapshot: category.limitMinorUnits,
              }
            : {
                ...entryBase,
                type: 'quantity',
                unit: category.unit,
                amount: readAmount(draft.amount, category.type),
                limitSnapshot: category.limit,
              };
        validateEntry(entry);
        await this.database.entries.add(entry);
        return entry;
      },
    );
  }

  correct(id: string, draft: EntryDraft): Promise<Entry> {
    return this.database.transaction('rw', this.database.entries, async () => {
      const existing = await this.database.entries.get(id);
      if (!existing) throw new Error('El registro ya no está disponible.');

      const changes = {
        ...(draft.date !== getEntryDay(existing) ? readEntryDate(draft.date, existing.period) : {}),
        note: draft.note.trim(),
      };
      const amount = readAmount(draft.amount, existing.type);
      const entry: Entry =
        existing.type === 'monetary'
          ? { ...existing, ...changes, amountMinorUnits: amount }
          : { ...existing, ...changes, amount };
      validateEntry(entry);
      await this.database.entries.put(entry);
      return entry;
    });
  }

  async undoQuickEntry(expected: QuantityEntry): Promise<EntryRemovalResult> {
    if (expected.amount !== 1) return { status: 'changed', entry: expected };
    return this.remove(expected);
  }

  remove(expected: Entry): Promise<EntryRemovalResult> {
    const entries = this.database.entries;
    return this.database.transaction('rw', entries, async () => {
      const current = await entries.get(expected.id);
      if (!current) return { status: 'removed' };

      // Leer y comparar en la misma transacción protege las correcciones de otra pestaña.
      if (!sameEntry(current, expected)) return { status: 'changed', entry: current };

      await entries.delete(expected.id);
      return { status: 'removed' };
    });
  }
}

function sameEntry(current: Entry, expected: Entry): boolean {
  if (
    current.id !== expected.id ||
    current.categoryId !== expected.categoryId ||
    current.categoryNameSnapshot !== expected.categoryNameSnapshot ||
    current.createdAt !== expected.createdAt ||
    current.occurredAt !== expected.occurredAt ||
    current.timeZone !== expected.timeZone ||
    current.period !== expected.period ||
    current.periodKey !== expected.periodKey ||
    current.note !== expected.note
  ) {
    return false;
  }

  if (current.type === 'monetary') {
    return (
      expected.type === 'monetary' &&
      current.amountMinorUnits === expected.amountMinorUnits &&
      current.currency === expected.currency &&
      current.limitMinorUnitsSnapshot === expected.limitMinorUnitsSnapshot
    );
  }
  return (
    expected.type === 'quantity' &&
    current.amount === expected.amount &&
    current.unit === expected.unit &&
    current.limitSnapshot === expected.limitSnapshot
  );
}

// Ampliamos un día a cada lado en UTC y después filtramos por la zona de cada registro.
function periodRange(day: string, period: PeriodType) {
  const start = getCalendarPeriodStart(day, period);
  const next = shiftCalendarDate(start, period, 1);
  return {
    key: getCalendarPeriodKey(day, period),
    from: shiftCalendarDate(start, 'daily', -1) + 'T00:00:00.000Z',
    until: shiftCalendarDate(next, 'daily', 1) + 'T00:00:00.000Z',
  };
}

function readEntryDate(value: string, period: PeriodType) {
  const timeZone = getLocalTimeZone();
  const selectedDate = new Date(`${value}T12:00:00`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(selectedDate.getTime()) ||
    getPeriodKey(selectedDate, 'daily', timeZone) !== value
  ) {
    throw new FieldValidationError('date', 'Indica una fecha válida.');
  }

  const now = new Date();
  const occurredAt = value === getPeriodKey(now, 'daily', timeZone) ? now : selectedDate;
  return {
    occurredAt: occurredAt.toISOString(),
    timeZone,
    periodKey: getPeriodKey(occurredAt, period, timeZone),
  };
}

function readAmount(amount: EntryDraft['amount'], type: CategoryType): number {
  const monetary = type === 'monetary';
  const value = typeof amount === 'string' ? amount.trim() : amount;
  if (value !== null && value !== '') {
    if (monetary) {
      const cents = toMinorUnits(value);
      if (cents > 0) return cents;
    } else {
      const quantity =
        typeof value === 'number'
          ? value
          : /^\d+(?:[.,]\d+)?$/.test(value)
            ? Number(value.replace(',', '.'))
            : NaN;
      if (Number.isFinite(quantity) && quantity > 0) return quantity;
    }
  }
  throw new FieldValidationError(
    'amount',
    monetary ? 'Indica un importe positivo.' : 'Indica una cantidad positiva.',
  );
}

function validateEntry(entry: Entry): void {
  if (!entry.categoryId.trim() || !entry.categoryNameSnapshot.trim()) {
    throw new Error('El registro debe estar asociado a una categoría.');
  }
  const parsedDate = Date.parse(entry.occurredAt);
  if (
    !Number.isFinite(parsedDate) ||
    new Date(parsedDate).toISOString() !== entry.occurredAt ||
    !isValidTimeZone(entry.timeZone) ||
    !entry.periodKey.trim()
  ) {
    throw new Error('El registro debe incluir una fecha, zona horaria y periodo válidos.');
  }
  if (entry.note.length > ENTRY_NOTE_MAX) {
    throw new FieldValidationError(
      'note',
      `La nota no puede superar los ${ENTRY_NOTE_MAX} caracteres.`,
    );
  }

  if (entry.type === 'monetary') {
    if (!/^[A-Z]{3}$/.test(entry.currency)) {
      throw new Error('La moneda debe usar un código ISO 4217 de tres letras.');
    }
    if (!Number.isSafeInteger(entry.amountMinorUnits) || entry.amountMinorUnits <= 0) {
      throw new Error('El importe debe ser un número entero positivo de céntimos.');
    }
    if (!Number.isSafeInteger(entry.limitMinorUnitsSnapshot) || entry.limitMinorUnitsSnapshot < 0) {
      throw new Error('El registro debe guardar un límite monetario válido.');
    }
    return;
  }

  if (!entry.unit.trim() || !Number.isFinite(entry.amount) || entry.amount <= 0) {
    throw new Error('El registro cuantificable debe incluir unidad y cantidad positivas.');
  }
  if (!Number.isFinite(entry.limitSnapshot) || entry.limitSnapshot < 0) {
    throw new Error('El registro debe guardar un límite cuantificable válido.');
  }
}
