import { CategoryType, PeriodType } from './category.model';

export const CATEGORY_NAME_MAX = 80;
export const CATEGORY_UNIT_MAX = 30;

interface CategoryBase {
  readonly id: string;
  readonly name: string;
  readonly period: PeriodType;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly archived: boolean;
  readonly showToday?: boolean;
  readonly icon?: string;
}

export interface MonetaryCategory extends CategoryBase {
  readonly type: 'monetary';
  /** Código ISO 4217, por ejemplo EUR. */
  readonly currency: string;
  /** Importe expresado en céntimos para evitar decimales binarios. */
  readonly limitMinorUnits: number;
}

export interface QuantityCategory extends CategoryBase {
  readonly type: 'quantity';
  readonly unit: string;
  readonly limit: number;
}

export type Category = MonetaryCategory | QuantityCategory;

export type CategoryDefinition =
  | Omit<MonetaryCategory, 'id' | 'createdAt' | 'updatedAt' | 'archived'>
  | Omit<QuantityCategory, 'id' | 'createdAt' | 'updatedAt' | 'archived'>;

export interface CategoryDraft {
  showToday: boolean;
  type: CategoryType;
  name: string;
  period: PeriodType;
  limit: number | null;
  currency: string;
  unit: string;
  icon: string;
}
