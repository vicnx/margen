import { LucideIcon } from '@lucide/angular';

export type CategoryType = 'monetary' | 'quantity';

export type PeriodType = 'daily' | 'weekly' | 'monthly';

export type LimitStatus = 'normal' | 'warning' | 'exceeded';

export interface CategoryLimitPreview {
  readonly id: string;
  readonly name: string;
  readonly type: CategoryType;
  readonly unit: string;
  readonly period: PeriodType;
  readonly limit: number;
  readonly consumed: number;
}

export interface CategoryLimitMetrics {
  readonly percentage: number;
  readonly clampedPercentage: number;
  /** Positivo si queda margen; negativo si se ha superado el límite. */
  readonly remaining: number;
  readonly status: LimitStatus;
}

export interface DashboardCategoryItem {
  readonly category: CategoryLimitPreview;
  readonly metrics: CategoryLimitMetrics;
  readonly icon: LucideIcon;
}

export interface StatusPreview {
  readonly label: string;
  readonly range: string;
  readonly percentage: number;
  readonly status: LimitStatus;
}

export const PERIOD_LABELS: Readonly<Record<PeriodType, string>> = {
  daily: 'Diario',
  weekly: 'Semanal',
  monthly: 'Mensual',
};

export const STATUS_LABELS: Readonly<Record<LimitStatus, string>> = {
  normal: 'En margen',
  warning: 'Aviso',
  exceeded: 'Límite excedido',
};

/**
 * Calcula porcentaje, margen restante y estado visual:
 * normal (< 80 %), aviso (80 %–99,9 %) y excedido (>= 100 %).
 */
export function evaluateCategoryLimit(category: CategoryLimitPreview): CategoryLimitMetrics {
  if (category.limit <= 0) {
    return {
      percentage: 0,
      clampedPercentage: 0,
      remaining: 0,
      status: 'normal',
    };
  }

  const rawPercentage = (category.consumed / category.limit) * 100;
  let percentage = rawPercentage;
  let remaining = category.limit - category.consumed;
  if (category.type === 'quantity') {
    // Corrige el error de coma flotante al sumar cantidades como 0,1 + 0,7.
    if (Math.abs(rawPercentage - 80) <= 80 * Number.EPSILON) percentage = 80;
    if (Math.abs(rawPercentage - 100) <= 100 * Number.EPSILON) {
      percentage = 100;
      remaining = 0;
    }
  }

  let status: LimitStatus = 'normal';
  if (percentage >= 100) {
    status = 'exceeded';
  } else if (percentage >= 80) {
    status = 'warning';
  }

  return {
    percentage,
    clampedPercentage: Math.min(Math.max(percentage, 0), 100),
    remaining,
    status,
  };
}
