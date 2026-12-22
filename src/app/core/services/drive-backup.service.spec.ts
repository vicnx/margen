import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { DRIVE_COPY_LIMIT, DriveCopy } from '../models/drive.model';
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
  const listAll = vi.fn<() => Promise<DriveCopy[]>>();
  const remove = vi.fn();
  const restoreBackup = vi.fn();
  let service: DriveBackupService;

  beforeEach(() => {
    localStorage.clear();
    active.set(false);
    list.mockReset().mockResolvedValue({ files: [first] });
    listAll.mockReset().mockImplementation(async () => (await list()).files);
    save.mockReset().mockResolvedValue(other.id);
    remove.mockReset().mockResolvedValue(undefined);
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
            listAll,
            save,
            remove,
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

  function existingCopies(count = DRIVE_COPY_LIMIT): DriveCopy[] {
    return Array.from({ length: count }, (_, index) => ({
      id: 'existing-' + index,
      createdTime: new Date(Date.UTC(2026, 2, 20 - index)).toISOString(),
    }));
  }

  it('guarda y verifica antes de eliminar automáticamente las copias más antiguas', async () => {
    const copies = existingCopies(DRIVE_COPY_LIMIT + 2);
    list.mockResolvedValue({ files: copies });
    await service.connect();
    listAll.mockResolvedValueOnce(copies).mockResolvedValueOnce([other, ...copies]);
    await service.save();
    expect(save).toHaveBeenCalledBefore(remove);
    expect(remove.mock.calls.flat()).toEqual(copies.slice(DRIVE_COPY_LIMIT - 1).reverse());
    expect(service.error()).toBe('');
  });

  it('guarda sin eliminar cuando la cuenta todavía tiene espacio para una copia', async () => {
    list.mockResolvedValue({ files: existingCopies(DRIVE_COPY_LIMIT - 1) });
    await service.connect();
    await service.save();
    expect(save).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();
  });

  it('conserva todas las copias cuando falla la verificación de la nueva', async () => {
    list.mockResolvedValue({ files: existingCopies() });
    await service.connect();
    save.mockRejectedValueOnce(new Error('No se pudo verificar'));
    await service.save();
    expect(save).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();
  });

  it('omite la limpieza si otro dispositivo cambia el historial durante el guardado', async () => {
    const copies = existingCopies();
    list.mockResolvedValue({ files: copies });
    await service.connect();
    listAll.mockResolvedValueOnce(copies).mockResolvedValueOnce([other, first, ...copies]);
    await service.save();
    expect(remove).not.toHaveBeenCalled();
    expect(service.notice()?.message).toContain('guardada y verificada');
    expect(service.error()).toContain('Se han conservado las copias anteriores');
  });

  it('detiene la limpieza si Drive rechaza una eliminación y mantiene la nueva copia verificada', async () => {
    const copies = existingCopies(DRIVE_COPY_LIMIT + 2);
    list.mockResolvedValue({ files: copies });
    await service.connect();
    listAll.mockResolvedValueOnce(copies).mockResolvedValueOnce([other, ...copies]);
    remove.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('Drive unavailable'));

    await service.save();

    expect(remove.mock.calls.flat()).toEqual([copies.at(-1), copies.at(-2)]);
    expect(service.notice()?.message).toBe('Copia guardada y verificada');
    expect(service.error()).toContain('No se pudo completar la limpieza');
    expect(localStorage.getItem('margen.drive.lastCopy')).toBe(other.id);
  });
});
