import { CategoryType } from './category.model';

export interface ActivityFilter {
  readonly type: CategoryType | null;
  readonly categoryId: string;
}

export const ALL_MOVEMENTS: ActivityFilter = { type: null, categoryId: '' };
