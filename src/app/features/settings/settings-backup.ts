import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/settings-icons';
import { DriveBackupService } from '../../core/services/drive-backup.service';
import { Card } from '../../shared/ui/card/card';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { BackupConnection } from './backup-connection';
import { BackupHistory } from './backup-history';
import { BackupPreview } from './backup-preview';

@Component({
  selector: 'app-settings-backup',
  imports: [
    Card,
    LucideDynamicIcon,
    ConfirmationBadge,
    BackupConnection,
    BackupHistory,
    BackupPreview,
  ],
  templateUrl: './settings-backup.html',
  styleUrl: './settings-backup.css',
})
export class SettingsBackup {
  protected readonly icons = icons;

  private readonly heading = viewChild<ElementRef<HTMLHeadingElement>>('heading');
  private readonly history = viewChild(BackupHistory);
  private readonly injector = inject(Injector);
  protected readonly cloud = inject(DriveBackupService);
  readonly disabled = input(false);
  protected readonly busy = computed(() => this.disabled() || this.cloud.operation() !== null);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cloud.preview.set(null));
  }

  protected cancel(): void {
    if (this.busy()) return;
    this.cloud.preview.set(null);
    this.cloud.error.set('');
    afterNextRender(
      () => {
        if (!this.history()?.focusLastReview()) this.heading()?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  protected async restore(appearance: boolean): Promise<void> {
    if (this.busy()) return;
    await this.cloud.restore(appearance);
    if (!this.cloud.preview()) this.heading()?.nativeElement.focus();
  }
}
