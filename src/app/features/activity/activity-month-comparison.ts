import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';

import { DateFormatService } from '../../core/services/date-format.service';
import { ActivityFilter } from '../../core/models/activity-filter.model';
import { Entry, EntryTotal } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { sumAmounts, sumEntryAmounts } from '../../core/utils/entry-history';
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
  protected readonly dates = inject(DateFormatService);
  private readonly entryData = inject(EntryDataService);
  private readonly previousEntries = signal<Entry[]>([]);

  readonly month = input.required<string>();
  readonly currentMonth = input.required<string>();
  readonly previousMonth = input.required<string>();
  readonly totals = input.required<readonly EntryTotal[]>();
  readonly filters = input.required<ActivityFilter>();
  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  private readonly previousTotals = computed(() =>
    sumEntryAmounts(filterActivityEntries(this.previousEntries(), this.filters())),
  );
  protected readonly hasPreviousTotals = computed(() => this.previousTotals().length > 0);
  protected readonly completedMonth = computed(() => this.month() < this.currentMonth());

  protected readonly rows = computed(() => {
    const current = new Map(this.totals().map((total) => [totalKey(total), total]));
    const previous = new Map(this.previousTotals().map((total) => [totalKey(total), total]));
    return [...new Map([...current, ...previous]).values()]
      .sort((a, b) => a.type.localeCompare(b.type) || a.unit.localeCompare(b.unit))
      .map((total) => {
        const key = totalKey(total);
        const selectedAmount = current.get(key)?.amount ?? 0;
        const previousAmount = previous.get(key)?.amount ?? 0;
        const difference = sumAmounts(total.type, [selectedAmount, -previousAmount]);
        return {
          ...total,
          key,
          current: selectedAmount,
          previous: previousAmount,
          difference,
          differenceAmount: Math.abs(difference),
        };
      });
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
