import { formatDate } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input } from '@angular/core';

import { DateFormatService } from '../../../core/services/date-format.service';
import { CategoryType, PeriodType } from '../../../core/models/category.model';
import { PeriodAmount } from '../../../core/models/entry.model';
import { EntryAmountPipe } from '../entry-amount.pipe';

@Component({
  selector: 'app-period-bars',
  imports: [EntryAmountPipe],
  templateUrl: './period-bars.html',
  styleUrl: './period-bars.css',
})
export class PeriodBars {
  protected readonly dates = inject(DateFormatService);
  private readonly locale = inject(LOCALE_ID);
  readonly points = input.required<readonly PeriodAmount[]>();
  readonly period = input.required<PeriodType>();
  readonly type = input.required<CategoryType>();
  readonly unit = input.required<string>();

  protected readonly bars = computed(() => {
    const points = this.points();
    const maximum = Math.max(0, ...points.map(({ amount }) => amount ?? 0));
    const period = this.period();
    return points.map(({ start, amount }) => ({
      start,
      amount,
      label: this.formatPeriod(start, period),
      width: amount && maximum > 0 ? (amount / maximum) * 100 : 0,
    }));
  });

  private formatPeriod(start: string, period: PeriodType): string {
    if (period === 'monthly') return formatDate(start, this.dates.month(), this.locale);
    if (period === 'weekly')
      return `Semana del ${formatDate(start, this.dates.day(), this.locale)}`;
    return formatDate(start, 'EEE ' + this.dates.day(), this.locale);
  }
}
