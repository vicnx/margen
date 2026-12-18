import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  LEGACY_BACKUP_VERSION,
  MargenBackup,
} from '../models/backup.model';
import { Category } from '../models/category-data.model';
import { PeriodType } from '../models/category.model';
import { Entry } from '../models/entry.model';
import { isMascotId } from '../models/mascot.model';
import {
  RECEIVABLE_CONCEPT_MAX,
  RECEIVABLE_NAME_MAX,
  Receivable,
} from '../models/receivable.model';
import { isAccentId, isThemeId } from '../models/theme.model';
import { isCalendarDay, isValidTimeZone } from './period';

const isoPattern = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/;

export function parseBackup(text: string): MargenBackup {
  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('El archivo no contiene un JSON válido.');
  }

  const backup = object(value, 'La copia');
  const version = backup['version'];
  if (
    backup['format'] !== BACKUP_FORMAT ||
    (version !== BACKUP_VERSION && version !== LEGACY_BACKUP_VERSION)
  ) {
    throw new Error('El formato o la versión de la copia no es compatible con MARGEN.');
  }
  const exportedAt = timestamp(backup['exportedAt'], 'La fecha de exportación');
  const { theme, accent, mascot } = object(backup['preferences'], 'Las preferencias');
  if (!isThemeId(theme) || !isAccentId(accent)) {
    throw new Error('El tema o el acento de la copia no es válido.');
  }
  if (mascot !== undefined && !isMascotId(mascot)) {
    throw new Error('La mascota de la copia no es válida.');
  }

  const categories = array(backup['categories'], 'Las categorías').map(readCategory);
  const categoryIds = uniqueIds(categories, 'categoría');
  const timeZones = new Set<string>();
  const entries = array(backup['entries'], 'Los registros').map((entry, index) => {
    const parsed = readEntry(entry, index, timeZones);
    if (!categoryIds.has(parsed.categoryId)) {
      throw new Error(`El registro ${index + 1} hace referencia a una categoría ausente.`);
    }
    return parsed;
  });
  uniqueIds(entries, 'registro');

  const content = {
    exportedAt,
    categories,
    entries,
    preferences: { theme, accent, ...(mascot === undefined ? {} : { mascot }) },
  };
  if (version === LEGACY_BACKUP_VERSION) return { ...content, format: BACKUP_FORMAT, version };

  const receivables = array(backup['receivables'], 'Las deudas').map(readReceivable);
  uniqueIds(receivables, 'deuda');
  return { ...content, format: BACKUP_FORMAT, version, receivables };
}

function readReceivable(value: unknown, index: number): Receivable {
  const label = `La deuda ${index + 1}`;
  const row = object(value, label);
  const { date, paidOn, concept } = row;
  if (!isCalendarDay(date)) throw invalid(label, 'date');
  if (paidOn !== null && !isCalendarDay(paidOn)) throw invalid(label, 'paidOn');
  if (typeof concept !== 'string' || concept.length > RECEIVABLE_CONCEPT_MAX) {
    throw invalid(label, 'concept');
  }
  return {
    id: requiredText(row['id'], label, 'id'),
    person: requiredText(row['person'], label, 'person', RECEIVABLE_NAME_MAX).trim(),
    amountMinorUnits: amount(row['amountMinorUnits'], label, 'amountMinorUnits', true, true),
    concept: concept.trim(),
    date,
    paidOn,
    createdAt: timestamp(row['createdAt'], `${label} (createdAt)`),
    updatedAt: timestamp(row['updatedAt'], `${label} (updatedAt)`),
  };
}

function readCategory(value: unknown, index: number): Category {
  const label = `La categoría ${index + 1}`;
  const row = object(value, label);
  const archived = row['archived'];
  if (typeof archived !== 'boolean') throw invalid(label, 'archived');
  const showToday = row['showToday'];
  if (showToday !== undefined && typeof showToday !== 'boolean') throw invalid(label, 'showToday');
  const icon = row['icon'];
  if (icon !== undefined && typeof icon !== 'string') throw invalid(label, 'icon');

  const base = {
    id: requiredText(row['id'], label, 'id'),
    name: requiredText(row['name'], label, 'name', 80),
    period: readPeriod(row['period'], label),
    createdAt: timestamp(row['createdAt'], `${label} (createdAt)`),
    updatedAt: timestamp(row['updatedAt'], `${label} (updatedAt)`),
    archived,
    ...(showToday === undefined ? {} : { showToday }),
    ...(icon === undefined ? {} : { icon }),
  };

  if (row['type'] === 'monetary') {
    return {
      ...base,
      type: 'monetary',
      currency: currency(row['currency'], label),
      limitMinorUnits: amount(row['limitMinorUnits'], label, 'limitMinorUnits', true),
    };
  }
  if (row['type'] === 'quantity') {
    return {
      ...base,
      type: 'quantity',
      unit: requiredText(row['unit'], label, 'unit', 30),
      limit: amount(row['limit'], label, 'limit', false),
    };
  }
  throw invalid(label, 'type');
}

