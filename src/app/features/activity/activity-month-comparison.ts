import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';

import { ActivityFilter } from '../../core/models/activity-filter.model';
import { Entry, EntryTotal } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { sumEntryAmounts } from '../../core/utils/entry-history';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { filterActivityEntries } from './filter-activity-entries';

@Component({
  selector: 'app-activity-month-comparison',
  imports: [DatePipe, EntryAmountPipe, LoadError],
  templateUrl: './activity-month-comparison.html',
  styleUrl: './activity-month-comparison.css',
})
export class ActivityMonthComparison implements OnInit {
  private readonly entryData = inject(EntryDataService);
  private readonly previousEntries = signal<Entry[]>([]);

  readonly month = input.required<string>();
  readonly previousMonth = input.required<string>();
  readonly totals = input.required<readonly EntryTotal[]>();
  readonly filters = input.required<ActivityFilter>();
  readonly ongoing = input(false);

  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  private readonly previousTotals = computed(() =>
    sumEntryAmounts(filterActivityEntries(this.previousEntries(), this.filters())),
  );
  protected readonly hasPreviousTotals = computed(() => this.previousTotals().length > 0);

  protected readonly rows = computed(() => {
    const current = new Map(this.totals().map((total) => [totalKey(total), total]));
    const previous = new Map(this.previousTotals().map((total) => [totalKey(total), total]));
    return [...new Map([...current, ...previous]).values()]
      .sort((a, b) => a.type.localeCompare(b.type) || a.unit.localeCompare(b.unit))
      .map((total) => ({
        ...total,
        key: totalKey(total),
        current: current.get(totalKey(total))?.amount ?? 0,
        previous: previous.get(totalKey(total))?.amount ?? 0,
      }));
  });

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    if (this.loading()) return;
    this.error.set(false);
    this.loading.set(true);
    try {
      this.previousEntries.set(await this.entryData.listForMonth(this.previousMonth()));
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}

function totalKey(total: EntryTotal): string {
  return `${total.type}:${total.unit}`;
}
