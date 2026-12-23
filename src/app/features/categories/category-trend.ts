import { Component, computed, input } from '@angular/core';

import { CategoryHistory } from '../../core/models/entry.model';
import { getCategoryTrend } from '../../core/utils/category-history';
import { Card } from '../../shared/ui/card/card';
import { PeriodBars } from '../../shared/ui/period-bars/period-bars';

@Component({
  selector: 'app-category-trend',
  imports: [Card, PeriodBars],
  templateUrl: './category-trend.html',
  styleUrl: './category-trend.css',
})
export class CategoryTrend {
  readonly history = input.required<CategoryHistory>();
  readonly today = input.required<string>();

  protected readonly chart = computed(() => {
    const history = this.history();
    const { period, type, unit } = history.currentProgress;
    const points = getCategoryTrend(history, this.today());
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
      period,
      hasRecords: points.some(({ amount }) => amount !== null),
      points,
    };
  });
}
