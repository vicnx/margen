import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { DriveCopy } from '../models/drive.model';
import { BackupService } from './backup.service';
import { DriveAuthService } from './drive-auth.service';
import { DriveBackupService } from './drive-backup.service';
import { DriveService } from './drive.service';

describe('Copias manuales en Ajustes', () => {
  const first: DriveCopy = { id: 'one', createdTime: '2026-03-01T10:00:00Z' };
  const other: DriveCopy = { id: 'two', createdTime: '2026-03-02T10:00:00Z' };
  const active = signal(false);
  const save = vi.fn();
  const list = vi.fn();
  const restoreBackup = vi.fn();
  let service: DriveBackupService;

  beforeEach(() => {
    localStorage.clear();
    active.set(false);
    list.mockReset().mockResolvedValue({ files: [first] });
    save.mockReset().mockResolvedValue(other.id);
    restoreBackup.mockReset();
    TestBed.configureTestingModule({
      providers: [
        DriveBackupService,
        {
          provide: DriveAuthService,
          useValue: {
            connected: active,
            rememberAccount: vi.fn(),
            connect: async () => active.set(true),
            disconnect: () => active.set(false),
          },
        },
        {
          provide: DriveService,
          useValue: {
            list,
            save,
            read: async () => ({ version: 2 }),
            account: async () => 'demo@example.invalid',
          },
        },
        {
          provide: BackupService,
          useValue: { createBackup: async () => ({ version: 2 }), restoreBackup },
        },
      ],
    });
    service = TestBed.inject(DriveBackupService);
    TestBed.tick();
  });

  it('no consulta Drive al abrir Ajustes ni modifica datos al conectar o revisar', async () => {
    expect(list).not.toHaveBeenCalled();
    await service.connect();
    await service.read(first);
    expect(service.preview()?.id).toBe(first.id);
    expect(save).not.toHaveBeenCalled();
    expect(restoreBackup).not.toHaveBeenCalled();
    service.disconnect();
    expect(service.preview()).toBeNull();
    expect(service.account()).toBe('');
    expect(service.copies()).toEqual([]);
  });

  it('detiene la subida si cambia la última versión, hasta una nueva acción explícita', async () => {
    await service.connect();
    list.mockResolvedValue({ files: [other, first] });
    await service.save();
    expect(service.latest()).toEqual(other);
    expect(service.error()).toContain('ha cambiado');
    expect(save).not.toHaveBeenCalled();
    await service.save();
    expect(save).toHaveBeenCalledTimes(1);
    expect(service.different()).toBe(false);
    expect(localStorage.getItem('margen.drive.lastCopy')).toBe(other.id);
  });

  it('mantiene la vista previa si falla la restauración y respeta la apariencia elegida', async () => {
    await service.connect();
    await service.read(first);
    restoreBackup.mockRejectedValueOnce(new Error('failure'));
    await service.restore(false);
    expect(service.preview()).not.toBeNull();
    expect(localStorage.length).toBe(0);
    await service.restore(false);
    expect(restoreBackup).toHaveBeenLastCalledWith({ version: 2 }, false);
    expect(service.preview()).toBeNull();
    expect(service.different()).toBe(false);
  });

  it('no marca como comprobada una subida fallida', async () => {
    await service.connect();
    save.mockRejectedValueOnce(new Error('offline'));
    await service.save();
    expect(service.error()).toBe('offline');
    expect(service.notice()).toBeNull();
    expect(localStorage.length).toBe(0);
  });
});
