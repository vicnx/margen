import { TestBed } from '@angular/core/testing';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  LEGACY_BACKUP_VERSION,
  MargenBackup,
} from '../../core/models/backup.model';
import { BackupPreview } from './backup-preview';

describe('BackupPreview', () => {
  const legacy = {
    format: BACKUP_FORMAT,
    version: LEGACY_BACKUP_VERSION,
    exportedAt: '2026-12-01T10:00:00Z',
    categories: [],
    entries: [],
    preferences: { theme: 'light', accent: 'sky' },
  } as const;

  function render(backup: MargenBackup) {
    const fixture = TestBed.createComponent(BackupPreview);
    fixture.componentRef.setInput('backup', backup);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('restoring', false);
    const restore = vi.fn();
    const cancel = vi.fn();
    fixture.componentInstance.restore.subscribe(restore);
    fixture.componentInstance.cancel.subscribe(cancel);
    fixture.detectChanges();
    const view: HTMLElement = fixture.nativeElement;
    const [cancelButton, restoreButton] = view.querySelectorAll('button');
    return { view, restore, cancel, cancelButton, restoreButton };
  }

  it('explains that legacy backups keep current debts and allows cancelling', () => {
    const { view, cancel, restore, cancelButton } = render(legacy);
    expect(view.textContent?.replace(/\s+/g, ' ')).toContain('conserva tus deudas actuales');
    expect(view.textContent).not.toContain('mascota');
    cancelButton!.click();
    expect(cancel).toHaveBeenCalledOnce();
    expect(restore).not.toHaveBeenCalled();
  });

  it('warns about replacing debts even for an empty list and respects opting out of appearance', () => {
    const { view, restore, restoreButton } = render({
      ...legacy,
      version: BACKUP_VERSION,
      receivables: [],
    });
    expect(view.textContent).toContain('las deudas se reemplazarán');
    const appearance = view.querySelector('input')!;
    expect(appearance.checked).toBe(true);
    appearance.click();
    expect(restore).not.toHaveBeenCalled();
    restoreButton!.click();
    expect(restore).toHaveBeenCalledExactlyOnceWith(false);
  });
});
