import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { DateFormatService } from '../../core/services/date-format.service';
import { icons } from '../../core/models/settings-icons';
import { DRIVE_COPY_LIMIT, DriveCopy } from '../../core/models/drive.model';
import { DriveBackupService } from '../../core/services/drive-backup.service';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-backup-history',
  imports: [DatePipe, Button, LucideDynamicIcon],
  templateUrl: './backup-history.html',
  styleUrl: './backup-history.css',
})
export class BackupHistory {
  protected readonly dates = inject(DateFormatService);
  protected readonly icons = icons;
  protected readonly copyLimit = DRIVE_COPY_LIMIT;

  readonly busy = input.required<boolean>();
  protected readonly cloud = inject(DriveBackupService);
  protected readonly count = computed(() => this.cloud.copies().length);
  protected readonly previous = computed(() => this.cloud.copies().slice(1));
  private lastReview?: Button;

  protected review(copy: DriveCopy, button: Button): void {
    this.lastReview = button;
    void this.cloud.read(copy);
  }

  focusLastReview(): boolean {
    if (!this.lastReview) return false;
    this.lastReview.focus();
    return true;
  }
}
