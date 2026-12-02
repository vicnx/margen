import { TestBed } from '@angular/core/testing';

import { DEFAULT_ACCENT, DEFAULT_THEME } from '../models/theme.model';
import { MargenDatabase } from './margen-database';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const preferences = { bulkGet: vi.fn(), bulkPut: vi.fn() };
  const runTransaction = (
    _mode: string,
    _table: typeof preferences,
    work: () => Promise<unknown>,
  ) => work();
  const transaction = vi.fn(runTransaction);

  beforeEach(() => {
    preferences.bulkGet.mockReset().mockResolvedValue([undefined, undefined]);
    preferences.bulkPut.mockReset().mockResolvedValue('accent');
    transaction.mockReset().mockImplementation(runTransaction);
    localStorage.clear();
    document.documentElement.dataset['theme'] = '';
    document.documentElement.dataset['accent'] = '';
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MargenDatabase,
          useValue: { preferences, transaction },
        },
      ],
    });
  });

  it('uses Graphite and Emerald by default', () => {
    const service = TestBed.inject(ThemeService);
    TestBed.flushEffects();

    expect(service.theme()).toBe(DEFAULT_THEME);
    expect(service.accent()).toBe(DEFAULT_ACCENT);
    expect(document.documentElement.dataset['theme']).toBe('graphite');
    expect(document.documentElement.dataset['accent']).toBe('emerald');
  });

  it('persists theme and accent changes independently', () => {
    const service = TestBed.inject(ThemeService);
    service.setTheme('midnight');
    service.setAccent('amber');
    TestBed.flushEffects();

    expect(document.documentElement.dataset['theme']).toBe('midnight');
    expect(document.documentElement.dataset['accent']).toBe('amber');

    expect(preferences.bulkPut).toHaveBeenCalledWith([{ id: 'theme', value: 'midnight' }]);
    expect(preferences.bulkPut).toHaveBeenCalledWith([{ id: 'accent', value: 'amber' }]);
  });

  it('reports the preference that failed to save and clears it after a successful retry', async () => {
    const service = TestBed.inject(ThemeService);
    preferences.bulkPut.mockRejectedValueOnce(new Error('Storage unavailable'));

    service.setTheme('forest');
    await vi.waitFor(() => expect(service.unsavedPreferences()).toEqual(['theme']));
    expect(service.theme()).toBe('forest');

    service.setAccent('sky');
    await Promise.resolve();
    expect(service.unsavedPreferences()).toEqual(['theme']);

    service.setTheme(service.theme());
    await vi.waitFor(() => expect(service.unsavedPreferences()).toEqual([]));
  });

  it('ignores a failed save that belongs to an older selection', async () => {
    let rejectOlder!: (error: Error) => void;
    const olderSave = new Promise<string>((_, reject) => {
      rejectOlder = reject;
    });
    preferences.bulkPut.mockReturnValueOnce(olderSave);

    const service = TestBed.inject(ThemeService);
    service.setTheme('forest');
    service.setTheme('light');
    await Promise.resolve();
    rejectOlder(new Error('Older save failed'));
    await olderSave.catch(() => {});

    expect(service.theme()).toBe('light');
    expect(service.unsavedPreferences()).toEqual([]);
  });

  it('migrates both legacy preferences and removes the old key', async () => {
    localStorage.setItem(
      'margen.preferences.v1',
      JSON.stringify({ theme: 'forest', accent: 'sky' }),
    );

    await TestBed.inject(ThemeService).restorePreferences();

    expect(preferences.bulkPut).toHaveBeenCalledExactlyOnceWith([
      { id: 'theme', value: 'forest' },
      { id: 'accent', value: 'sky' },
    ]);
    expect(localStorage.getItem('margen.preferences.v1')).toBeNull();
  });

  it('restores the IndexedDB theme and migrates a legacy accent', async () => {
    preferences.bulkGet.mockResolvedValue([{ id: 'theme', value: 'light' }, undefined]);
    localStorage.setItem('margen.preferences.v1', JSON.stringify({ accent: 'amber' }));
    const service = TestBed.inject(ThemeService);

    await service.restorePreferences();

    expect(service.theme()).toBe('light');
    expect(service.accent()).toBe('amber');
    expect(preferences.bulkPut).toHaveBeenCalledExactlyOnceWith([{ id: 'accent', value: 'amber' }]);
  });

  it('applies both IndexedDB values only after the transaction completes', async () => {
    const legacy = JSON.stringify({ theme: 'forest', accent: 'amber' });
    localStorage.setItem('margen.preferences.v1', legacy);
    preferences.bulkGet.mockResolvedValue([
      { id: 'theme', value: 'light' },
      { id: 'accent', value: 'violet' },
    ]);
    const service = TestBed.inject(ThemeService);
    const beforeCommit = vi.fn();
    transaction.mockImplementationOnce(async (_mode, _table, work) => {
      const restored = await work();
      beforeCommit(
        service.theme(),
        service.accent(),
        localStorage.getItem('margen.preferences.v1'),
      );
      return restored;
    });

    await service.restorePreferences();
    TestBed.flushEffects();

    expect(beforeCommit).toHaveBeenCalledExactlyOnceWith('forest', 'amber', legacy);
    expect(service.theme()).toBe('light');
    expect(service.accent()).toBe('violet');
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(document.documentElement.dataset['accent']).toBe('violet');
    expect(preferences.bulkPut).not.toHaveBeenCalled();
    expect(localStorage.getItem('margen.preferences.v1')).toBeNull();
  });

  it('keeps both initial values and the legacy copy if the transaction aborts', async () => {
    const legacy = JSON.stringify({ theme: 'forest', accent: 'sky' });
    localStorage.setItem('margen.preferences.v1', legacy);
    preferences.bulkGet.mockResolvedValue([
      { id: 'theme', value: 'light' },
      { id: 'accent', value: 'invalid' },
    ]);
    transaction.mockImplementationOnce(async (_mode, _table, work) => {
      await work();
      throw new Error('Transaction aborted');
    });
    const service = TestBed.inject(ThemeService);

    await service.restorePreferences();
    TestBed.flushEffects();

    expect(preferences.bulkPut).toHaveBeenCalledExactlyOnceWith([{ id: 'accent', value: 'sky' }]);
    expect(service.theme()).toBe('forest');
    expect(service.accent()).toBe('sky');
    expect(document.documentElement.dataset['theme']).toBe('forest');
    expect(document.documentElement.dataset['accent']).toBe('sky');
    expect(localStorage.getItem('margen.preferences.v1')).toBe(legacy);
  });

  it('ignores invalid persisted values safely', () => {
    localStorage.setItem(
      'margen.preferences.v1',
      JSON.stringify({ theme: 'invalid-theme', accent: 42 }),
    );

    const service = TestBed.inject(ThemeService);
    expect(service.theme()).toBe(DEFAULT_THEME);
    expect(service.accent()).toBe(DEFAULT_ACCENT);
  });
});
