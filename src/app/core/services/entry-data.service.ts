import { Injectable, inject } from '@angular/core';

import { Entry } from '../models/entry.model';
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

  async save(entry: Entry): Promise<void> {
    validateEntry(entry);
    await this.database.transaction('rw', this.database.categories, this.database.entries, async () => {
      const category = await this.database.categories.get(entry.categoryId);
      if (!category) {
        throw new Error('No existe la categoría asociada al registro.');
      }
      await this.database.entries.put(entry);
    });
  }

  delete(id: string): Promise<void> {
    return this.database.entries.delete(id);
  }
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
    if (!Number.isSafeInteger(entry.limitMinorUnitsSnapshot) || entry.limitMinorUnitsSnapshot <= 0) {
      throw new Error('El registro debe guardar un límite monetario válido.');
    }
    return;
  }

  if (!entry.unit.trim() || !Number.isFinite(entry.amount) || entry.amount <= 0) {
    throw new Error('El registro cuantificable debe incluir unidad y cantidad positivas.');
  }
  if (!Number.isFinite(entry.limitSnapshot) || entry.limitSnapshot <= 0) {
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
