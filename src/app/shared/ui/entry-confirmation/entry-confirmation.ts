import { formatDate, formatNumber } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input } from '@angular/core';

import { DateFormatService } from '../../../core/services/date-format.service';
import { Entry } from '../../../core/models/entry.model';
import { getEntryDay } from '../../../core/utils/entry-history';
import { getCalendarPeriodKey } from '../../../core/utils/period';
import { ConfirmationBadge } from '../confirmation-badge/confirmation-badge';
import { EntryAmountPipe } from '../entry-amount.pipe';

@Component({
  selector: 'app-entry-confirmation',
  imports: [ConfirmationBadge],
  providers: [EntryAmountPipe],
  templateUrl: './entry-confirmation.html',
  styleUrl: './entry-confirmation.css',
})
export class EntryConfirmation {
  protected readonly dates = inject(DateFormatService);
  private readonly locale = inject(LOCALE_ID);
  private readonly entryAmount = inject(EntryAmountPipe);
  readonly entry = input<Entry | null>(null);
  readonly action = input<'saved' | 'corrected' | 'undone'>('saved');
  readonly today = input<string | null>(null);
  readonly persistent = input(false);

  protected readonly notice = computed(() => {
    const saved = this.entry();
    if (!saved) return null;

    const message = this.getMessage(saved);
    return {
      message: `${message} · ${saved.categoryNameSnapshot}`,
      announcement: `${saved.categoryNameSnapshot}. ${message}.`,
    };
  });

  private getMessage(saved: Entry): string {
    if (this.action() === 'corrected') return 'Registro corregido';
    if (this.action() === 'undone') return 'Registro deshecho';
    const amount =
      saved.type === 'monetary'
        ? this.entryAmount.transform(saved.amountMinorUnits, saved.type, saved.currency)
        : formatNumber(saved.amount, this.locale, '1.0-10');
    const today = this.today();
    const day = getEntryDay(saved);
    if (today && day !== today) {
      const date = formatDate(day, this.dates.day(), this.locale);
      if (saved.type !== 'monetary') return `Guardado el ${date}`;
      const outside =
        getCalendarPeriodKey(day, saved.period) !== getCalendarPeriodKey(today, saved.period);
      return `+${amount} el ${date}${outside ? ' · Fuera del periodo actual' : ''}`;
    }
    return `+${amount} guardado`;
  }
}
