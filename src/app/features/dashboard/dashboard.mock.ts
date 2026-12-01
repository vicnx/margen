import {
  LucideCigarette,
  LucideFuel,
  LucideIcon,
  LucideUtensils,
} from '@lucide/angular';

import { CategoryLimitPreview } from '../../core/models/category.model';

export interface DemoCategoryEntry {
  readonly category: CategoryLimitPreview;
  readonly icon: LucideIcon;
}

export const DEMO_CATEGORIES: readonly DemoCategoryEntry[] = [
  {
    category: {
      id: 'alimentacion',
      name: 'Alimentación',
      type: 'monetary',
      unit: '€',
      period: 'monthly',
      limit: 250,
      consumed: 82.67,
    },
    icon: LucideUtensils,
  },
  {
    category: {
      id: 'gasolina',
      name: 'Gasolina',
      type: 'monetary',
      unit: '€',
      period: 'monthly',
      limit: 100,
      consumed: 112.5,
    },
    icon: LucideFuel,
  },
  {
    category: {
      id: 'tabaco',
      name: 'Tabaco',
      type: 'quantity',
      unit: 'unidades',
      period: 'daily',
      limit: 5,
      consumed: 3,
    },
    icon: LucideCigarette,
  },
];

