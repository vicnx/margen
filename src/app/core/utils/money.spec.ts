import { toMinorUnits } from './money';

describe('toMinorUnits', () => {
  it('converts whole amounts, zero and decimal amounts to integer cents', () => {
    expect(toMinorUnits(12)).toBe(1200);
    expect(toMinorUnits(0)).toBe(0);
    expect(toMinorUnits(0.29)).toBe(29);
  });

  it.each([0.004, 1.005])('rejects fractional cents in %s instead of rounding them', (amount) => {
    expect(() => toMinorUnits(amount)).toThrow('un máximo de dos decimales');
  });

  it('converts typed decimal amounts without losing cents at the integer boundary', () => {
    expect(toMinorUnits('0,10') + toMinorUnits('0.2')).toBe(30);
    expect(toMinorUnits('90071992547409,91')).toBe(Number.MAX_SAFE_INTEGER);
    expect(() => toMinorUnits('90071992547409,92')).toThrow('importe válido');
    expect(() => toMinorUnits('1e3')).toThrow('importe válido');
  });

  it.each([-0.01, NaN, Infinity, Number.MAX_SAFE_INTEGER])(
    'rejects invalid or unsafe amounts like %s',
    (amount) => {
      expect(() => toMinorUnits(amount)).toThrow('Indica un importe válido');
    },
  );
});
