export type FormField =
  'name' | 'limit' | 'unit' | 'amount' | 'date' | 'note' | 'person' | 'concept';

export class FieldValidationError extends Error {
  constructor(
    readonly field: FormField,
    message: string,
  ) {
    super(message);
  }
}
