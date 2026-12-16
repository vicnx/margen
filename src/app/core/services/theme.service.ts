import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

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
const DEFAULT_PREFERENCES: ThemePreferences = { theme: DEFAULT_THEME, accent: DEFAULT_ACCENT };

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly database = inject(MargenDatabase);

  private readonly initialPreferences = this.loadLegacyPreferences();
  private readonly preferences = signal(this.initialPreferences);
  private readonly failedPreferences = signal<readonly StoredThemePreference['id'][]>([]);
  private readonly saveVersions = { theme: 0, accent: 0 };

  readonly theme = computed(() => this.preferences().theme);
  readonly accent = computed(() => this.preferences().accent);
  readonly unsavedPreferences = this.failedPreferences.asReadonly();

  constructor() {
    effect(() => {
      const { theme, accent } = this.preferences();

      const root = this.document.documentElement;
      root.dataset['theme'] = theme;
      root.dataset['accent'] = accent;
    });
  }

  async restorePreferences(): Promise<void> {
    try {
      const restored = await this.database.transaction(
        'rw',
        this.database.preferences,
        async () => {
          const [storedTheme, storedAccent] = await this.database.preferences.bulkGet([
            'theme',
            'accent',
          ]);
          const theme = isThemeId(storedTheme?.value)
            ? storedTheme.value
            : this.initialPreferences.theme;
          const accent = isAccentId(storedAccent?.value)
            ? storedAccent.value
            : this.initialPreferences.accent;

          const preferencesToMigrate: StoredThemePreference[] = [];
          if (theme !== storedTheme?.value)
            preferencesToMigrate.push({ id: 'theme', value: theme });
          if (accent !== storedAccent?.value)
            preferencesToMigrate.push({ id: 'accent', value: accent });
          if (preferencesToMigrate.length > 0) {
            await this.database.preferences.bulkPut(preferencesToMigrate);
          }
          return { theme, accent };
        },
      );

      this.preferences.set(restored);
      this.document.defaultView?.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Si falla la transacción, la apariencia inicial y la copia antigua siguen disponibles.
    }
  }

  setTheme(theme: ThemeId): void {
    if (!isThemeId(theme)) return;

    this.preferences.update((current) => ({ ...current, theme }));
    void this.savePreferences([{ id: 'theme', value: theme }]);
  }

  setAccent(accent: AccentId): void {
    if (!isAccentId(accent)) return;

    this.preferences.update((current) => ({ ...current, accent }));
    void this.savePreferences([{ id: 'accent', value: accent }]);
  }

  applySavedAccent(accent: AccentId): void {
    this.saveVersions.accent++;
    this.preferences.update((current) => ({ ...current, accent }));
    this.failedPreferences.update((failed) => failed.filter((id) => id !== 'accent'));
  }

  resetDefaults(): void {
    this.preferences.set(DEFAULT_PREFERENCES);
    void this.savePreferences([
      { id: 'theme', value: DEFAULT_THEME },
      { id: 'accent', value: DEFAULT_ACCENT },
    ]);
  }

  applyRestoredAppearance(preferences: ThemePreferences): void {
    this.saveVersions.theme++;
    this.saveVersions.accent++;
    this.preferences.set(preferences);
    this.failedPreferences.set([]);
  }

  private loadLegacyPreferences(): ThemePreferences {
    try {
      const raw = this.document.defaultView?.localStorage?.getItem(STORAGE_KEY);
      if (!raw) {
        return DEFAULT_PREFERENCES;
      }

      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) {
        return DEFAULT_PREFERENCES;
      }

      const record = parsed as Record<string, unknown>;
      return {
        theme: isThemeId(record['theme']) ? record['theme'] : DEFAULT_THEME,
        accent: isAccentId(record['accent']) ? record['accent'] : DEFAULT_ACCENT,
      };
    } catch {
      return DEFAULT_PREFERENCES;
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
