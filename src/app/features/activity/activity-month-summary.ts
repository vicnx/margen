import { Component, computed, input, signal } from '@angular/core';

import { ActivityFilter } from '../../core/models/activity-filter.model';
import { EntryTotal } from '../../core/models/entry.model';
import { shiftCalendarDate } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';
import { ActivityMonthComparison } from './activity-month-comparison';

@Component({
  selector: 'app-activity-month-summary',
  imports: [Card, Button, EntryAmountPipe, ActivityMonthComparison],
  templateUrl: './activity-month-summary.html',
  styleUrl: './activity-month-summary.css',
})
export class ActivityMonthSummary {
  readonly totals = input.required<readonly EntryTotal[]>();
  readonly month = input.required<string>();
  readonly currentMonth = input.required<string>();
  readonly filters = input.required<ActivityFilter>();
  protected readonly showComparison = signal(false);
  protected readonly previousMonth = computed(() => shiftCalendarDate(this.month(), 'monthly', -1));

  protected readonly groups = computed(() => {
    const ordered = [...this.totals()].sort((first, second) =>
      first.unit.localeCompare(second.unit),
    );
    return [
      { label: 'Gastos', totals: ordered.filter((total) => total.type === 'monetary') },
      { label: 'Consumos', totals: ordered.filter((total) => total.type === 'quantity') },
    ].filter((group) => group.totals.length > 0);
  });
}
