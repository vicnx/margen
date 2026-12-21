import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { Category } from '../models/category-data.model';

const enabledKey = 'margen.dashboardOrderEnabled';
const key = 'margen.dashboardOrder';

@Injectable({ providedIn: 'root' })
export class DashboardOrderService {
  private readonly document = inject(DOCUMENT);
  private readonly ids = signal(this.read());

  private readonly enabled = signal(this.readEnabled());
  readonly canReorder = this.enabled.asReadonly();

  setEnabled(enabled: boolean): boolean {
    this.enabled.set(enabled);
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) return false;
      storage.setItem(enabledKey, String(enabled));
      return true;
    } catch {
      return false;
    }
  }

  private readEnabled(): boolean {
    try {
      return this.document.defaultView?.localStorage.getItem(enabledKey) !== 'false';
    } catch {
      return true;
    }
  }

  arrange(categories: Category[]): Category[] {
    const ids = this.ids();
    if (!ids.length) return categories;
    const remaining = new Map(categories.map((category) => [category.id, category]));
    const ordered: Category[] = [];
    for (const id of ids) {
      const category = remaining.get(id);
      if (category) ordered.push(category);
      remaining.delete(id);
    }
    return ordered.concat([...remaining.values()]);
  }

  save(categories: readonly Category[]): boolean {
    const ids = categories.map((category) => category.id);
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) return false;
      storage.setItem(key, JSON.stringify(ids));
      this.ids.set(ids);
      return true;
    } catch {
      return false;
    }
  }

  private read(): string[] {
    try {
      const raw = this.document.defaultView?.localStorage.getItem(key);
      const ids: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(ids) && ids.every((id) => typeof id === 'string') ? ids : [];
    } catch {
      return [];
    }
  }
}
