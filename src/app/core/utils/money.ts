import { FieldValidationError } from '../models/field-error.model';

export function toMinorUnits(amount: number, field: 'amount' | 'limit' = 'amount'): number {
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
