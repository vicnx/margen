import { formatDate } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input } from '@angular/core';

import { PeriodType } from '../../core/models/category.model';
import { CategoryHistory } from '../../core/models/entry.model';
import { getCategoryTrend } from '../../core/utils/category-history';
import { Card } from '../../shared/ui/card/card';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';

@Component({
  selector: 'app-category-trend',
  imports: [Card, EntryAmountPipe],
  templateUrl: './category-trend.html',
  styleUrl: './category-trend.css',
})
export class CategoryTrend {
  private readonly locale = inject(LOCALE_ID);

  readonly history = input.required<CategoryHistory>();
  readonly today = input.required<string>();

  protected readonly chart = computed(() => {
    const history = this.history();
    const { period, type, unit } = history.currentProgress;
    const points = getCategoryTrend(history, this.today());
    const maximum = Math.max(0, ...points.map(({ amount }) => amount ?? 0));
    const intervals = {
      daily: `los últimos ${points.length} días completos`,
      weekly: `las últimas ${points.length} semanas completas`,
      monthly: `los últimos ${points.length} meses completos`,
    };
    const measure = type === 'monetary' ? 'Gasto' : 'Consumo';

    return {
      title: `${measure} de ${intervals[period]}`,
      type,
      unit,
      hasRecords: points.some(({ amount }) => amount !== null),
      points: points.map(({ start, amount }) => {
        let width = 0;
        if (amount && maximum > 0) width = amount === maximum ? 100 : (amount / maximum) * 100;
        return { start, amount, label: this.formatPeriod(start, period), width };
      }),
    };
  });

  private formatPeriod(start: string, period: PeriodType): string {
    if (period === 'monthly') return formatDate(start, 'LLL y', this.locale);
    if (period === 'weekly') return `Semana del ${formatDate(start, 'd LLL', this.locale)}`;
    return formatDate(start, 'EEE d LLL', this.locale);
  }
}
