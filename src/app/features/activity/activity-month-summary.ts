import { Component, computed, input } from '@angular/core';

import { EntryTotal } from '../../core/models/entry.model';
import { Card } from '../../shared/ui/card/card';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';

@Component({
  selector: 'app-activity-month-summary',
  imports: [Card, EntryAmountPipe],
  templateUrl: './activity-month-summary.html',
  styleUrl: './activity-month-summary.css',
})
export class ActivityMonthSummary {
  readonly totals = input.required<readonly EntryTotal[]>();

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
