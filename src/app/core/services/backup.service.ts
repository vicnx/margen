import { Injectable, inject, signal } from '@angular/core';

import { BACKUP_FORMAT, BACKUP_VERSION, MargenBackup } from '../models/backup.model';
import { isAccentId, isThemeId } from '../models/theme.model';
import { MargenDatabase } from './margen-database';
import { ThemeService } from './theme.service';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly database = inject(MargenDatabase);
  private readonly themeService = inject(ThemeService);
  private readonly restoringState = signal(false);

  readonly restoring = this.restoringState.asReadonly();

  createBackup(): Promise<MargenBackup> {
    const { categories, entries, preferences } = this.database;
    return this.database.transaction('r', [categories, entries, preferences], async () => {
      const [savedCategories, savedEntries, [theme, accent]] = await Promise.all([
        categories.toArray(),
        entries.toArray(),
        preferences.bulkGet(['theme', 'accent']),
      ]);

      return {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        categories: savedCategories,
        entries: savedEntries,
        preferences: {
          theme: isThemeId(theme?.value) ? theme.value : this.themeService.theme(),
          accent: isAccentId(accent?.value) ? accent.value : this.themeService.accent(),
        },
      };
    });
  }

  async restoreBackup(backup: MargenBackup, restoreAppearance: boolean): Promise<void> {
    if (this.restoringState()) throw new Error('Ya se está restaurando una copia.');

    this.restoringState.set(true);
    const { categories, entries, preferences } = this.database;
    try {
      await this.database.transaction('rw', [categories, entries, preferences], async () => {
        await entries.clear();
        await categories.clear();
        await categories.bulkAdd(backup.categories);
        await entries.bulkAdd(backup.entries);
        if (restoreAppearance) {
          await preferences.bulkPut([
            { id: 'theme', value: backup.preferences.theme },
            { id: 'accent', value: backup.preferences.accent },
          ]);
        }
      });

      if (restoreAppearance) this.themeService.applyRestoredAppearance(backup.preferences);
    } finally {
      this.restoringState.set(false);
    }
  }
}
