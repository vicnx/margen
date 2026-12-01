import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

import {
  AccentId,
  DEFAULT_ACCENT,
  DEFAULT_THEME,
  StoredThemePreference,
  ThemeId,
  ThemePreferences,
  isAccentId,
  isThemeId,
} from '../models/theme.model';
import { MargenDatabase } from './margen-database';

const STORAGE_KEY = 'margen.preferences.v1';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly database = inject(MargenDatabase);

  private readonly initialPreferences = this.loadPreferences();
  private readonly themeSignal = signal<ThemeId>(this.initialPreferences.theme);
  private readonly accentSignal = signal<AccentId>(this.initialPreferences.accent);
  private readonly failedPreferences = signal<readonly StoredThemePreference['id'][]>([]);
  private readonly saveVersions = { theme: 0, accent: 0 };

  readonly theme = this.themeSignal.asReadonly();
  readonly accent = this.accentSignal.asReadonly();
  readonly unsavedPreferences = this.failedPreferences.asReadonly();

  constructor() {
    effect(() => {
      const currentTheme = this.themeSignal();
      const currentAccent = this.accentSignal();

      const root = this.document.documentElement;
      root.dataset['theme'] = currentTheme;
      root.dataset['accent'] = currentAccent;
    });
  }

  async restoreTheme(): Promise<void> {
    try {
      await this.database.transaction('rw', this.database.preferences, async () => {
        const [theme, accent] = await this.database.preferences.bulkGet(['theme', 'accent']);
        if (isThemeId(theme?.value)) {
          this.themeSignal.set(theme.value);
        } else {
          await this.database.preferences.put({ id: 'theme', value: this.initialPreferences.theme });
        }

        if (isAccentId(accent?.value)) {
          this.accentSignal.set(accent.value);
        } else {
          await this.database.preferences.put({ id: 'accent', value: this.initialPreferences.accent });
        }
      });
      this.document.defaultView?.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Conserva los valores anteriores si la migración falla.
    }
  }

  setTheme(theme: ThemeId): void {
    if (!isThemeId(theme)) return;

    this.themeSignal.set(theme);
    void this.savePreferences([{ id: 'theme', value: theme }]);
  }

  setAccent(accent: AccentId): void {
    if (!isAccentId(accent)) return;

    this.accentSignal.set(accent);
    void this.savePreferences([{ id: 'accent', value: accent }]);
  }

  resetDefaults(): void {
    this.themeSignal.set(DEFAULT_THEME);
    this.accentSignal.set(DEFAULT_ACCENT);
    void this.savePreferences([
      { id: 'theme', value: DEFAULT_THEME },
      { id: 'accent', value: DEFAULT_ACCENT },
    ]);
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

  private async savePreferences(preferences: StoredThemePreference[]): Promise<void> {
    const attempts = preferences.map(({ id }) => ({ id, version: ++this.saveVersions[id] }));
    let failed = false;
    try {
      await this.database.transaction('rw', this.database.preferences, () =>
        this.database.preferences.bulkPut(preferences),
      );
    } catch {
      failed = true;
    }

    // Una operación anterior no debe actualizar el aviso de una selección más reciente.
    const latest = attempts
      .filter(({ id, version }) => this.saveVersions[id] === version)
      .map(({ id }) => id);
    this.failedPreferences.update((current) => [
      ...current.filter((id) => !latest.includes(id)),
      ...(failed ? latest : []),
    ]);
  }
}

