import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

import { MargenBackup } from '../models/backup.model';
import { ConfirmationNotice } from '../models/confirmation.model';
import { DRIVE_COPY_LIMIT, DriveCopy } from '../models/drive.model';
import { BackupService } from './backup.service';
import { DriveAuthService } from './drive-auth.service';
import { DriveService } from './drive.service';

type Operation = 'connect' | 'list' | 'save' | 'read' | 'restore';
const LAST_COPY = 'margen.drive.lastCopy';

@Injectable({ providedIn: 'root' })
export class DriveBackupService {
  private readonly document = inject(DOCUMENT);
  private readonly drive = inject(DriveService);
  private readonly backups = inject(BackupService);
  private readonly knownId = signal('');
  readonly auth = inject(DriveAuthService);
  readonly operation = signal<Operation | null>(null);
  readonly account = signal('');
  readonly copies = signal<DriveCopy[]>([]);
  readonly nextPage = signal<string | undefined>(undefined);
  readonly preview = signal<{ id: string; data: MargenBackup } | null>(null);
  readonly notice = signal<ConfirmationNotice | null>(null);
  readonly error = signal('');
  readonly latest = computed(() => this.copies()[0]);
  readonly different = computed(() => !!this.latest() && this.latest().id !== this.knownId());

  constructor() {
    effect(() => {
      if (!this.auth.connected()) this.clearSession();
    });
  }

  connect(changeAccount = false): Promise<void> {
    return this.run('connect', async () => {
      await this.auth.connect(changeAccount);
      this.clearSession();
      if (changeAccount) this.auth.rememberAccount('');
      try {
        this.knownId.set(this.document.defaultView?.localStorage.getItem(LAST_COPY) ?? '');
      } catch {
        // Si el navegador bloquea el almacenamiento, se avisa ante cualquier versión desconocida.
      }
      await this.load();
    });
  }

  disconnect(): void {
    if (this.operation()) return;
    this.auth.disconnect();
    this.clearSession();
    this.error.set('');
  }

  private clearSession(): void {
    this.account.set('');
    this.copies.set([]);
    this.nextPage.set(undefined);
    this.preview.set(null);
    this.notice.set(null);
    this.knownId.set('');
  }

  refresh(token?: string): Promise<void> {
    return this.run('list', () => this.load(token));
  }

  private async load(token?: string): Promise<void> {
    const account = this.account() || (await this.drive.account());
    if (!this.auth.connected()) return;
    if (!this.account()) this.auth.rememberAccount(account);
    let page = await this.drive.list(token);
    while (!page.files.length && page.nextPageToken)
      page = await this.drive.list(page.nextPageToken);
    if (!this.auth.connected()) return;
    this.account.set(account);
    const files = token ? [...this.copies(), ...page.files] : page.files;
    this.copies.set([...new Map(files.map((file) => [file.id, file])).values()]);
    this.nextPage.set(page.nextPageToken);
  }

  save(): Promise<void> {
    const displayedId = this.latest()?.id;
    return this.run('save', async () => {
      const before = await this.drive.listAll();
      if (before[0]?.id !== displayedId) {
        await this.load();
        this.error.set('La lista de Drive ha cambiado. Revisa la última copia antes de guardar.');
        return;
      }
      const expired = before.slice(DRIVE_COPY_LIMIT - 1).reverse();

      const id = await this.drive.save(await this.backups.createBackup());
      this.remember(id);
      this.notice.set({ message: 'Copia guardada y verificada' });
      if (expired.length) await this.removeExpiredCopies(before, expired, id);
      await this.load();
    });
  }

  private async removeExpiredCopies(
    before: DriveCopy[],
    expired: DriveCopy[],
    savedId: string,
  ): Promise<void> {
    try {
      const after = await this.drive.listAll();
      const originalCopies = after.filter((copy) => copy.id !== savedId);
      if (after.length === originalCopies.length || !sameCopies(originalCopies, before)) {
        this.error.set(
          'La lista de Drive cambió al guardar. Se han conservado las copias anteriores.',
        );
        return;
      }
      for (const copy of expired) await this.drive.remove(copy);
    } catch {
      this.error.set('La nueva copia está guardada. No se pudo completar la limpieza de Drive.');
    }
  }

  read(copy: DriveCopy): Promise<void> {
    return this.run('read', async () => {
      const data = await this.drive.read(copy);
      if (this.auth.connected()) this.preview.set({ id: copy.id, data });
    });
  }

  async restore(appearance: boolean): Promise<void> {
    const selected = this.preview();
    if (!selected || !this.auth.connected()) return;
    await this.run('restore', async () => {
      await this.backups.restoreBackup(selected.data, appearance);
      this.remember(selected.id);
      this.preview.set(null);
      this.notice.set({ message: 'Copia restaurada' });
    });
  }

  private remember(id: string): void {
    this.knownId.set(id);
    try {
      this.document.defaultView?.localStorage.setItem(LAST_COPY, id);
    } catch {
      // La copia sigue siendo válida aunque solo podamos reconocerla en esta sesión.
    }
  }

  private async run(operation: Operation, task: () => Promise<void>): Promise<void> {
    if (this.operation()) return;
    this.operation.set(operation);
    this.error.set('');
    this.notice.set(null);
    try {
      await task();
    } catch (error) {
      if (operation === 'restore')
        this.error.set('No se pudo restaurar la copia. Se conservan tus datos actuales.');
      else if (this.notice() && !this.error())
        this.error.set('La copia está guardada. Actualiza la lista para verla.');
      else if (!this.notice())
        this.error.set(
          error instanceof Error && !(error instanceof SyntaxError)
            ? error.message
            : 'No se pudo completar la operación con Drive.',
        );
    } finally {
      this.operation.set(null);
    }
  }
}

function sameCopies(first: DriveCopy[], second: DriveCopy[]): boolean {
  const dates = new Map(second.map(({ id, createdTime }) => [id, createdTime]));
  return (
    first.length === second.length &&
    first.every(({ id, createdTime }) => dates.get(id) === createdTime)
  );
}
