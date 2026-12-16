import { AccentId } from './theme.model';

export const MASCOTS = {
  miga: { name: 'Miga', accent: 'emerald' },
  tiza: { name: 'Tiza', accent: 'violet' },
  nimbo: { name: 'Nimbo', accent: 'sky' },
} as const satisfies Record<string, { readonly name: string; readonly accent: AccentId }>;

export type MascotId = keyof typeof MASCOTS;
export type MascotExpression = 'happy' | 'attentive' | 'surprised' | 'grumpy';

export interface StoredMascotPreference {
  readonly id: 'mascot';
  readonly value: MascotId;
}

export function isMascotId(value: unknown): value is MascotId {
  return typeof value === 'string' && Object.hasOwn(MASCOTS, value);
}
