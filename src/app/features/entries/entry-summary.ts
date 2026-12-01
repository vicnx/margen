import { DatePipe } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input } from '@angular/core';

import { Entry } from '../../core/models/entry.model';
import { getEntryAmount, getEntryDay } from '../../core/utils/entry-history';
import { getPeriodKey } from '../../core/utils/period';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';

@Component({
  selector: 'app-entry-summary',
  imports: [DatePipe, EntryAmountPipe],
  templateUrl: './entry-summary.html',
  styleUrl: './entry-summary.css',
})
export class EntrySummary {
  private readonly locale = inject(LOCALE_ID);
  readonly entry = input.required<Entry>();
  readonly showDate = input(true);
  readonly showTime = input(false);
  protected readonly total = computed(() => getEntryAmount(this.entry()));
  protected readonly date = computed(() => getEntryDay(this.entry()));
  protected readonly recorded = computed(() => {
    const entry = this.entry();
    const timestamp = entry.createdAt ?? entry.occurredAt;
    const date = new Date(timestamp);
    const hour = new Intl.DateTimeFormat(this.locale, {
      timeZone: entry.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(date);
    return { timestamp, hour, day: getPeriodKey(date, 'daily', entry.timeZone) };
  });
}
