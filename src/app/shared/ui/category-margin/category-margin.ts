import { formatNumber } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input } from '@angular/core';

import {
  CategoryProgress,
  STATUS_LABELS,
  evaluateCategoryLimit,
} from '../../../core/models/category.model';
import { EntryAmountPipe } from '../entry-amount.pipe';
import { ProgressBar } from '../progress-bar/progress-bar';

@Component({
  selector: 'app-category-margin',
  imports: [EntryAmountPipe, ProgressBar],
  templateUrl: './category-margin.html',
  styleUrl: './category-margin.css',
})
export class CategoryMargin {
  private readonly locale = inject(LOCALE_ID);

  readonly progress = input.required<CategoryProgress>();
  readonly compact = input(false);
  readonly limitTitle = input('');
  protected readonly metrics = computed(() => evaluateCategoryLimit(this.progress()));
  protected readonly statusLabel = computed(() => {
    const { status, remaining } = this.metrics();
    return status === 'exceeded' && remaining === 0 ? 'Límite alcanzado' : STATUS_LABELS[status];
  });
  protected readonly percentageLabel = computed(() => {
    const { percentage, remaining, status } = this.metrics();
    const formatted = formatNumber(percentage, this.locale, '1.0-2');

    // El redondeo del porcentaje puede caer sobre un umbral que el consumo aún no ha cruzado.
    if (status === 'normal' && formatted === '80') return '< 80 %';
    if (formatted === '100') {
      if (remaining > 0) return '< 100 %';
      if (remaining < 0) return '> 100 %';
    }
    return `${formatted} %`;
  });
  protected readonly limitTitles = {
    daily: 'Límite de hoy',
    weekly: 'Límite de esta semana',
    monthly: 'Límite de este mes',
  };
}
