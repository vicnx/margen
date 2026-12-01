import { Component, computed, input } from '@angular/core';

import { LimitStatus } from '../../../core/models/category.model';

@Component({
  selector: 'app-progress-bar',
  templateUrl: './progress-bar.html',
  styleUrl: './progress-bar.css',
})
export class ProgressBar {
  readonly percentage = input.required<number>();
  readonly status = input<LimitStatus>('normal');
  readonly ariaLabel = input('Progreso del límite');

  protected readonly clampedWidth = computed(() =>
    Math.min(Math.max(this.percentage(), 0), 100),
  );

  protected readonly roundedPercentage = computed(() =>
    Math.max(0, Math.round(this.percentage())),
  );

  protected readonly barColor = computed(() => {
    const colorMap: Record<LimitStatus, string> = {
      normal: 'var(--status-normal)',
      warning: 'var(--status-warning)',
      exceeded: 'var(--status-exceeded)',
    };
    return colorMap[this.status()];
  });
}
