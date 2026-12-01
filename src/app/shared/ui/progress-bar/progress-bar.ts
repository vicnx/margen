import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { LimitStatus, STATUS_LABELS } from '../../../core/models/category.model';

const barColors: Record<LimitStatus, string> = {
  normal: 'var(--status-normal)',
  warning: 'var(--status-warning)',
  exceeded: 'var(--status-exceeded)',
};

@Component({
  selector: 'app-progress-bar',
  imports: [DecimalPipe],
  templateUrl: './progress-bar.html',
  styleUrl: './progress-bar.css',
})
export class ProgressBar {
  readonly percentage = input.required<number>();
  readonly status = input<LimitStatus>('normal');
  readonly ariaLabel = input('Progreso del límite');
  readonly ariaValueText = input<string | null>(null);

  protected readonly clampedWidth = computed(() =>
    Math.min(Math.max(this.percentage(), 0), 100),
  );

  protected readonly barColor = computed(() => barColors[this.status()]);
  protected readonly statusLabels = STATUS_LABELS;
}
