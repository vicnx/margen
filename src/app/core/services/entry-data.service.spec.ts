import { TestBed } from '@angular/core/testing';

import { Entry, QuantityEntry } from '../models/entry.model';
import { EntryDataService } from './entry-data.service';
import { MargenDatabase } from './margen-database';

const quickEntry: QuantityEntry = {
  id: 'quick',
  categoryId: 'cigarettes',
  categoryNameSnapshot: 'Cigarros',
  type: 'quantity',
  unit: 'cigarros',
  amount: 1,
  limitSnapshot: 5,
  period: 'daily',
  periodKey: '2026-12-01',
  timeZone: 'Europe/Madrid',
  occurredAt: '2026-12-01T10:00:00Z',
  createdAt: '2026-12-01T10:00:00Z',
  note: '',
};

describe('EntryDataService.undoQuickEntry', () => {
  const entries = {
    get: vi.fn<(id: string) => Promise<Entry | undefined>>(),
    delete: vi.fn<(id: string) => Promise<void>>(),
  };
  const transaction = vi.fn(
    (_mode: string, _table: typeof entries, write: () => Promise<unknown>) => write(),
  );

  beforeEach(() => {
    entries.get.mockReset().mockResolvedValue(quickEntry);
    entries.delete.mockReset().mockResolvedValue(undefined);
    transaction.mockClear();
    TestBed.configureTestingModule({
      providers: [{ provide: MargenDatabase, useValue: { entries, transaction } }],
    });
  });

  it('removes the saved quick entry inside a write transaction', async () => {
    const result = await TestBed.inject(EntryDataService).undoQuickEntry(quickEntry);

    expect(result).toEqual({ status: 'removed' });
    expect(transaction).toHaveBeenCalledExactlyOnceWith('rw', entries, expect.any(Function));
    expect(entries.delete).toHaveBeenCalledExactlyOnceWith(quickEntry.id);
  });

  it('keeps the saved version if the amount or note changed', async () => {
    const service = TestBed.inject(EntryDataService);
    for (const changed of [
      { ...quickEntry, amount: 2 },
      { ...quickEntry, note: 'Corregido' },
    ]) {
      entries.get.mockResolvedValue(changed);

      expect(await service.undoQuickEntry(quickEntry)).toEqual({
        status: 'changed',
        entry: changed,
      });
    }
    expect(entries.delete).not.toHaveBeenCalled();
  });

  it('can be retried if the record is already gone', async () => {
    entries.get.mockResolvedValue(undefined);

    expect(await TestBed.inject(EntryDataService).undoQuickEntry(quickEntry)).toEqual({
      status: 'removed',
    });
    expect(entries.delete).not.toHaveBeenCalled();
  });
});
