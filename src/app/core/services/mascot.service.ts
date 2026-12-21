import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

import { MASCOTS, MascotId, MascotOption, isMascotId } from '../models/mascot.model';
import { MargenDatabase } from './margen-database';
import { ThemeService } from './theme.service';

@Injectable({ providedIn: 'root' })
export class MascotService {
  private readonly document = inject(DOCUMENT);
  readonly visible = signal(this.readOption('visible'));
  readonly animated = signal(this.readOption('animated'));
  readonly optionError = signal(false);

  private readonly database = inject(MargenDatabase);
  private readonly themeService = inject(ThemeService);
  private readonly selected = signal<MascotId>('miga');
  private readonly savingSelection = signal(false);
  private readonly failedSelection = signal(false);

  readonly mascot = this.selected.asReadonly();
  readonly saving = this.savingSelection.asReadonly();
  readonly saveFailed = this.failedSelection.asReadonly();

  private readOption(option: MascotOption): boolean {
    try {
      return this.document.defaultView?.localStorage.getItem('margen.mascot.' + option) !== 'false';
    } catch {
      return true;
    }
  }

  setOption(option: MascotOption, enabled: boolean): void {
    this[option].set(enabled);
    try {
      const storage = this.document.defaultView?.localStorage;
      storage?.setItem('margen.mascot.' + option, String(enabled));
      this.optionError.set(!storage);
    } catch {
      this.optionError.set(true);
    }
  }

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
