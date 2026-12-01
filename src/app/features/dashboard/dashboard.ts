import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  LucideArrowRight,
  LucideClock,
  LucideDynamicIcon,
  LucideLayers,
} from '@lucide/angular';

import {
  DashboardCategoryItem,
  LimitStatus,
  PERIOD_LABELS,
  STATUS_LABELS,
  evaluateCategoryLimit,
} from '../../core/models/category.model';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ProgressBar } from '../../shared/ui/progress-bar/progress-bar';
import { DEMO_CATEGORIES } from './dashboard.mock';

@Component({
  selector: 'app-dashboard',
  imports: [
    DecimalPipe,
    PageHeader,
    Card,
    ProgressBar,
    Button,
    LucideDynamicIcon,
    LucideLayers,
    LucideClock,
    LucideArrowRight,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly router = inject(Router);

  protected readonly periodLabels = PERIOD_LABELS;
  protected readonly statusLabels = STATUS_LABELS;

  protected readonly items: readonly DashboardCategoryItem[] = DEMO_CATEGORIES.map((entry) => ({
    category: entry.category,
    metrics: evaluateCategoryLimit(entry.category),
    icon: entry.icon,
  }));

  protected readonly summary = computed(() => {
    const total = this.items.length;
    const exceeded = this.items.filter((item) => item.metrics.status === 'exceeded').length;
    const warning = this.items.filter((item) => item.metrics.status === 'warning').length;
    const normal = total - exceeded - warning;

    return { total, normal, warning, exceeded };
  });

  protected statusBadgeStyle(status: LimitStatus): Record<string, string> {
    const styleMap: Record<LimitStatus, Record<string, string>> = {
      normal: {
        'background-color': 'var(--status-normal-soft)',
        color: 'var(--status-normal-text)',
      },
      warning: {
        'background-color': 'var(--status-warning-soft)',
        color: 'var(--status-warning-text)',
      },
      exceeded: {
        'background-color': 'var(--status-exceeded-soft)',
        color: 'var(--status-exceeded-text)',
      },
    };
    return styleMap[status];
  }

  protected abs(value: number): number {
    return Math.abs(value);
  }

  protected navigateTo(path: string): void {
    void this.router.navigate([path]);
  }
}
