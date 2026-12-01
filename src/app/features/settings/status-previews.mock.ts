import { StatusPreview } from '../../core/models/category.model';

export const STATUS_PREVIEWS: readonly StatusPreview[] = [
  { range: '< 80 %', percentage: 52, status: 'normal' },
  { range: '80 % a < 100 %', percentage: 87, status: 'warning' },
  { range: '≥ 100 %', percentage: 112, status: 'exceeded' },
];
