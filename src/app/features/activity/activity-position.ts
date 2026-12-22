import { DOCUMENT, ViewportScroller } from '@angular/common';
import { Injectable, inject } from '@angular/core';

import { ActivityFilter, ALL_MOVEMENTS } from '../../core/models/activity-filter.model';

@Injectable({ providedIn: 'root' })
export class ActivityPosition {
  private readonly document = inject(DOCUMENT);
  private readonly viewport = inject(ViewportScroller);
  private scrollY = 0;
  private rowId = '';
  private rowTop = 0;
  filters = ALL_MOVEMENTS;
  month: string | null = null;
  limit: number | null = null;

  remember(month: string, limit: number, filters: ActivityFilter = ALL_MOVEMENTS): void {
    this.filters = filters;
    this.month = month;
    this.limit = limit;
    this.scrollY = this.viewport.getScrollPosition()[1];
    this.rowId = '';
    if (this.scrollY <= 0) return;

    // Si se añade un movimiento en Inicio, la misma fila puede quedar más abajo.
    for (const row of this.document.querySelectorAll('app-movement-row button')) {
      const bounds = row.getBoundingClientRect();
      if (bounds.bottom <= 0) continue;
      this.rowId = row.id;
      this.rowTop = bounds.top;
      break;
    }
  }

  restore(month: string): void {
    if (this.scrollY <= 0) return;
    const fallback = this.scrollY;
    this.scrollY = 0;
    if (this.month !== month) return;

    const row = this.rowId ? this.document.getElementById(this.rowId) : null;
    const top = row
      ? this.viewport.getScrollPosition()[1] + row.getBoundingClientRect().top - this.rowTop
      : fallback;
    this.viewport.scrollToPosition([0, top]);
  }
}
