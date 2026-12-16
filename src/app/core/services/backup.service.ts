import { Injectable, inject, signal } from '@angular/core';

import { BACKUP_FORMAT, BACKUP_VERSION, CurrentBackup, MargenBackup } from '../models/backup.model';
import { isMascotId } from '../models/mascot.model';
import { isAccentId, isThemeId } from '../models/theme.model';
import { MargenDatabase } from './margen-database';
import { MascotService } from './mascot.service';
import { ThemeService } from './theme.service';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly database = inject(MargenDatabase);
  private readonly themeService = inject(ThemeService);
  private readonly mascotService = inject(MascotService);
  private readonly restoringState = signal(false);

  readonly restoring = this.restoringState.asReadonly();

  createBackup(): Promise<CurrentBackup> {
    const { categories, entries, preferences, receivables } = this.database;
    return this.database.transaction(
      'r',
      [categories, entries, preferences, receivables],
      async () => {
        const [savedCategories, savedEntries, [theme, accent, mascot], savedReceivables] =
          await Promise.all([
            categories.toArray(),
            entries.toArray(),
            preferences.bulkGet(['theme', 'accent', 'mascot']),
            receivables.toArray(),
          ]);

        return {
          format: BACKUP_FORMAT,
          version: BACKUP_VERSION,
          exportedAt: new Date().toISOString(),
          categories: savedCategories,
          entries: savedEntries,
          receivables: savedReceivables,
          preferences: {
            theme: isThemeId(theme?.value) ? theme.value : this.themeService.theme(),
            accent: isAccentId(accent?.value) ? accent.value : this.themeService.accent(),
            mascot: isMascotId(mascot?.value) ? mascot.value : this.mascotService.mascot(),
          },
        };
      },
    );
  }

  async restoreBackup(backup: MargenBackup, restoreAppearance: boolean): Promise<void> {
    if (this.restoringState()) throw new Error('Ya se está restaurando una copia.');

    this.restoringState.set(true);
    const { categories, entries, preferences, receivables } = this.database;
    const { mascot } = backup.preferences;
    try {
      await this.database.transaction(
        'rw',
        [categories, entries, preferences, receivables],
        async () => {
          await entries.clear();
          await categories.clear();
          await categories.bulkAdd(backup.categories);
          await entries.bulkAdd(backup.entries);
          if (backup.version === BACKUP_VERSION) {
            await receivables.clear();
            await receivables.bulkAdd(backup.receivables);
          }
          if (restoreAppearance) {
            await preferences.bulkPut([
              { id: 'theme', value: backup.preferences.theme },
              { id: 'accent', value: backup.preferences.accent },
            ]);
            if (mascot !== undefined) await preferences.put({ id: 'mascot', value: mascot });
          }
        },
      );

      if (restoreAppearance) {
        this.themeService.applyRestoredAppearance(backup.preferences);
        if (mascot !== undefined) this.mascotService.applyRestoredSelection(mascot);
      }
    } finally {
      this.restoringState.set(false);
    }
  }
}
