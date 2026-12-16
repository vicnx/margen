import { Injectable, inject } from '@angular/core';

import {
  RECEIVABLE_CONCEPT_MAX,
  RECEIVABLE_NAME_MAX,
  Receivable,
  ReceivableDraft,
} from '../models/receivable.model';
import { FieldValidationError } from '../models/field-error.model';
import { createId } from '../utils/id';
import { toMinorUnits } from '../utils/money';
import { getTodayKey, isCalendarDay } from '../utils/period';
import { MargenDatabase } from './margen-database';

@Injectable({ providedIn: 'root' })
export class ReceivableService {
  private readonly table = inject(MargenDatabase).receivables;

  list(): Promise<Receivable[]> {
    return this.table.toArray();
  }

  async save(draft: ReceivableDraft, id?: string): Promise<void> {
    const person = draft.person.trim();
    const concept = draft.concept.trim();
    if (!person || person.length > RECEIVABLE_NAME_MAX) {
      throw new FieldValidationError('person', 'Indica un nombre de hasta 80 caracteres.');
    }
    if (concept.length > RECEIVABLE_CONCEPT_MAX) {
      throw new FieldValidationError('concept', 'El concepto admite hasta 200 caracteres.');
    }
    if (!isCalendarDay(draft.date)) {
      throw new FieldValidationError('date', 'Indica una fecha válida.');
    }
    const amountMinorUnits = toMinorUnits(draft.amount);
    if (amountMinorUnits === 0) {
      throw new FieldValidationError('amount', 'El importe debe ser mayor que cero.');
    }

    const updatedAt = new Date().toISOString();
    const changes = { person, amountMinorUnits, concept, date: draft.date, updatedAt };
    if (id === undefined) {
      await this.table.add({ ...changes, id: createId(), paidOn: null, createdAt: updatedAt });
    } else if (!(await this.table.update(id, changes))) {
      throw new Error('La deuda ya no existe.');
    }
  }

  async setPaid(id: string, paid: boolean): Promise<void> {
    const updated = await this.table.update(id, {
      paidOn: paid ? getTodayKey() : null,
      updatedAt: new Date().toISOString(),
    });
    if (!updated) throw new Error('La deuda ya no existe.');
  }

  remove(id: string): Promise<void> {
    return this.table.delete(id);
  }
}
