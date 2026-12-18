export const RECEIVABLE_NAME_MAX = 80;
export const RECEIVABLE_CONCEPT_MAX = 200;

export interface Receivable {
  readonly id: string;
  readonly person: string;
  readonly amountMinorUnits: number;
  readonly concept: string;
  readonly date: string;
  readonly paidOn: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ReceivableDraft {
  person: string;
  amount: string;
  concept: string;
  date: string;
}

export interface ReceivableEditor {
  readonly id?: string;
  readonly draft: ReceivableDraft;
}

export interface ReceivableGroup {
  readonly key: string;
  readonly person: string;
  readonly records: Receivable[];
  total: bigint;
}
