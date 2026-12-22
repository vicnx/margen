import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BACKUP_FORMAT, BACKUP_VERSION, MargenBackup } from '../../core/models/backup.model';
import { DriveCopy } from '../../core/models/drive.model';
import { DriveBackupService } from '../../core/services/drive-backup.service';
import { SettingsBackup } from './settings-backup';

describe('SettingsBackup', () => {
  const date = '2026-03-01T10:00:00Z';
  const sample: MargenBackup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: date,
    categories: [],
    entries: [],
    receivables: [],
    preferences: { theme: 'light', accent: 'sky' },
  };

  function render() {
    const copies = signal<DriveCopy[]>([
      { id: 'latest', createdTime: '2026-03-02T10:00:00Z' },
      { id: 'older', createdTime: date },
    ]);
    const nextPage = signal<string | undefined>('next-page');
    const preview = signal<{ id: string; data: MargenBackup } | null>(null);
    const refresh = vi.fn();
    const restore = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DriveBackupService,
          useValue: {
            auth: { connected: signal(true) },
            account: signal('demo@example.invalid'),
            operation: signal(null),
            error: signal(''),
            notice: signal(null),
            different: signal(false),
            latest: computed(() => copies()[0]),
            read: (copy: DriveCopy) => preview.set({ id: copy.id, data: sample }),
            restore,
            refresh,
            copies,
            nextPage,
            preview,
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(SettingsBackup);
    fixture.detectChanges();
    const view: HTMLElement = fixture.nativeElement;
    const button = (label: string) =>
      Array.from(view.querySelectorAll('button')).find((b) => b.textContent.trim() === label)!;
    return { fixture, view, button, copies, nextPage, refresh, restore };
  }

  it('distinguishes the visible count from the complete history', () => {
    const { fixture, view, button, copies, nextPage, refresh } = render();
    expect(view.textContent).toContain('2 copias visibles');
    expect(view.textContent).not.toContain('2 copias guardadas');
    button('Ver más copias').click();
    expect(refresh).toHaveBeenCalledWith('next-page');

    copies.update((list) => [...list, { id: 'oldest', createdTime: date }]);
    nextPage.set(undefined);
    fixture.detectChanges();
    expect(view.textContent).toContain('3 copias guardadas');
    expect(view.textContent).not.toContain('Ver más copias');
  });

  it('returns to the same entry in the open history when cancelling a review', () => {
    const { fixture, view, button, restore } = render();
    const history = view.querySelector<HTMLElement>('app-backup-history')!;
    const details = history.querySelector('details')!;
    details.open = true;
    const review = button('Revisar');
    review.click();
    fixture.detectChanges();
    expect(history.hidden).toBe(true);

    button('Cancelar').click();
    fixture.detectChanges();
    expect(history.hidden).toBe(false);
    expect(details.open).toBe(true);
    expect(document.activeElement).toBe(review);
    expect(restore).not.toHaveBeenCalled();
  });
});
