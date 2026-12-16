import { Component, inject, signal } from '@angular/core';
import { LucideCheck, LucidePalette, LucideRotateCcw, LucideSparkles } from '@lucide/angular';

import { STATUS_LABELS } from '../../core/models/category.model';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { MASCOTS, isMascotId } from '../../core/models/mascot.model';
import {
  ACCENT_OPTIONS,
  AccentId,
  DEFAULT_THEME,
  THEME_OPTIONS,
  ThemeId,
} from '../../core/models/theme.model';
import { BackupService } from '../../core/services/backup.service';
import { MargenDatabase } from '../../core/services/margen-database';
import { MascotService } from '../../core/services/mascot.service';
import { ThemeService } from '../../core/services/theme.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { MascotAvatar } from '../../shared/ui/mascot-avatar/mascot-avatar';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ProgressBar } from '../../shared/ui/progress-bar/progress-bar';
import { loadDemoData } from './demo-data.loader';
import { SettingsBackup } from './settings-backup';
import { SettingsCredits } from './settings-credits';
import { STATUS_PREVIEWS } from './status-previews.mock';

@Component({
  selector: 'app-settings',
  imports: [
    PageHeader,
    Card,
    ConfirmationBadge,
    MascotAvatar,
    ProgressBar,
    Button,
    SettingsBackup,
    SettingsCredits,
    LucidePalette,
    LucideSparkles,
    LucideCheck,
    LucideRotateCcw,
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  private readonly database = inject(MargenDatabase);
  protected readonly themeService = inject(ThemeService);
  protected readonly mascotService = inject(MascotService);
  protected readonly restoringBackup = inject(BackupService).restoring;
  protected readonly demoAvailable = loadDemoData !== null;
  protected readonly demoBusy = signal(false);
  protected readonly demoNotice = signal<ConfirmationNotice | null>(null);
  protected readonly demoError = signal('');

  protected readonly themes = THEME_OPTIONS;
  protected readonly accents = ACCENT_OPTIONS;
  protected readonly mascots = Object.keys(MASCOTS)
    .filter(isMascotId)
    .map((id) => ({
      id,
      ...MASCOTS[id],
      accentLabel: this.accents.find(({ id: accent }) => accent === MASCOTS[id].accent)?.label,
    }));
  protected readonly defaultTheme = DEFAULT_THEME;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusPreviews = STATUS_PREVIEWS;

  protected selectTheme(theme: ThemeId): void {
    this.themeService.setTheme(theme);
  }

  protected selectAccent(accent: AccentId): void {
    this.themeService.setAccent(accent);
  }

  protected resetPreferences(): void {
    this.themeService.resetDefaults();
  }

  protected async changeDemoData(enabled: boolean): Promise<void> {
    if (!loadDemoData || this.demoBusy() || this.restoringBackup()) return;

    this.demoBusy.set(true);
    this.demoNotice.set(null);
    this.demoError.set('');
    try {
      const { updateDemoData } = await loadDemoData();
      await updateDemoData(this.database, enabled);
      this.demoNotice.set({
        message: enabled ? 'Datos de prueba cargados' : 'Datos de prueba retirados',
      });
    } catch {
      this.demoError.set('No se pudieron actualizar los datos de prueba.');
    } finally {
      this.demoBusy.set(false);
    }
  }
}
