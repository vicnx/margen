import { DOCUMENT, DatePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { MargenBackup } from '../../core/models/backup.model';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { BackupService } from '../../core/services/backup.service';
import { parseBackup } from '../../core/utils/backup';
import { getTodayKey } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';

@Component({
  selector: 'app-settings-backup',
  imports: [DatePipe, Button, Card, ConfirmationBadge],
  templateUrl: './settings-backup.html',
  styleUrl: './settings-backup.css',
})
export class SettingsBackup {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly backupService = inject(BackupService);
  private readonly backupHeading = viewChild<ElementRef<HTMLHeadingElement>>('backupHeading');
  private readonly previewHeading = viewChild<ElementRef<HTMLHeadingElement>>('previewHeading');

  readonly disabled = input(false);
  protected readonly operation = signal<'export' | 'read' | null>(null);
  protected readonly restoring = this.backupService.restoring;
  protected readonly busy = computed(
    () => this.disabled() || this.operation() !== null || this.restoring(),
  );
  protected readonly preview = signal<{ name: string; data: MargenBackup } | null>(null);
  protected readonly restoreAppearance = signal(true);
  protected readonly error = signal('');
  protected readonly notice = signal<ConfirmationNotice | null>(null);

  protected async exportBackup(): Promise<void> {
    if (this.busy()) return;

    this.operation.set('export');
    this.error.set('');
    this.notice.set(null);
    try {
      const backup = await this.backupService.createBackup();
      this.download(backup);
    } catch {
      this.error.set('No se pudo descargar la copia. Inténtalo de nuevo.');
    } finally {
      this.operation.set(null);
    }
  }

  protected async readBackup(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.busy()) return;

    this.operation.set('read');
    this.preview.set(null);
    this.restoreAppearance.set(true);
    this.error.set('');
    this.notice.set(null);
    try {
      const text = await file.text().catch(() => {
        throw new Error('No se pudo leer el archivo seleccionado.');
      });
      this.preview.set({ name: file.name, data: parseBackup(text) });
      afterNextRender(() => this.previewHeading()?.nativeElement.focus(), {
        injector: this.injector,
      });
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo validar la copia.');
    } finally {
      this.operation.set(null);
    }
  }

  protected async restoreBackup(): Promise<void> {
    const preview = this.preview();
    if (!preview || this.busy()) return;

    this.error.set('');
    try {
      await this.backupService.restoreBackup(preview.data, this.restoreAppearance());
      this.preview.set(null);
      this.notice.set({ message: 'Copia restaurada' });
      this.backupHeading()?.nativeElement.focus();
    } catch {
      this.error.set('No se pudo restaurar la copia. Se conservan tus datos actuales.');
    }
  }

  protected cancelRestore(): void {
    if (this.busy()) return;

    this.preview.set(null);
    this.error.set('');
    this.backupHeading()?.nativeElement.focus();
  }

  private download(backup: MargenBackup): void {
    const window = this.document.defaultView;
    if (!window) throw new Error('Descarga no disponible.');

    const file = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(file);
    const link = this.document.createElement('a');
    link.href = url;
    const day = getTodayKey(new Date(backup.exportedAt));
    link.download = `margen-copia-${day}.json`;
    link.hidden = true;
    this.document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 30_000);
    }
  }
}