function readEntry(value: unknown, index: number, timeZones: Set<string>): Entry {
  const label = `El registro ${index + 1}`;
  const row = object(value, label);
  const period = readPeriod(row['period'], label);
  const periodKey = readPeriodKey(row['periodKey'], period, label);
  const note = row['note'];
  if (typeof note !== 'string' || note.length > 500) throw invalid(label, 'note');

  const timeZone = requiredText(row['timeZone'], label, 'timeZone');
  if (!timeZones.has(timeZone)) {
    if (!isValidTimeZone(timeZone)) throw invalid(label, 'timeZone');
    timeZones.add(timeZone);
  }

  const base = {
    id: requiredText(row['id'], label, 'id'),
    categoryId: requiredText(row['categoryId'], label, 'categoryId'),
    categoryNameSnapshot: requiredText(
      row['categoryNameSnapshot'],
      label,
      'categoryNameSnapshot',
      80,
    ),
    period,
    periodKey,
    timeZone,
    occurredAt: timestamp(row['occurredAt'], `${label} (occurredAt)`),
    ...(row['createdAt'] === undefined
      ? {}
      : { createdAt: timestamp(row['createdAt'], `${label} (createdAt)`) }),
    note,
  };

  if (row['type'] === 'monetary') {
    return {
      ...base,
      type: 'monetary',
      currency: currency(row['currency'], label),
      amountMinorUnits: amount(row['amountMinorUnits'], label, 'amountMinorUnits', true, true),
      limitMinorUnitsSnapshot: amount(
        row['limitMinorUnitsSnapshot'],
        label,
        'limitMinorUnitsSnapshot',
        true,
      ),
    };
  }
  if (row['type'] === 'quantity') {
    return {
      ...base,
      type: 'quantity',
      unit: requiredText(row['unit'], label, 'unit', 30),
      amount: amount(row['amount'], label, 'amount', false, true),
      limitSnapshot: amount(row['limitSnapshot'], label, 'limitSnapshot', false),
    };
  }
  throw invalid(label, 'type');
}

function object(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${label} no tiene una estructura válida.`);
  }
  return value as Record<string, unknown>;
}

function array(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${label} deben estar en una lista.`);
  return value;
}

function requiredText(value: unknown, label: string, field: string, maxLength = Infinity): string {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength)
    throw invalid(label, field);
  return value;
}

function timestamp(value: unknown, label: string): string {
  const match = typeof value === 'string' ? isoPattern.exec(value) : null;
  if (match) {
    const padded = `${match[1]}.${(match[2] ?? '').padEnd(3, '0')}Z`;
    const date = new Date(padded);
    if (Number.isFinite(date.getTime()) && date.toISOString() === padded) return padded;
  }
  throw new Error(`${label} debe contener una fecha UTC válida.`);
}

function readPeriod(value: unknown, label: string): PeriodType {
  if (value === 'daily' || value === 'weekly' || value === 'monthly') return value;
  throw invalid(label, 'period');
}

function readPeriodKey(value: unknown, period: PeriodType, label: string): string {
  const key = requiredText(value, label, 'periodKey');
  if (period === 'daily') timestamp(`${key}T00:00:00Z`, `${label} (periodKey)`);
  if (period === 'weekly' && !/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(key))
    throw invalid(label, 'periodKey');
  if (period === 'monthly' && !/^\d{4}-(?:0[1-9]|1[0-2])$/.test(key))
    throw invalid(label, 'periodKey');
  return key;
}

function currency(value: unknown, label: string): string {
  if (typeof value !== 'string' || !/^[A-Z]{3}$/.test(value)) throw invalid(label, 'currency');
  return value;
}

function amount(
  value: unknown,
  label: string,
  field: string,
  integer: boolean,
  positive = false,
): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    (positive && value === 0) ||
    (integer && !Number.isSafeInteger(value))
  )
    throw invalid(label, field);
  return value;
}

function uniqueIds(values: readonly { id: string }[], label: string): Set<string> {
  const ids = new Set<string>();
  for (const { id } of values) {
    if (ids.has(id)) throw new Error(`La copia contiene un identificador de ${label} repetido.`);
    ids.add(id);
  }
  return ids;
}

function invalid(label: string, field: string): Error {
  return new Error(`${label} contiene un valor no válido en «${field}».`);
}
