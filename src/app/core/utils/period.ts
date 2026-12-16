import { PeriodType } from '../models/category.model';

const millisecondsPerWeek = 7 * 24 * 60 * 60 * 1000;
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

export function getPeriodKey(date: Date, period: PeriodType, timeZone: string): string {
  let formatter = dateFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone,
    });
    dateFormatters.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === 'year')!.value.padStart(4, '0');
  const month = parts.find((part) => part.type === 'month')!.value;
  const day = parts.find((part) => part.type === 'day')!.value;

  return getCalendarPeriodKey(`${year}-${month}-${day}`, period);
}

export function isCalendarDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getTodayKey(now = new Date()): string {
  return getPeriodKey(now, 'daily', getLocalTimeZone());
}

export function getLocalTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('es-ES', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Agrupa una fecha de calendario YYYY-MM-DD sin volver a convertirla de zona horaria. */
export function getCalendarPeriodKey(day: string, period: PeriodType): string {
  if (period === 'monthly') return day.slice(0, 7);
  if (period === 'daily') return day;

  // El jueves determina el año ISO. UTC evita cambios de duración por el horario de verano.
  const thursday = new Date(`${day}T00:00:00Z`);
  const weekday = thursday.getUTCDay() || 7;
  thursday.setUTCDate(thursday.getUTCDate() + 4 - weekday);
  const weekYear = thursday.getUTCFullYear().toString().padStart(4, '0');
  const yearStart = new Date(`${weekYear}-01-01T00:00:00Z`);
  const week = Math.floor((thursday.getTime() - yearStart.getTime()) / millisecondsPerWeek) + 1;
  return `${weekYear}-W${week.toString().padStart(2, '0')}`;
}

export function shiftCalendarDate(day: string, period: PeriodType, direction: -1 | 1): string {
  const date = new Date(`${day}T00:00:00Z`);
  if (period === 'monthly') {
    date.setUTCMonth(date.getUTCMonth() + direction, 1);
  } else {
    const days = period === 'weekly' ? 7 : 1;
    date.setUTCDate(date.getUTCDate() + days * direction);
  }
  return date.toISOString().split('T')[0];
}

export function getCalendarWeekStart(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 1 - weekday);
  return date.toISOString().split('T')[0];
}

export function getCalendarPeriodStart(day: string, period: PeriodType): string {
  if (period === 'weekly') return getCalendarWeekStart(day);
  if (period === 'monthly') return `${getCalendarPeriodKey(day, period)}-01`;
  return day;
}
