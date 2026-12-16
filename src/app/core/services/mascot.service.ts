import { Injectable, inject, signal } from '@angular/core';

import { MASCOTS, MascotId, isMascotId } from '../models/mascot.model';
import { MargenDatabase } from './margen-database';
import { ThemeService } from './theme.service';

@Injectable({ providedIn: 'root' })
export class MascotService {
  private readonly database = inject(MargenDatabase);
  private readonly themeService = inject(ThemeService);
  private readonly selected = signal<MascotId>('miga');
  private readonly savingSelection = signal(false);
  private readonly failedSelection = signal(false);

  readonly mascot = this.selected.asReadonly();
  readonly saving = this.savingSelection.asReadonly();
  readonly saveFailed = this.failedSelection.asReadonly();

  async restoreSelection(): Promise<void> {
    try {
      const preference = await this.database.preferences.get('mascot');
      if (isMascotId(preference?.value)) this.selected.set(preference.value);
    } catch {
      // Si no se puede leer IndexedDB, se muestra la mascota predeterminada.
    }
  }

  applyRestoredSelection(mascot: MascotId): void {
    this.selected.set(mascot);
    this.failedSelection.set(false);
  }

  async select(mascot: MascotId): Promise<void> {
    if (!isMascotId(mascot) || this.saving()) return;

    this.savingSelection.set(true);
    this.failedSelection.set(false);
    const accent = MASCOTS[mascot].accent;
    try {
      const { preferences } = this.database;
      await this.database.transaction('rw', preferences, () =>
        preferences.bulkPut([
          { id: 'mascot', value: mascot },
          { id: 'accent', value: accent },
        ]),
      );
      this.selected.set(mascot);
      this.themeService.applySavedAccent(accent);
    } catch {
      this.failedSelection.set(true);
    } finally {
      this.savingSelection.set(false);
    }
  }
}
