import { Receivable, ReceivableGroup } from '../models/receivable.model';

export function groupReceivables(records: readonly Receivable[]): ReceivableGroup[] {
  const groups = new Map<string, ReceivableGroup>();

  for (const record of records) {
    const person = record.person.trim().replace(/\s+/g, ' ');
    const key = person.normalize('NFC').toLocaleLowerCase('es-ES');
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
