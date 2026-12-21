import { CategoryLimitMetrics, CategoryProgress } from './category.model';
import { AccentId } from './theme.model';

export const MASCOTS = {
  miga: { name: 'Miga', accent: 'emerald' },
  tiza: { name: 'Tiza', accent: 'violet' },
  nimbo: { name: 'Nimbo', accent: 'sky' },
} as const satisfies Record<string, { readonly name: string; readonly accent: AccentId }>;

export type MascotId = keyof typeof MASCOTS;
export type MascotMood = 'excited' | 'happy' | 'attentive' | 'worried' | 'sad' | 'sleeping';
export type MascotOption = 'visible' | 'animated';

export interface MascotLimit {
  readonly progress: Pick<CategoryProgress, 'limit' | 'consumed'>;
  readonly metrics: CategoryLimitMetrics;
}
export interface MascotReaction {
  readonly kind: 'saved' | 'quick' | 'undone';
}

export interface StoredMascotPreference {
  readonly id: 'mascot';
  readonly value: MascotId;
}

export function isMascotId(value: unknown): value is MascotId {
  return typeof value === 'string' && Object.hasOwn(MASCOTS, value);
}
