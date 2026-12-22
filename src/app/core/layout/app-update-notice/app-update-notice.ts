import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';

import { Button } from '../../../shared/ui/button/button';
import { AppUpdateService } from '../../services/app-update.service';
import { BackupService } from '../../services/backup.service';

@Component({
  selector: 'app-update-notice',
  imports: [Button],
  templateUrl: './app-update-notice.html',
  styleUrl: './app-update-notice.css',
})
export class AppUpdateNotice {
  private readonly document = inject(DOCUMENT);
  protected readonly updates = inject(AppUpdateService);
  protected readonly restoring = inject(BackupService).restoring;

  protected applyUpdate(): void {
    if (this.restoring()) return;
    const confirmed = this.document.defaultView?.confirm(
      'MARGEN se volverá a abrir. Asegúrate de haber guardado lo que estabas editando.',
    );
    if (confirmed) this.updates.reload();
  }
}
