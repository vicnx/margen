import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/settings-icons';
import { STATUS_LABELS } from '../../core/models/category.model';
import { DashboardOrderService } from '../../core/services/dashboard-order.service';
import { DATE_FORMATS, DateFormatService } from '../../core/services/date-format.service';
import { MascotService } from '../../core/services/mascot.service';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ProgressBar } from '../../shared/ui/progress-bar/progress-bar';
import { SettingsAppearance } from './settings-appearance';
import { SettingsSwitch } from './settings-switch';
import { SettingsSection } from './settings-section';
import { SettingsBackup } from './settings-backup';
import { SettingsCredits } from './settings-credits';
import { SettingsUpdate } from './settings-update';
import { STATUS_PREVIEWS } from './status-previews.mock';

@Component({
  selector: 'app-settings',
  imports: [
    DatePipe,
    SettingsSwitch,
    PageHeader,
    Card,
    SettingsAppearance,
    SettingsSection,
    ProgressBar,
    SettingsBackup,
    SettingsCredits,
    SettingsUpdate,
    LucideDynamicIcon,
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  protected readonly dates = inject(DateFormatService);
  protected readonly formats = DATE_FORMATS;
  protected readonly formatLabels = {
    'dd/MM/yyyy': 'Día/mes/año',
    'MM/dd/yyyy': 'Mes/día/año',
    'yyyy-MM-dd': 'Año-mes-día',
  };
  protected readonly datePreferenceError = signal(false);
  protected readonly dashboardOrder = inject(DashboardOrderService);
  protected readonly orderPreferenceError = signal(false);
  protected readonly icons = icons;

  protected readonly mascotService = inject(MascotService);

  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusPreviews = STATUS_PREVIEWS;

  protected setReordering(enabled: boolean): void {
    this.orderPreferenceError.set(!this.dashboardOrder.setEnabled(enabled));
  }

  protected setDateFormat(pattern: string): void {
    this.datePreferenceError.set(!this.dates.setFormat(pattern));
  }
}
