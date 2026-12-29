import { DatePipe } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input } from '@angular/core';

import { DateFormatService } from '../../core/services/date-format.service';
import { Entry } from '../../core/models/entry.model';
import { getEntryAmount, getEntryDay, getEntryRecordedTime } from '../../core/utils/entry-history';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';

@Component({
  selector: 'app-entry-summary',
  imports: [DatePipe, EntryAmountPipe],
  templateUrl: './entry-summary.html',
  styleUrl: './entry-summary.css',
})
export class EntrySummary {
  protected readonly dates = inject(DateFormatService);
  private readonly locale = inject(LOCALE_ID);
  readonly entry = input.required<Entry>();
  readonly showDate = input(true);
  readonly showTime = input(false);
  protected readonly total = computed(() => getEntryAmount(this.entry()));
  protected readonly date = computed(() => getEntryDay(this.entry()));
  protected readonly recorded = computed(() => getEntryRecordedTime(this.entry(), this.locale));
}
