import { Injectable, inject } from '@angular/core';

import { Category } from '../models/category-data.model';
import { CategoryType } from '../models/category.model';
import {
  Entry,
  EntryDraft,
  EntryPage,
  EntryPageCursor,
  QuantityEntry,
  QuickEntryUndoResult,
} from '../models/entry.model';
import { FieldValidationError } from '../models/field-error.model';
import { getEntryCalendarPeriod, getEntryDay } from '../utils/entry-history';
import { createId } from '../utils/id';
import { toMinorUnits } from '../utils/money';
import {
  getCalendarPeriodKey,
  getCalendarPeriodStart,
  getPeriodKey,
  shiftCalendarDate,
} from '../utils/period';
import { MargenDatabase } from './margen-database';

@Injectable({ providedIn: 'root' })
export class EntryDataService {
  private readonly database = inject(MargenDatabase);

  async listForCategory(categoryId: string): Promise<Entry[]> {
    const entries = await this.database.entries.where('categoryId').equals(categoryId).toArray();
    return entries.sort((first, second) =>
      (second.createdAt ?? second.occurredAt).localeCompare(first.createdAt ?? first.occurredAt),
    );
  }

  async listPage(size: number, before: EntryPageCursor | null = null): Promise<EntryPage> {
    const table = this.database.entries;
    const index = '[occurredAt+id]';
    const range = before
      ? table.where(index).below([before.occurredAt, before.id])
      : table.orderBy(index);
    const rows = await range
      .reverse()
      .limit(size + 1)
      .toArray();
    const entries = rows.slice(0, size);
    const last = entries.at(-1);

    return {
      entries,
      nextCursor: last && rows.length > size ? { occurredAt: last.occurredAt, id: last.id } : null,
    };
  }

  listForCurrentPeriods(
    categories: readonly Pick<Category, 'id' | 'period'>[],
    today: string,
  ): Promise<Entry[]> {
    const table = this.database.entries;
    return this.database.transaction('r', table, async () => {
      const byCategory = await Promise.all(
        categories.map(async ({ id, period }) => {
          const start = getCalendarPeriodStart(today, period);
          const next = shiftCalendarDate(start, period, 1);
          // El instante UTC de un día local puede quedar en el día anterior o en el siguiente.
          const from = `${shiftCalendarDate(start, 'daily', -1)}T00:00:00.000Z`;
          const until = `${shiftCalendarDate(next, 'daily', 1)}T00:00:00.000Z`;
          const key = getCalendarPeriodKey(today, period);
          return table
            .where('[categoryId+occurredAt]')
            .between([id, from], [id, until])
            .filter((entry) => getEntryCalendarPeriod(entry, period) === key)
            .toArray();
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
        const date = readDate(draft.date);
        const entryBase = {
          id: createId(),
          categoryId,
          categoryNameSnapshot: category.name,
          createdAt: new Date().toISOString(),
          period: category.period,
          occurredAt: date.occurredAt,
          timeZone: date.timeZone,
          periodKey: getPeriodKey(new Date(date.occurredAt), category.period, date.timeZone),
          note: draft.note.trim(),
        };
        const entry: Entry =
          category.type === 'monetary'
            ? {
                ...entryBase,
                type: 'monetary',
                currency: category.currency,
                amountMinorUnits: readAmount(draft.amount, true),
                limitMinorUnitsSnapshot: category.limitMinorUnits,
              }
            : {
                ...entryBase,
                type: 'quantity',
                unit: category.unit,
                amount: readAmount(draft.amount, false),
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

      const dateChanged = draft.date !== getEntryDay(existing);
      const date = dateChanged ? readDate(draft.date) : existing;
      const changes = {
        occurredAt: date.occurredAt,
        timeZone: date.timeZone,
        periodKey: dateChanged
          ? getPeriodKey(new Date(date.occurredAt), existing.period, date.timeZone)
          : existing.periodKey,
        note: draft.note.trim(),
      };
      const entry: Entry =
        existing.type === 'monetary'
          ? { ...existing, ...changes, amountMinorUnits: readAmount(draft.amount, true) }
          : { ...existing, ...changes, amount: readAmount(draft.amount, false) };
      validateEntry(entry);
      await this.database.entries.put(entry);
      return entry;
    });
  }

  undoQuickEntry(expected: QuantityEntry): Promise<QuickEntryUndoResult> {
    const entries = this.database.entries;
    return this.database.transaction('rw', entries, async () => {
      const current = await entries.get(expected.id);
      if (!current) return { status: 'removed' };

      // Si se corrigió en otra pestaña, conserva el registro y devuelve su versión actual.
      if (
        expected.amount !== 1 ||
        current.type !== 'quantity' ||
        current.amount !== expected.amount ||
        current.categoryId !== expected.categoryId ||
        current.createdAt !== expected.createdAt ||
        current.occurredAt !== expected.occurredAt ||
        current.timeZone !== expected.timeZone ||
        current.note !== expected.note ||
        current.unit !== expected.unit
      ) {
        return { status: 'changed', entry: current };
      }

      await entries.delete(expected.id);
      return { status: 'removed' };
    });
  }
}

function readDate(value: string) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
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
  return { occurredAt: occurredAt.toISOString(), timeZone };
}

function readAmount(amount: number | null, monetary: boolean): number {
  if (amount === null || !Number.isFinite(amount) || amount <= 0) {
    throw new FieldValidationError(
      'amount',
      monetary ? 'Indica un importe positivo.' : 'Indica una cantidad positiva.',
    );
  }
  return monetary ? toMinorUnits(amount) : amount;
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
  if (entry.note.length > 500) {
    throw new FieldValidationError('note', 'La nota no puede superar los 500 caracteres.');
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

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('es-ES', { timeZone });
    return true;
  } catch {
    return false;
  }
}
