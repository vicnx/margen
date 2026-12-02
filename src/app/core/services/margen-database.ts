import { Injectable } from '@angular/core';
import Dexie, { type EntityTable } from 'dexie';

import { Category } from '../models/category-data.model';
import { Entry } from '../models/entry.model';
import { StoredThemePreference } from '../models/theme.model';

@Injectable({ providedIn: 'root' })
export class MargenDatabase extends Dexie {
  readonly categories!: EntityTable<Category, 'id'>;
  readonly entries!: EntityTable<Entry, 'id'>;
  readonly preferences!: EntityTable<StoredThemePreference, 'id'>;

  constructor() {
    super('margen');

    this.version(1).stores({
      categories: '&id, name, archived',
      entries: '&id, categoryId, occurredAt, periodKey, [categoryId+periodKey]',
    });

    this.version(2).stores({ preferences: '&id' });

    this.version(3).stores({
      entries:
        '&id, categoryId, occurredAt, periodKey, [categoryId+periodKey], [categoryId+occurredAt], [occurredAt+id]',
    });
  }
}
