import { isAtLeastFraction } from '../utils/decimal-amount';

export type CategoryType = 'monetary' | 'quantity';

export type PeriodType = 'daily' | 'weekly' | 'monthly';

export type LimitStatus = 'normal' | 'warning' | 'exceeded';

export interface CategoryProgress {
  readonly name: string;
  readonly type: CategoryType;
  readonly unit: string;
  readonly period: PeriodType;
  readonly limit: number;
  readonly consumed: number;
}

export interface CategoryLimitMetrics {
  readonly percentage: number;
  /** Positivo si queda margen; negativo si se ha superado el límite. */
  readonly remaining: number;
  readonly status: LimitStatus;
}

export interface StatusPreview {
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
  warning: 'Cerca del límite',
  exceeded: 'Límite excedido',
};

/**
 * Calcula porcentaje, margen restante y estado visual:
 * normal (< 80 %), aviso (80 % a menos de 100 %) y excedido (>= 100 %).
 */
export function evaluateCategoryLimit(category: CategoryProgress): CategoryLimitMetrics {
  if (category.limit <= 0) {
    return {
      percentage: 0,
      remaining: 0,
      status: 'normal',
    };
  }

  const percentage = (category.consumed / category.limit) * 100;
  const remaining = category.limit - category.consumed;
  let status: LimitStatus = 'normal';
  if (remaining <= 0) {
    status = 'exceeded';
  } else if (isAtLeastFraction(category.consumed, category.limit, 4n, 5n)) {
    status = 'warning';
  }

  return {
    percentage,
    remaining,
    status,
  };
}
