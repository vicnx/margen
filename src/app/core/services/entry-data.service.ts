import { Injectable, inject } from '@angular/core';

import { Entry, EntryDraft } from '../models/entry.model';
import { createId } from '../utils/id';
import { getPeriodKey } from '../utils/period';
import { MargenDatabase } from './margen-database';

@Injectable({ providedIn: 'root' })
export class EntryDataService {
  private readonly database = inject(MargenDatabase);

  async listForCategoryPeriod(categoryId: string, periodKey: string): Promise<Entry[]> {
    return this.database.entries
      .where('[categoryId+periodKey]')
      .equals([categoryId, periodKey])
      .toArray();
  }

  async listForCategory(categoryId: string): Promise<Entry[]> {
    const entries = await this.database.entries.where('categoryId').equals(categoryId).toArray();
    return entries.sort((first, second) => second.occurredAt.localeCompare(first.occurredAt));
  }

  listAll(): Promise<Entry[]> {
    return this.database.entries.orderBy('occurredAt').reverse().toArray();
  }

  listForCategories(categoryIds: string[]): Promise<Entry[]> {
    return this.database.entries.where('categoryId').anyOf(categoryIds).toArray();
  }

  async create(categoryId: string, draft: EntryDraft): Promise<void> {
    await this.database.transaction('rw', this.database.categories, this.database.entries, async () => {
      const category = await this.database.categories.get(categoryId);
      if (!category || category.archived) {
        throw new Error('Selecciona una categoría activa para registrar.');
      }
      const date = readDate(draft.date);
      const entryBase = {
        id: createId(),
        categoryId,
        categoryNameSnapshot: category.name,
        period: category.period,
        occurredAt: date.occurredAt,
        timeZone: date.timeZone,
        periodKey: getPeriodKey(new Date(date.occurredAt), category.period, date.timeZone),
        note: draft.note.trim(),
      };
      const entry: Entry = category.type === 'monetary'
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
    });
  }

  async correct(id: string, draft: EntryDraft): Promise<void> {
    await this.database.transaction('rw', this.database.entries, async () => {
      const existing = await this.database.entries.get(id);
      if (!existing) throw new Error('El registro ya no está disponible.');

      const existingDate = new Date(existing.occurredAt);
      const dateChanged = draft.date !== getPeriodKey(existingDate, 'daily', existing.timeZone);
      const date = dateChanged ? readDate(draft.date) : existing;
      const changes = {
        occurredAt: date.occurredAt,
        timeZone: date.timeZone,
        periodKey: dateChanged
          ? getPeriodKey(new Date(date.occurredAt), existing.period, date.timeZone)
          : existing.periodKey,
        note: draft.note.trim(),
      };
      const entry: Entry = existing.type === 'monetary'
        ? { ...existing, ...changes, amountMinorUnits: readAmount(draft.amount, true) }
        : { ...existing, ...changes, amount: readAmount(draft.amount, false) };
      validateEntry(entry);
      await this.database.entries.put(entry);
    });
  }

  delete(id: string): Promise<void> {
    return this.database.entries.delete(id);
  }
}

function readDate(value: string) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const selectedDate = new Date(`${value}T12:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(selectedDate.getTime())
    || getPeriodKey(selectedDate, 'daily', timeZone) !== value) {
    throw new Error('Indica una fecha válida.');
  }

  const now = new Date();
  const occurredAt = value === getPeriodKey(now, 'daily', timeZone) ? now : selectedDate;
  return { occurredAt: occurredAt.toISOString(), timeZone };
}

function readAmount(amount: number | null, monetary: boolean): number {
  if (amount === null || !Number.isFinite(amount) || amount <= 0) {
    throw new Error(monetary ? 'Indica un importe positivo.' : 'Indica una cantidad positiva.');
  }
  if (monetary) {
    const cents = Math.round(amount * 100);
    if (!Number.isSafeInteger(cents) || cents / 100 !== amount) {
      throw new Error('Indica un importe válido con un máximo de dos decimales.');
    }
    return cents;
  }
  return amount;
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
    throw new Error('La nota no puede superar los 500 caracteres.');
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
