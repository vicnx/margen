import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import Dexie from 'dexie';
import { IDBKeyRange, indexedDB } from 'fake-indexeddb';

import { Entry, QuantityEntry } from '../models/entry.model';
import { parseBackup } from '../utils/backup';
import { BackupService } from './backup.service';
import { CategoryDataService } from './category-data.service';
import { DriveAuthService } from './drive-auth.service';
import { DriveBackupService } from './drive-backup.service';
import { EntryDataService } from './entry-data.service';
import { MargenDatabase } from './margen-database';
import { MascotService } from './mascot.service';
import { ReceivableService } from './receivable.service';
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

const receivableDraft = {
  person: 'Persona de prueba',
  amount: '12,29',
  concept: 'Comida de prueba',
  date: '2026-03-01',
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
      providers: [
        { provide: MargenDatabase, useValue: database },
        {
          provide: DriveAuthService,
          useValue: { connected: signal(true), authorization: () => 'Bearer test-only' },
        },
      ],
    });
    categories = TestBed.inject(CategoryDataService);
    entries = TestBed.inject(EntryDataService);
  });

  it('accepts localized input and rejects ambiguous or fractional cents', async () => {
    const category = await categories.create({
      name: 'Café',
      icon: '☕',
      type: 'monetary',
      currency: 'EUR',
      period: 'monthly',
      limitMinorUnits: 0,
    });
    const draft = { date: '2026-03-01', amount: '0,29', note: '' };
    const saved = await entries.create(category.id, draft);
    expect(saved).toMatchObject({ amountMinorUnits: 29 });
    await expect(entries.correct(saved.id, { ...draft, amount: '12.50' })).resolves.toMatchObject({
      amountMinorUnits: 1250,
    });
    for (const amount of ['0', '1,234', '1.2,3', '1e2', '']) {
      await expect(entries.create(category.id, { ...draft, amount })).rejects.toMatchObject({
        field: 'amount',
      });
    }
    expect(await database.entries.count()).toBe(1);
  });

  it('keeps fractional quantities without applying money precision', async () => {
    const category = await categories.create({
      name: 'Agua',
      icon: '💧',
      type: 'quantity',
      unit: 'l',
      period: 'daily',
      limit: 0,
    });
    const draft = { date: '2026-03-01', amount: '0,125', note: '' };
    await expect(entries.create(category.id, draft)).resolves.toMatchObject({ amount: 0.125 });
    await expect(entries.create(category.id, { ...draft, amount: '1,2.3' })).rejects.toMatchObject({
      field: 'amount',
    });
  });

  afterEach(async () => {
    await database.delete();
    Object.assign(Dexie.dependencies, dependencies);
  });

  it('upgrades a version 2 database and keeps all records with the same timestamp within the selected month', async () => {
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

    const march = await entries.listForMonth('2026-03-01');
    expect(march.map(({ id }) => id)).toEqual(['c', 'b', 'a']);
    const february = await entries.listForMonth('2026-02-01');
    expect(february.map(({ id }) => id)).toEqual(['d']);
    expect(await database.preferences.get('theme')).toEqual({ id: 'theme', value: 'light' });
    expect(database.verno).toBe(4);
    expect(await database.receivables.count()).toBe(0);
  });

  it('uses the saved local date on both UTC boundaries of the month', async () => {
    const east = { ...storedEntry, timeZone: 'Asia/Tokyo' };
    const west = { ...storedEntry, timeZone: 'America/New_York' };
    await database.entries.bulkAdd([
      { ...east, id: 'march-start', occurredAt: '2026-02-28T19:00:00.000Z' },
      { ...west, id: 'february', occurredAt: '2026-03-01T01:00:00.000Z' },
      { ...east, id: 'april', occurredAt: '2026-03-31T23:00:00.000Z' },
      { ...west, id: 'march-end', occurredAt: '2026-04-01T02:00:00.000Z' },
    ]);
    const result = await entries.listForMonth('2026-03-01');
    expect(result.map((entry) => entry.id)).toEqual(['march-end', 'march-start']);
    const closedMonths = await entries.listForMonths('2026-02-01', '2026-04-01');
    expect(closedMonths.map((entry) => entry.id)).toEqual(['march-end', 'february', 'march-start']);
  });

  it('removes only the selected entry and refuses to delete a newer version', async () => {
    const money: Entry = {
      ...storedEntry,
      id: 'coffee',
      type: 'monetary',
      currency: 'EUR',
      amountMinorUnits: 120,
      limitMinorUnitsSnapshot: 10000,
    };
    const quantity = { ...storedEntry, amount: 3 };
    await database.entries.bulkAdd([money, quantity]);
    const updated = { ...money, amountMinorUnits: 250 };
    await database.entries.put(updated);
    expect(await entries.remove(money)).toEqual({ status: 'changed', entry: updated });
    expect(await entries.remove(quantity)).toEqual({ status: 'removed' });
    expect(await database.entries.toArray()).toEqual([updated]);
    expect(await entries.remove(updated)).toEqual({ status: 'removed' });
    expect(await database.entries.count()).toBe(0);
  });

  it('creates, edits, collects, reopens and deletes a receivable without touching expenses', async () => {
    const receivables = TestBed.inject(ReceivableService);
    await receivables.save(receivableDraft);
    const [original] = await receivables.list();
    expect(original).toMatchObject({ amountMinorUnits: 1229, paidOn: null, date: '2026-03-01' });

    await receivables.setPaid(original.id, true);
    await receivables.save(
      { ...receivableDraft, person: '  Persona editada  ', amount: '0.29' },
      original.id,
    );
    database.close();
    await database.open();
    const [paid] = await receivables.list();
    expect(paid).toMatchObject({
      id: original.id,
      person: 'Persona editada',
      amountMinorUnits: 29,
      createdAt: original.createdAt,
      paidOn: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    });

    await receivables.setPaid(original.id, false);
    expect((await receivables.list())[0].paidOn).toBeNull();
    await receivables.remove(original.id);
    expect(await receivables.list()).toEqual([]);
    expect(await database.categories.count()).toBe(0);
    expect(await database.entries.count()).toBe(0);
  });

  it('rejects invalid receivables and preserves the previous row if an update fails', async () => {
    const receivables = TestBed.inject(ReceivableService);
    await expect(receivables.save({ ...receivableDraft, person: '  ' })).rejects.toThrow('nombre');
    await expect(receivables.save({ ...receivableDraft, amount: '0' })).rejects.toThrow('mayor');
    await expect(receivables.save({ ...receivableDraft, amount: '1.234' })).rejects.toThrow(
      'decimales',
    );
    await expect(receivables.save({ ...receivableDraft, date: '2026-02-30' })).rejects.toThrow(
      'fecha',
    );
    expect(await receivables.list()).toEqual([]);
    await receivables.save(receivableDraft);
    const [original] = await receivables.list();
    const failUpdate = vi
      .spyOn(database.receivables, 'update')
      .mockRejectedValueOnce(new Error('fallo'));
    await expect(receivables.setPaid(original.id, true)).rejects.toThrow('fallo');
    failUpdate.mockRestore();
    expect(await receivables.list()).toEqual([original]);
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

  it('keeps daily and monthly results separate when loading the dashboard', async () => {
    const today = '2026-03-02';
    await database.entries.bulkAdd([
      storedEntry,
      { ...storedEntry, id: 'monthly', categoryId: 'other' },
      { ...storedEntry, id: 'today', occurredAt: today + 'T10:00:00.000Z', periodKey: today },
    ]);

    expect(await entries.listForCurrentPeriods([], today)).toEqual([]);
    const current = await entries.listForCurrentPeriods(
      [
        { id: storedEntry.categoryId, period: 'daily' },
        { id: 'other', period: 'monthly' },
      ],
      today,
    );
    expect(current.map((entry) => entry.id)).toEqual(['today', 'monthly']);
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
    expect(await entries.listForMonth('2026-05-01')).toEqual([corrected]);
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

  it('saves the mascot and its accent together and keeps both when a new selection fails', async () => {
    const mascot = TestBed.inject(MascotService);
    const theme = TestBed.inject(ThemeService);
    await mascot.select('nimbo');

    const previousSelection = [
      { id: 'mascot', value: 'nimbo' },
      { id: 'accent', value: 'sky' },
    ];
    expect(await database.preferences.bulkGet(['mascot', 'accent'])).toEqual(previousSelection);
    expect(mascot.mascot()).toBe('nimbo');
    expect(theme.accent()).toBe('sky');

    const bulkPut = database.preferences.bulkPut.bind(database.preferences);
    vi.spyOn(database.preferences, 'bulkPut').mockImplementationOnce((preferences) =>
      bulkPut(preferences, { allKeys: true }).then(() => {
        throw new Error('Storage write failed');
      }),
    );
    await mascot.select('tiza');

    expect(mascot.saveFailed()).toBe(true);
    expect(await database.preferences.bulkGet(['mascot', 'accent'])).toEqual(previousSelection);
    expect(mascot.mascot()).toBe('nimbo');
    expect(theme.accent()).toBe('sky');

    await mascot.select('tiza');
    expect(mascot.saveFailed()).toBe(false);
    expect(await database.preferences.get('accent')).toEqual({ id: 'accent', value: 'violet' });
    expect(mascot.mascot()).toBe('tiza');
    expect(theme.accent()).toBe('violet');
  });

  it('restores a JSON round trip and lets the user keep their local appearance', async () => {
    const backups = TestBed.inject(BackupService);
    const mascot = TestBed.inject(MascotService);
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
      { id: 'mascot', value: 'tiza' },
    ]);
    const backup = parseBackup(JSON.stringify(await backups.createBackup()));
    expect(backup.preferences.mascot).toBe('tiza');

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
      { id: 'mascot', value: 'nimbo' },
    ]);
    await mascot.restoreSelection();
    await backups.restoreBackup(backup, false);

    expect(await database.categories.toArray()).toEqual(backup.categories);
    expect(await database.entries.toArray()).toEqual([saved]);
    expect(await database.preferences.get('theme')).toEqual({ id: 'theme', value: 'forest' });
    expect(theme.theme()).toBe('forest');
    expect(mascot.mascot()).toBe('nimbo');

    await backups.restoreBackup(backup, true);
    expect(await database.preferences.get('accent')).toEqual({ id: 'accent', value: 'amber' });
    expect(theme.theme()).toBe('light');
    expect(theme.accent()).toBe('amber');
    expect(mascot.mascot()).toBe('tiza');
    expect(await database.preferences.get('mascot')).toEqual({ id: 'mascot', value: 'tiza' });
  });

  it('restores an older copy without changing the local mascot', async () => {
    const backups = TestBed.inject(BackupService);
    const mascot = TestBed.inject(MascotService);
    await mascot.select('nimbo');
    const current = await backups.createBackup();
    const legacy = { ...current, version: 1, preferences: { theme: 'light', accent: 'amber' } };

    await backups.restoreBackup(parseBackup(JSON.stringify(legacy)), true);

    expect(mascot.mascot()).toBe('nimbo');
    expect(await database.preferences.get('mascot')).toEqual({ id: 'mascot', value: 'nimbo' });
    expect(await database.preferences.get('accent')).toEqual({ id: 'accent', value: 'amber' });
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

  it('rolls back data and appearance if the mascot write fails', async () => {
    const backups = TestBed.inject(BackupService);
    const mascot = TestBed.inject(MascotService);
    const theme = TestBed.inject(ThemeService);
    await mascot.select('nimbo');
    const backup = await backups.createBackup();
    const category = await categories.create({
      type: 'quantity',
      name: 'Conservar',
      unit: 'tazas',
      period: 'daily',
      limit: 0,
    });
    const put = database.preferences.put.bind(database.preferences);
    vi.spyOn(database.preferences, 'put').mockImplementationOnce((preference) =>
      put(preference).then(() => {
        throw new Error('Storage write failed');
      }),
    );

    await expect(
      backups.restoreBackup(
        { ...backup, preferences: { theme: 'light', accent: 'amber', mascot: 'tiza' } },
        true,
      ),
    ).rejects.toThrow('Storage write failed');

    expect(await database.categories.get(category.id)).toEqual(category);
    expect(await database.preferences.get('mascot')).toEqual({ id: 'mascot', value: 'nimbo' });
    expect(mascot.mascot()).toBe('nimbo');
    expect(theme.accent()).toBe('sky');
  });

  it('restores current debts, preserves debts on legacy import and rolls back a failed restore', async () => {
    const backups = TestBed.inject(BackupService);
    const receivables = TestBed.inject(ReceivableService);
    await receivables.save(receivableDraft);
    await receivables.save({ ...receivableDraft, amount: '0,31' });
    const [first] = await receivables.list();
    await receivables.setPaid(first.id, true);
    const backup = await backups.createBackup();
    expect(backup.receivables.filter((record) => record.paidOn !== null)).toHaveLength(1);
    expect(backup.receivables.filter((record) => record.paidOn === null)).toHaveLength(1);

    await receivables.remove(first.id);
    await backups.restoreBackup(parseBackup(JSON.stringify({ ...backup, version: 1 })), false);
    expect(await receivables.list()).toHaveLength(1);
    await backups.restoreBackup(parseBackup(JSON.stringify(backup)), false);
    expect(await receivables.list()).toEqual(backup.receivables);

    const category = await categories.create({
      type: 'quantity',
      name: 'Conservar',
      unit: 'tazas',
      period: 'daily',
      limit: 0,
    });
    await expect(
      backups.restoreBackup({ ...backup, receivables: [first, first] }, false),
    ).rejects.toThrow();
    expect(await receivables.list()).toEqual(backup.receivables);
    expect(await database.categories.get(category.id)).toEqual(category);
    await backups.restoreBackup({ ...backup, receivables: [] }, false);
    expect(await receivables.list()).toEqual([]);
  });

  it.each([1, 2])(
    'downloads and restores a Drive v%s copy after explicit confirmation',
    async (version) => {
      const backups = TestBed.inject(BackupService);
      const drive = TestBed.inject(DriveBackupService);
      const receivables = TestBed.inject(ReceivableService);
      const category = await categories.create({
        type: 'quantity',
        name: 'Categoría de prueba',
        unit: 'tazas',
        period: 'daily',
        limit: 5,
      });
      const original = await entries.create(category.id, {
        date: '2026-03-01',
        amount: 1.5,
        note: '',
      });
      const older = await backups.createBackup();
      const currentEntry = await entries.correct(original.id, {
        date: '2026-03-01',
        amount: 2,
        note: '',
      });
      await receivables.save(receivableDraft);
      const currentDebts = await receivables.list();
      const copy = { id: 'preview-test', createdTime: older.exportedAt };
      const download = vi.spyOn(globalThis, 'fetch');

      try {
        download.mockResolvedValueOnce(Response.json({ ...older, version: 99 }));
        await drive.read(copy);
        expect(drive.preview()).toBeNull();
        expect(drive.error()).toContain('versión');
        expect(await database.entries.toArray()).toEqual([currentEntry]);
        expect(await receivables.list()).toEqual(currentDebts);

        download.mockResolvedValueOnce(Response.json({ ...older, version }));
        await drive.read(copy);
        expect(drive.preview()?.data.version).toBe(version);
        expect(await database.entries.toArray()).toEqual([currentEntry]);
        expect(await receivables.list()).toEqual(currentDebts);

        await drive.restore(false);
        expect(drive.notice()?.message).toBe('Copia restaurada');
        database.close();
        await database.open();
        expect(await database.categories.toArray()).toEqual([category]);
        expect(await database.entries.toArray()).toEqual([original]);
        expect(await receivables.list()).toEqual(version === 1 ? currentDebts : []);
      } finally {
        download.mockRestore();
        localStorage.removeItem('margen.drive.lastCopy');
      }
    },
  );
});
