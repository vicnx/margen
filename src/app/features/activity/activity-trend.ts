import { Component, OnInit, computed, inject, input, signal } from '@angular/core';

import { ActivityFilter } from '../../core/models/activity-filter.model';
import { Entry, EntryTotal, PeriodAmount } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { getEntryCalendarPeriod, sumEntryAmounts } from '../../core/utils/entry-history';
import { shiftCalendarDate } from '../../core/utils/period';
import { Card } from '../../shared/ui/card/card';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { PeriodBars } from '../../shared/ui/period-bars/period-bars';
import { filterActivityEntries } from './filter-activity-entries';

const monthCount = 6;

@Component({
  selector: 'app-activity-trend',
  imports: [Card, LoadError, PeriodBars],
  templateUrl: './activity-trend.html',
  styleUrl: './activity-trend.css',
})
export class ActivityTrend implements OnInit {
  private readonly entryData = inject(EntryDataService);
  private readonly data = signal<{ months: string[]; entries: Entry[] } | null>(null);
  protected readonly selectedKey = signal('');
  protected readonly loading = signal(false);
  protected readonly error = signal(false);

  readonly currentMonth = input.required<string>();
  readonly filters = input.required<ActivityFilter>();

  protected readonly series = computed(() => {
    const data = this.data();
    if (!data) return [];
    const totalsByMonth = monthlyTotals(filterActivityEntries(data.entries, this.filters()));
    const byKey = new Map<string, Pick<EntryTotal, 'type' | 'unit'>>();
    for (const totals of totalsByMonth.values()) {
      for (const { type, unit } of totals) byKey.set(totalKey(type, unit), { type, unit });
    }

    return [...byKey]
      .sort(([, a], [, b]) => a.type.localeCompare(b.type) || a.unit.localeCompare(b.unit))
      .map(([key, { type, unit }]) => ({
        key,
        type,
        unit,
        label: (type === 'monetary' ? 'Gastos' : 'Consumos') + ' · ' + unit,
        points: data.months.map((start): PeriodAmount => ({
          start,
          amount:
            totalsByMonth.get(start)?.find((total) => total.type === type && total.unit === unit)
              ?.amount ?? null,
        })),
      }));
  });

  protected readonly selected = computed(() => {
    const series = this.series();
    return series.find((item) => item.key === this.selectedKey()) ?? series[0];
  });

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    if (this.loading()) return;
    this.error.set(false);
    this.loading.set(true);
    try {
      const end = this.currentMonth();
      const months = completedMonths(end);
      this.data.set({ months, entries: await this.entryData.listForMonths(months[0], end) });
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}

function completedMonths(end: string): string[] {
  const months: string[] = [];
  let start = end;
  for (let index = 0; index < monthCount; index++) {
    start = shiftCalendarDate(start, 'monthly', -1);
    months.unshift(start);
  }
  return months;
}

function monthlyTotals(entries: readonly Entry[]): ReadonlyMap<string, EntryTotal[]> {
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    const month = getEntryCalendarPeriod(entry, 'monthly') + '-01';
    const group = groups.get(month);
    if (group) group.push(entry);
    else groups.set(month, [entry]);
  }
  return new Map([...groups].map(([month, group]) => [month, sumEntryAmounts(group)]));
}

function totalKey(type: EntryTotal['type'], unit: string): string {
  return `${type}:${unit}`;
}
