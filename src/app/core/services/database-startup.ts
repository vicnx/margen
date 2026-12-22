import { inject, signal } from '@angular/core';

import { MargenDatabase } from './margen-database';
import { MascotService } from './mascot.service';
import { ThemeService } from './theme.service';

type StartupState = 'opening' | 'failed' | 'ready';

export function startDatabase() {
  const database = inject(MargenDatabase);
  const theme = inject(ThemeService);
  const mascot = inject(MascotService);
  const status = signal<StartupState>('opening');

  void open();

  async function open(): Promise<void> {
    try {
      await database.open();
      await Promise.all([theme.restorePreferences(), mascot.restoreSelection()]);
      status.set('ready');
    } catch {
      status.set('failed');
    }
  }

  return status.asReadonly();
}
