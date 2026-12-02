import { BACKUP_FORMAT, BACKUP_VERSION } from '../models/backup.model';
import { parseBackup } from './backup';

const category = {
  id: 'local-category',
  name: 'Comidas',
  type: 'monetary',
  period: 'monthly',
  currency: 'EUR',
  limitMinorUnits: 20000,
  archived: true,
  createdAt: '2026-03-01T10:00:00.000Z',
  updatedAt: '2026-03-02T10:00:00.000Z',
};
const entry = {
  id: 'local-entry',
  categoryId: category.id,
  categoryNameSnapshot: 'Antes de editar',
  type: 'quantity',
  period: 'weekly',
  periodKey: '2026-W09',
  timeZone: 'Europe/Madrid',
  occurredAt: '2026-03-01T10:00:00Z',
  unit: 'raciones',
  amount: 1.5,
  limitSnapshot: 5,
  note: '',
};
const backup = {
  format: BACKUP_FORMAT,
  version: BACKUP_VERSION,
  exportedAt: '2026-03-03T10:00:00.000Z',
  categories: [category],
  entries: [entry],
  preferences: { theme: 'light', accent: 'amber' },
};

describe('parseBackup', () => {
  it('accepts archived categories and older entries with their original type and no creation timestamp', () => {
    const restored = parseBackup('\uFEFF' + JSON.stringify(backup));

    expect(restored).toEqual({
      ...backup,
      entries: [{ ...entry, occurredAt: '2026-03-01T10:00:00.000Z' }],
    });
    expect(restored.entries[0]).not.toHaveProperty('createdAt');
  });

  it('rejects invalid JSON and unsupported versions', () => {
    expect(() => parseBackup('{')).toThrow('JSON válido');
    expect(() => parseBackup(JSON.stringify({ ...backup, version: 2 }))).toThrow(
      'no es compatible',
    );
  });

  it.each([
    { patch: { categories: [category, category] }, fragment: 'categoría repetido' },
    { patch: { entries: [entry, entry] }, fragment: 'registro repetido' },
    { patch: { categories: [] }, fragment: 'categoría ausente' },
    { patch: { entries: [{ ...entry, timeZone: 'Zona/inválida' }] }, fragment: 'timeZone' },
    { patch: { entries: [{ ...entry, periodKey: '2026-W99' }] }, fragment: 'periodKey' },
    {
      patch: { entries: [{ ...entry, occurredAt: '2026-02-30T10:00:00.000Z' }] },
      fragment: 'occurredAt',
    },
    { patch: { categories: [{ ...category, limitMinorUnits: 0.1 }] }, fragment: 'limitMinorUnits' },
    { patch: { entries: [{ ...entry, amount: 0 }] }, fragment: 'amount' },
    { patch: { preferences: { theme: 'unknown', accent: 'amber' } }, fragment: 'tema o el acento' },
  ])('rejects malformed or inconsistent data ($fragment)', ({ patch, fragment }) => {
    expect(() => parseBackup(JSON.stringify({ ...backup, ...patch }))).toThrow(fragment);
  });

  it('copies recognized values only', () => {
    const source = { ...backup, entries: [{ ...entry, extra: 'ignored' }] };
    expect(parseBackup(JSON.stringify(source)).entries[0]).not.toHaveProperty('extra');
  });
});
