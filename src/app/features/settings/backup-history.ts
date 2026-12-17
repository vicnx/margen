import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { LucideCloudUpload, LucideRefreshCw } from '@lucide/angular';

import { DriveBackupService } from '../../core/services/drive-backup.service';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-backup-history',
  imports: [DatePipe, Button, LucideCloudUpload, LucideRefreshCw],
  templateUrl: './backup-history.html',
  styleUrl: './backup-history.css',
})
export class BackupHistory {
  readonly busy = input.required<boolean>();
  protected readonly cloud = inject(DriveBackupService);
  protected readonly previous = computed(() => this.cloud.copies().slice(1));
}
