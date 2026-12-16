import { DatePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  DestroyRef,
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
import { DriveCopy } from '../../core/models/drive.model';
import { DriveAuthService } from '../../core/services/drive-auth.service';
import { DriveService } from '../../core/services/drive.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';

@Component({
  selector: 'app-settings-backup',
  providers: [DriveAuthService, DriveService],
  imports: [DatePipe, Button, Card, ConfirmationBadge],
  templateUrl: './settings-backup.html',
  styleUrl: './settings-backup.css',
})
export class SettingsBackup {
  protected readonly auth = inject(DriveAuthService);
  private readonly drive = inject(DriveService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly account = signal('');
  protected readonly copies = signal<DriveCopy[]>([]);
  protected readonly loaded = signal(false);
  protected readonly nextPage = signal<string | undefined>(undefined);
  private readonly injector = inject(Injector);
  private readonly backupService = inject(BackupService);
  private readonly backupHeading = viewChild<ElementRef<HTMLHeadingElement>>('backupHeading');
  private readonly previewHeading = viewChild<ElementRef<HTMLHeadingElement>>('previewHeading');

  readonly disabled = input(false);
  protected readonly operation = signal<'prepare' | 'connect' | 'list' | 'save' | 'read' | null>(
    null,
  );
  protected readonly restoring = this.backupService.restoring;
  protected readonly busy = computed(
    () => this.disabled() || this.operation() !== null || this.restoring(),
  );
  protected readonly preview = signal<MargenBackup | null>(null);
  protected readonly restoreAppearance = signal(true);
  protected readonly error = signal('');
  protected readonly notice = signal<ConfirmationNotice | null>(null);

  protected prepare(): Promise<void> {
    return this.run('prepare', () => this.auth.prepare());
  }

  protected connect(): Promise<void> {
    return this.run('connect', async () => {
      await this.auth.connect();
      this.clearView();
      await this.load();
    });
  }

  protected disconnect(): void {
    if (this.busy()) return;
    this.auth.disconnect();
    this.clearView();
    this.error.set('');
    this.notice.set(null);
  }

  private clearView(): void {
    this.account.set('');
    this.copies.set([]);
    this.nextPage.set(undefined);
    this.loaded.set(false);
    this.preview.set(null);
  }

  protected refresh(pageToken?: string): Promise<void> {
    return this.run('list', () => this.load(pageToken));
  }

  private async load(pageToken?: string): Promise<void> {
    if (!this.account()) this.account.set(await this.drive.account());
    const page = await this.drive.list(pageToken);
    this.copies.set(pageToken ? [...this.copies(), ...page.files] : page.files);
    this.nextPage.set(page.nextPageToken);
    this.loaded.set(true);
  }

  protected save(): Promise<void> {
    return this.run('save', async () => {
      await this.drive.save(await this.backupService.createBackup());
      this.notice.set({ message: 'Copia guardada y verificada' });
      await this.load();
    });
  }

  protected read(copy: DriveCopy): Promise<void> {
    return this.run('read', async () => {
      this.restoreAppearance.set(true);
      this.preview.set(await this.drive.read(copy));
      if (!this.destroyRef.destroyed) {
        afterNextRender(() => this.previewHeading()?.nativeElement.focus(), {
          injector: this.injector,
        });
      }
    });
  }

  private async run(
    operation: NonNullable<ReturnType<typeof this.operation>>,
    task: () => Promise<void>,
  ): Promise<void> {
    if (this.busy()) return;
    this.operation.set(operation);
    this.error.set('');
    this.notice.set(null);
    try {
      await task();
    } catch (error) {
      this.error.set(
        error instanceof Error && !(error instanceof SyntaxError)
          ? error.message
          : 'No se pudo completar la operación con Drive.',
      );
    } finally {
      this.operation.set(null);
    }
  }

  protected async restoreBackup(): Promise<void> {
    const preview = this.preview();
    if (!preview || this.busy()) return;

    this.error.set('');
    try {
      await this.backupService.restoreBackup(preview, this.restoreAppearance());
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
}
