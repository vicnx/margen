import { TestBed } from '@angular/core/testing';
import Dexie from 'dexie';
import { IDBKeyRange, indexedDB } from 'fake-indexeddb';

import { Entry, QuantityEntry } from '../models/entry.model';
import { parseBackup } from '../utils/backup';
import { BackupService } from './backup.service';
import { CategoryDataService } from './category-data.service';
import { EntryDataService } from './entry-data.service';
import { MargenDatabase } from './margen-database';
import { ThemeService } from './theme.service';

const storedEntry: QuantityEntry = {
  id: 'legacy',
  categoryId: 'cigarettes',
  categoryNameSnapshot: 'Cigarros',
  type: 'quantity',
  unit: 'cigarros',
  amount: 1,
  limitSnapshot: 5,
  period: 'daily',
  periodKey: '2026-03-01',
  occurredAt: '2026-03-01T10:00:00.000Z',
  timeZone: 'UTC',
  note: '',
};

describe('MARGEN persistence', () => {
  const dependencies = { ...Dexie.dependencies };
  let database: MargenDatabase;
  let categories: CategoryDataService;
  let entries: EntryDataService;

  beforeEach(() => {
    Object.assign(Dexie.dependencies, { indexedDB, IDBKeyRange });
    database = new MargenDatabase();
    TestBed.configureTestingModule({
      providers: [{ provide: MargenDatabase, useValue: database }],
    });
    categories = TestBed.inject(CategoryDataService);
    entries = TestBed.inject(EntryDataService);
  });

  afterEach(async () => {
    await database.delete();
    Object.assign(Dexie.dependencies, dependencies);
  });

  it('upgrades a version 2 database and keeps all records with the same timestamp across pages', async () => {
    const legacy = new Dexie('margen', { indexedDB, IDBKeyRange });
    legacy.version(1).stores({
      categories: '&id, name, archived',
      entries: '&id, categoryId, occurredAt, periodKey, [categoryId+periodKey]',
    });
    legacy.version(2).stores({ preferences: '&id' });
    try {
      await legacy.table<Entry>('entries').bulkAdd([
        { ...storedEntry, id: 'a' },
        { ...storedEntry, id: 'b' },
        { ...storedEntry, id: 'c' },
        { ...storedEntry, id: 'd', occurredAt: '2026-02-28T10:00:00.000Z' },
      ]);
      await legacy.table('preferences').put({ id: 'theme', value: 'light' });
    } finally {
      legacy.close();
    }

    const first = await entries.listPage(2);
    expect(first.entries.map(({ id }) => id)).toEqual(['c', 'b']);
    expect(first.nextCursor).toEqual({ id: 'b', occurredAt: storedEntry.occurredAt });
    const second = await entries.listPage(2, first.nextCursor);
    expect(second.entries.map(({ id }) => id)).toEqual(['a', 'd']);
    expect(second.nextCursor).toBeNull();
    expect(await database.preferences.get('theme')).toEqual({ id: 'theme', value: 'light' });
  });

  it('uses the current category period and stored time zones at both UTC boundaries', async () => {
    await database.entries.bulkAdd([
      {
        ...storedEntry,
        id: 'east',
        occurredAt: '2026-02-28T10:00:00.000Z',
        timeZone: 'Pacific/Kiritimati',
      },
      {
        ...storedEntry,
        id: 'west',
        occurredAt: '2026-03-02T09:59:59.999Z',
        timeZone: 'America/Adak',
      },
      {
        ...storedEntry,
        id: 'yesterday',
        occurredAt: '2026-02-28T09:59:59.999Z',
        timeZone: 'Pacific/Kiritimati',
      },
      {
        ...storedEntry,
        id: 'tomorrow',
        occurredAt: '2026-03-01T10:00:00.000Z',
        timeZone: 'Pacific/Kiritimati',
      },
      { ...storedEntry, id: 'old', occurredAt: '2026-01-01T10:00:00.000Z' },
      { ...storedEntry, id: 'another-category', categoryId: 'other' },
    ]);

    const today = '2026-03-01';
    const id = storedEntry.categoryId;
    expect(
      (await entries.listForCurrentPeriods([{ id, period: 'daily' }], today)).map((row) => row.id),
    ).toEqual(['east', 'west']);
    expect(
      (await entries.listForCurrentPeriods([{ id, period: 'weekly' }], today)).map((row) => row.id),
    ).toEqual(['yesterday', 'east', 'west']);
    expect(
      (await entries.listForCurrentPeriods([{ id, period: 'monthly' }], today)).map(
        (row) => row.id,
      ),
    ).toEqual(['east', 'tomorrow', 'west']);
  });

  it('creates and corrects an entry and keeps it accessible once its category is archived', async () => {
    const category = await categories.create({
      type: 'monetary',
      name: ' Comidas ',
      currency: 'EUR',
      period: 'monthly',
      limitMinorUnits: 20000,
    });
    expect(category.name).toBe('Comidas');
    const saved = await entries.create(category.id, {
      date: '2026-04-02',
      amount: 12.35,
      note: ' Menú ',
    });
    expect(saved).toMatchObject({ amountMinorUnits: 1235, periodKey: '2026-04', note: 'Menú' });
    const corrected = await entries.correct(saved.id, {
      date: '2026-05-02',
      amount: 10,
      note: 'Corregido',
    });
    expect(corrected).toMatchObject({
      id: saved.id,
      createdAt: saved.createdAt,
      amountMinorUnits: 1000,
      periodKey: '2026-05',
      note: 'Corregido',
    });

    await categories.archive(category.id);
    expect(await categories.listActive()).toEqual([]);
    expect((await entries.listPage(30)).entries).toEqual([corrected]);
    await expect(
      entries.create(category.id, { date: '2026-05-03', amount: 3, note: '' }),
    ).rejects.toThrow('activa');
    expect(await database.entries.count()).toBe(1);
  });

  it('rejects invalid writes and rolls back a correction if its transaction fails after writing', async () => {
    const category = await categories.create({
      type: 'quantity',
      name: 'Cigarros',
      unit: 'cigarros',
      period: 'daily',
      limit: 5,
    });
    await expect(
      entries.create(category.id, { date: '2026-02-30', amount: 1, note: '' }),
    ).rejects.toMatchObject({ field: 'date' });
    expect(await database.entries.count()).toBe(0);
    const saved = await entries.create(category.id, { date: '2026-02-28', amount: 1, note: '' });

    const put = database.entries.put.bind(database.entries);
    const storageError = new Error('Storage write failed');
    vi.spyOn(database.entries, 'put').mockImplementationOnce((record) =>
      put(record).then(() => {
        throw storageError;
      }),
    );
    await expect(
      entries.correct(saved.id, { date: '2026-02-28', amount: 2, note: '' }),
    ).rejects.toThrow(storageError);
    expect(await database.entries.get(saved.id)).toEqual(saved);
  });

  it('restores a JSON round trip and lets the user keep their local appearance', async () => {
    const backups = TestBed.inject(BackupService);
    const theme = TestBed.inject(ThemeService);
    const archived = await categories.create({
      type: 'quantity',
      name: 'Archivada',
      unit: 'vasos',
      period: 'weekly',
      limit: 6,
    });
    const saved = await entries.create(archived.id, {
      date: '2026-03-01',
      amount: 1.5,
      note: 'Prueba',
    });
    await categories.archive(archived.id);
    await database.preferences.bulkPut([
      { id: 'theme', value: 'light' },
      { id: 'accent', value: 'amber' },
    ]);
    const backup = parseBackup(JSON.stringify(await backups.createBackup()));

    await categories.create({
      type: 'quantity',
      name: 'Posterior',
      unit: 'vasos',
      period: 'daily',
      limit: 3,
    });
    theme.applyRestoredAppearance({ theme: 'forest', accent: 'sky' });
    await database.preferences.bulkPut([
      { id: 'theme', value: 'forest' },
      { id: 'accent', value: 'sky' },
    ]);
    await backups.restoreBackup(backup, false);

    expect(await database.categories.toArray()).toEqual(backup.categories);
    expect(await database.entries.toArray()).toEqual([saved]);
    expect(await database.preferences.get('theme')).toEqual({ id: 'theme', value: 'forest' });
    expect(theme.theme()).toBe('forest');

    await backups.restoreBackup(backup, true);
    expect(await database.preferences.get('accent')).toEqual({ id: 'accent', value: 'amber' });
    expect(theme.theme()).toBe('light');
    expect(theme.accent()).toBe('amber');
  });

  it('keeps the previous data if a restore transaction fails after clearing the tables', async () => {
    const backups = TestBed.inject(BackupService);
    const category = await categories.create({
      type: 'quantity',
      name: 'Original',
      unit: 'tazas',
      period: 'daily',
      limit: 3,
    });
    const original = await entries.create(category.id, { date: '2026-03-01', amount: 1, note: '' });
    await database.preferences.put({ id: 'theme', value: 'forest' });
    const backup = await backups.createBackup();
    const replacement = { ...original, amount: 2 };

    await expect(
      backups.restoreBackup(
        {
          ...backup,
          entries: [replacement, replacement],
          preferences: { theme: 'light', accent: 'rose' },
        },
        true,
      ),
    ).rejects.toThrow();

    expect(backups.restoring()).toBe(false);
    expect(await database.categories.toArray()).toEqual([category]);
    expect(await database.entries.toArray()).toEqual([original]);
    expect(await database.preferences.get('theme')).toEqual({ id: 'theme', value: 'forest' });
  });
});
