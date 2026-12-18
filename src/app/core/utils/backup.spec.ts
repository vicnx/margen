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
  receivables: [],
  preferences: { theme: 'light', accent: 'amber' },
};

describe('parseBackup', () => {
  it('preserves the optional daily total setting and rejects non-boolean values', () => {
    const withToday = (showToday: unknown) =>
      JSON.stringify({ ...backup, categories: [{ ...category, showToday }] });
    expect(parseBackup(withToday(true)).categories[0]?.showToday).toBe(true);
    expect(parseBackup(withToday(false)).categories[0]?.showToday).toBe(false);
    expect(() => parseBackup(withToday('false'))).toThrow('showToday');
  });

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
    expect(() => parseBackup(JSON.stringify({ ...backup, version: 3 }))).toThrow(
      'no es compatible',
    );
  });

  it('accepts a known mascot and rejects unknown or null values', () => {
    const withMascot = (mascot: string | null) =>
      JSON.stringify({ ...backup, preferences: { ...backup.preferences, mascot } });

    expect(parseBackup(withMascot('nimbo')).preferences.mascot).toBe('nimbo');
    expect(() => parseBackup(withMascot('unknown'))).toThrow('mascota');
    expect(() => parseBackup(withMascot(null))).toThrow('mascota');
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

  it('requires and validates debts in v2 without adding them to v1', () => {
    const debt = {
      id: 'debt-a',
      person: 'Persona',
      amountMinorUnits: 125,
      concept: '',
      date: '2026-03-01',
      paidOn: null,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
    const parse = (patch: Record<string, unknown>) =>
      parseBackup(JSON.stringify({ ...backup, ...patch }));
    expect(parse({ receivables: [debt] })).toMatchObject({ receivables: [debt] });
    expect(parse({ version: 1, receivables: undefined })).not.toHaveProperty('receivables');
    expect(() => parse({ receivables: undefined })).toThrow('Las deudas');
    expect(() => parse({ receivables: [debt, debt] })).toThrow('deuda repetido');
    expect(() => parse({ receivables: [{ ...debt, paidOn: '2026-02-30' }] })).toThrow('paidOn');
    expect(() => parse({ receivables: [{ ...debt, amountMinorUnits: 0 }] })).toThrow(
      'amountMinorUnits',
    );
    expect(() => parse({ receivables: [{ ...debt, person: '' }] })).toThrow('person');
  });
});
