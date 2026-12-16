import { Receivable } from '../models/receivable.model';
import { groupReceivables } from './receivable-groups';

const debt: Receivable = {
  id: 'demo-a',
  person: 'Demo',
  amountMinorUnits: 125,
  concept: 'Ejemplo A',
  date: '2026-12-01',
  paidOn: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

describe('groupReceivables', () => {
  it('sums the same name without hiding the individual concepts or dates', () => {
    const second = {
      ...debt,
      id: 'demo-b',
      person: '  DEMO  ',
      amountMinorUnits: 475,
      concept: 'Ejemplo B',
      date: '2026-12-08',
    };
    const other = { ...debt, id: 'otro', person: 'Demo Dos' };

    expect(groupReceivables([debt, second, other])).toEqual([
      { key: 'demo', person: 'Demo', records: [debt, second], total: 600n },
      { key: 'demo dos', person: 'Demo Dos', records: [other], total: 125n },
    ]);
  });

  it('normalizes whitespace and equivalent accents while keeping exact totals', () => {
    const first = { ...debt, person: 'Categoría  Uno', amountMinorUnits: Number.MAX_SAFE_INTEGER };
    const next = { ...debt, person: 'Categori\u0301a Uno', amountMinorUnits: 1 };
    const unaccented = { ...debt, person: 'Categoria Uno' };

    const groups = groupReceivables([first, next, unaccented]);

    expect(groups.map(({ total }) => total)).toEqual([BigInt(Number.MAX_SAFE_INTEGER) + 1n, 125n]);
  });
});
