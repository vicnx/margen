import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import { DriveBackupService } from '../../core/services/drive-backup.service';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-backup-history',
  imports: [DatePipe, Button, LucideDynamicIcon],
  templateUrl: './backup-history.html',
  styleUrl: './backup-history.css',
})
export class BackupHistory {
  protected readonly icons = icons;

  readonly busy = input.required<boolean>();
  protected readonly cloud = inject(DriveBackupService);
  protected readonly previous = computed(() => this.cloud.copies().slice(1));
}
