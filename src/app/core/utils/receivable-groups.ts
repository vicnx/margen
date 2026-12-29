import { Receivable, ReceivableGroup } from '../models/receivable.model';

const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

export function formatReceivableAmount(amount: number | bigint): string {
  const cents = BigInt(amount);
  const fraction = String(cents % 100n).padStart(2, '0');
  return euro
    .formatToParts(cents / 100n)
    .map((part) => (part.type === 'fraction' ? fraction : part.value))
    .join('');
}

export function personKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').normalize('NFC').toLocaleLowerCase('es-ES');
}

export function groupReceivables(records: readonly Receivable[]): ReceivableGroup[] {
  const groups = new Map<string, ReceivableGroup>();

  for (const record of records) {
    const person = record.person.trim().replace(/\s+/g, ' ');
    const key = personKey(person);
    let group = groups.get(key);
    if (!group) {
      group = { key, person, records: [], total: 0n };
      groups.set(key, group);
    }

    group.records.push(record);
    group.total += BigInt(record.amountMinorUnits);
  }

  return [...groups.values()];
}
