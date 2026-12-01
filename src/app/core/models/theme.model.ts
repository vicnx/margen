export type ThemeId = 'graphite' | 'light' | 'midnight' | 'forest';

export type AccentId = 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';

export interface ThemeOption {
  readonly id: ThemeId;
  readonly label: string;
  readonly description: string;
}

export interface AccentOption {
  readonly id: AccentId;
  readonly label: string;
}

export interface ThemePreferences {
  readonly theme: ThemeId;
  readonly accent: AccentId;
}

export type StoredThemePreference =
  | { readonly id: 'theme'; readonly value: ThemeId }
  | { readonly id: 'accent'; readonly value: AccentId };

export const DEFAULT_THEME: ThemeId = 'graphite';
export const DEFAULT_ACCENT: AccentId = 'emerald';

export const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    id: 'graphite',
    label: 'Graphite',
    description: 'Gris carbón equilibrado y predeterminado.',
  },
  {
    id: 'light',
    label: 'Light',
    description: 'Superficie clara cálida de alto contraste.',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    description: 'Azul nocturno profundo y sereno.',
  },
  {
    id: 'forest',
    label: 'Forest',
    description: 'Verde bosque apagado para lectura prolongada.',
  },
];

export const ACCENT_OPTIONS: readonly AccentOption[] = [
  { id: 'emerald', label: 'Esmeralda' },
  { id: 'sky', label: 'Cielo' },
  { id: 'amber', label: 'Ámbar' },
  { id: 'rose', label: 'Rosa' },
  { id: 'violet', label: 'Violeta' },
];

export function isThemeId(value: unknown): value is ThemeId {
  return THEME_OPTIONS.some((option) => option.id === value);
}

export function isAccentId(value: unknown): value is AccentId {
  return ACCENT_OPTIONS.some((option) => option.id === value);
}

