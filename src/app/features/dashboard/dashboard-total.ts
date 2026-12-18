import { Component, input } from '@angular/core';

import { PeriodType } from '../../core/models/category.model';
import { EntryTotal } from '../../core/models/entry.model';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';

@Component({
  selector: 'app-dashboard-total',
  imports: [EntryAmountPipe],
  templateUrl: './dashboard-total.html',
  styleUrl: './dashboard-total.css',
})
export class DashboardTotal {
  readonly period = input.required<PeriodType>();
  readonly totals = input.required<readonly EntryTotal[]>();
  protected readonly labels = { daily: 'Hoy', weekly: 'Esta semana', monthly: 'Este mes' };
}
