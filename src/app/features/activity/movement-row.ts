import { DatePipe } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input, output } from '@angular/core';

import { Category } from '../../core/models/category-data.model';
import { Entry } from '../../core/models/entry.model';
import { LocalDayService } from '../../core/services/local-day.service';
import { getEntryAmount, getEntryDay, getEntryRecordedTime } from '../../core/utils/entry-history';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';

@Component({
  selector: 'app-movement-row',
  imports: [DatePipe, EntryAmountPipe],
  templateUrl: './movement-row.html',
  styleUrl: './movement-row.css',
})
export class MovementRow {
  private readonly locale = inject(LOCALE_ID);
  private readonly relativeDays = inject(LocalDayService).relativeDays;
  readonly entry = input.required<Entry>();
  readonly category = input<Category>();
  readonly disabled = input(false);
  readonly editing = input(false);
  readonly correct = output<void>();

  protected readonly amount = computed(() => getEntryAmount(this.entry()));
  protected readonly singleUnit = computed(() => {
    const entry = this.entry();
    return (
      entry.type === 'quantity' &&
      entry.amount === 1 &&
      entry.unit.trim().toLowerCase() === entry.categoryNameSnapshot.trim().toLowerCase()
    );
  });
  protected readonly recorded = computed(() => {
    const entry = this.entry();
    if (!entry.createdAt) return null;
    const recorded = getEntryRecordedTime(entry, this.locale);
    return {
      ...recorded,
      backdated: recorded.day !== getEntryDay(entry),
      relative: this.relativeDays().get(recorded.day)?.toLowerCase(),
    };
  });
}
