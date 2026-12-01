import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

import {
  AccentId,
  DEFAULT_ACCENT,
  DEFAULT_THEME,
  ThemeId,
  ThemePreferences,
  isAccentId,
  isThemeId,
} from '../models/theme.model';

const STORAGE_KEY = 'margen.preferences.v1';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  private readonly initialPreferences = this.loadPreferences();
  private readonly themeSignal = signal<ThemeId>(this.initialPreferences.theme);
  private readonly accentSignal = signal<AccentId>(this.initialPreferences.accent);

  readonly theme = this.themeSignal.asReadonly();
  readonly accent = this.accentSignal.asReadonly();

  constructor() {
    effect(() => {
      const currentTheme = this.themeSignal();
      const currentAccent = this.accentSignal();

      const root = this.document.documentElement;
      root.dataset['theme'] = currentTheme;
      root.dataset['accent'] = currentAccent;

      this.savePreferences({ theme: currentTheme, accent: currentAccent });
    });
  }

  setTheme(theme: ThemeId): void {
    this.themeSignal.set(theme);
  }

  setAccent(accent: AccentId): void {
    this.accentSignal.set(accent);
  }

  resetDefaults(): void {
    this.themeSignal.set(DEFAULT_THEME);
    this.accentSignal.set(DEFAULT_ACCENT);
  }

  private loadPreferences(): ThemePreferences {
    try {
      const raw = this.document.defaultView?.localStorage?.getItem(STORAGE_KEY);
      if (!raw) {
        return { theme: DEFAULT_THEME, accent: DEFAULT_ACCENT };
      }

      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) {
        return { theme: DEFAULT_THEME, accent: DEFAULT_ACCENT };
      }

      const record = parsed as Record<string, unknown>;
      return {
        theme: isThemeId(record['theme']) ? record['theme'] : DEFAULT_THEME,
        accent: isAccentId(record['accent']) ? record['accent'] : DEFAULT_ACCENT,
      };
    } catch {
      return { theme: DEFAULT_THEME, accent: DEFAULT_ACCENT };
    }
  }

  private savePreferences(preferences: ThemePreferences): void {
    try {
      this.document.defaultView?.localStorage?.setItem(
        STORAGE_KEY,
        JSON.stringify(preferences),
      );
    } catch {
      // Ignora fallos de cuota o modo privado sin bloquear la interfaz.
    }
  }
}

