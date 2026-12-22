import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';

import { CategoryType } from '../../core/models/category.model';

@Pipe({ name: 'entryAmount' })
export class EntryAmountPipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);
  private readonly currency = new CurrencyPipe(this.locale);
  private readonly decimal = new DecimalPipe(this.locale);

  transform(
    amount: number,
    type: CategoryType,
    unit: string,
    categoryName?: string,
  ): string | null {
    if (
      type === 'quantity' &&
      amount === 1 &&
      unit.trim().toLowerCase() === categoryName?.trim().toLowerCase()
    ) {
      return '1';
    }
    return type === 'monetary'
      ? this.currency.transform(amount / 100, unit, 'symbol', '1.2-2')
      : `${this.decimal.transform(amount, '1.0-10')} ${unit}`;
  }
}
