import { FieldValidationError } from '../models/field-error.model';

export function toMinorUnits(
  amount: number | string,
  field: 'amount' | 'limit' = 'amount',
): number {
  if (typeof amount === 'string') {
    // Convertir los dígitos evita redondear a coma flotante antes de llegar a céntimos.
    const decimal = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(amount.trim());
    const cents = decimal ? Number(decimal[1] + (decimal[2] ?? '').padEnd(2, '0')) : NaN;
    if (Number.isSafeInteger(cents)) return cents;
    throw new FieldValidationError(
      field,
      'Indica un importe válido con un máximo de dos decimales.',
    );
  }
  const cents = Math.round(amount * 100);
  // La vuelta al importe distingue las fracciones de céntimo de errores como 0,29 × 100.
  if (amount < 0 || !Number.isSafeInteger(cents) || cents / 100 !== amount) {
    throw new FieldValidationError(
      field,
      'Indica un importe válido con un máximo de dos decimales.',
    );
  }
  return cents;
}

export function formatMoneyInput(minorUnits: number): string {
  const cents = BigInt(minorUnits);
  return `${cents / 100n},${String(cents % 100n).padStart(2, '0')}`;
}
