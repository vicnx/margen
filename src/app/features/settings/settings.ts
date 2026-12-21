import { Component, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import { STATUS_LABELS } from '../../core/models/category.model';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { BackupService } from '../../core/services/backup.service';
import { DashboardOrderService } from '../../core/services/dashboard-order.service';
import { MargenDatabase } from '../../core/services/margen-database';
import { MascotService } from '../../core/services/mascot.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ProgressBar } from '../../shared/ui/progress-bar/progress-bar';
import { loadDemoData } from './demo-data.loader';
import { SettingsAppearance } from './settings-appearance';
import { SettingsSwitch } from './settings-switch';
import { SettingsSection } from './settings-section';
import { SettingsBackup } from './settings-backup';
import { SettingsCredits } from './settings-credits';
import { STATUS_PREVIEWS } from './status-previews.mock';

@Component({
  selector: 'app-settings',
  imports: [
    SettingsSwitch,
    PageHeader,
    Card,
    ConfirmationBadge,
    SettingsAppearance,
    SettingsSection,
    ProgressBar,
    Button,
    SettingsBackup,
    SettingsCredits,
    LucideDynamicIcon,
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  protected readonly dashboardOrder = inject(DashboardOrderService);
  protected readonly orderPreferenceError = signal(false);
  protected readonly icons = icons;

  private readonly database = inject(MargenDatabase);
  protected readonly mascotService = inject(MascotService);
  protected readonly restoringBackup = inject(BackupService).restoring;
  protected readonly demoAvailable = loadDemoData !== null;
  protected readonly demoBusy = signal(false);
  protected readonly demoNotice = signal<ConfirmationNotice | null>(null);
  protected readonly demoError = signal('');

  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusPreviews = STATUS_PREVIEWS;

  protected setReordering(enabled: boolean): void {
    this.orderPreferenceError.set(!this.dashboardOrder.setEnabled(enabled));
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
