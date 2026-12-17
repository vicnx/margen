import { Component, inject, input } from '@angular/core';

import { DriveBackupService } from '../../core/services/drive-backup.service';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-backup-connection',
  imports: [Button],
  templateUrl: './backup-connection.html',
  styleUrl: './backup-connection.css',
})
export class BackupConnection {
  readonly busy = input.required<boolean>();
  protected readonly cloud = inject(DriveBackupService);
  protected readonly auth = this.cloud.auth;
}
