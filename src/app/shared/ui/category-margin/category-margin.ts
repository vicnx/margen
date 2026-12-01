import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { CategoryProgress, STATUS_LABELS, evaluateCategoryLimit } from '../../../core/models/category.model';
import { EntryAmountPipe } from '../entry-amount.pipe';
import { ProgressBar } from '../progress-bar/progress-bar';

@Component({
  selector: 'app-category-margin',
  imports: [DecimalPipe, EntryAmountPipe, ProgressBar],
  templateUrl: './category-margin.html',
  styleUrl: './category-margin.css',
})
export class CategoryMargin {
  readonly progress = input.required<CategoryProgress>();
  readonly compact = input(false);
  readonly limitTitle = input('');
  readonly showLimitStatus = input(false);
  protected readonly metrics = computed(() => evaluateCategoryLimit(this.progress()));
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly limitStatus = computed(() => {
    const metrics = this.metrics();
    if (metrics.status === 'normal') return '';
    if (metrics.status === 'warning') return 'Cerca del límite';
    return metrics.remaining < 0 ? STATUS_LABELS.exceeded : 'Límite alcanzado';
  });
  protected readonly limitTitles = {
    daily: 'Límite de hoy',
    weekly: 'Límite de esta semana',
    monthly: 'Límite de este mes',
  };
}
