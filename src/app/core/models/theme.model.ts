export type ThemeId = 'graphite' | 'light' | 'midnight' | 'forest';

export type AccentId = 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';

export interface ThemeOption {
  readonly id: ThemeId;
  readonly label: string;
  readonly description: string;
  readonly previewBg: string;
  readonly previewSurface: string;
  readonly previewText: string;
}

export interface AccentOption {
  readonly id: AccentId;
  readonly label: string;
  readonly swatch: string;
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
    previewBg: '#121316',
    previewSurface: '#191b20',
    previewText: '#f3f4f6',
  },
  {
    id: 'light',
    label: 'Light',
    description: 'Superficie clara cálida de alto contraste.',
    previewBg: '#f6f7f5',
    previewSurface: '#ffffff',
    previewText: '#171a18',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    description: 'Azul nocturno profundo y sereno.',
    previewBg: '#0b101b',
    previewSurface: '#121929',
    previewText: '#eef2ff',
  },
  {
    id: 'forest',
    label: 'Forest',
    description: 'Verde bosque apagado para lectura prolongada.',
    previewBg: '#0f1714',
    previewSurface: '#16211d',
    previewText: '#eef5f2',
  },
];

export const ACCENT_OPTIONS: readonly AccentOption[] = [
  { id: 'emerald', label: 'Esmeralda', swatch: '#34a87b' },
  { id: 'sky', label: 'Cielo', swatch: '#4aa3e8' },
  { id: 'amber', label: 'Ámbar', swatch: '#e09c34' },
  { id: 'rose', label: 'Rosa', swatch: '#e06b81' },
  { id: 'violet', label: 'Violeta', swatch: '#9583eb' },
];

export function isThemeId(value: unknown): value is ThemeId {
  return THEME_OPTIONS.some((option) => option.id === value);
}

export function isAccentId(value: unknown): value is AccentId {
  return ACCENT_OPTIONS.some((option) => option.id === value);
}

