import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';

import { EntryDay } from '../../core/models/entry.model';
import { LocalDayService } from '../../core/services/local-day.service';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';

@Component({
  selector: 'app-entry-day-header',
  imports: [DatePipe, EntryAmountPipe],
  templateUrl: './entry-day-header.html',
  styleUrl: './entry-day-header.css',
})
export class EntryDayHeader {
  protected readonly relativeDays = inject(LocalDayService).relativeDays;
  readonly day = input.required<EntryDay>();
  readonly compact = input(false);

  protected readonly totals = computed(() =>
    [...this.day().totals].sort(
      (a, b) => a.type.localeCompare(b.type) || a.unit.localeCompare(b.unit),
    ),
  );
}
