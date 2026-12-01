import { PeriodType } from '../models/category.model';

const millisecondsPerWeek = 7 * 24 * 60 * 60 * 1000;

export function getPeriodKey(date: Date, period: PeriodType, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).formatToParts(date);
  const year = parts.find((part) => part.type === 'year')!.value.padStart(4, '0');
  const month = parts.find((part) => part.type === 'month')!.value;
  const day = parts.find((part) => part.type === 'day')!.value;

  if (period === 'monthly') return `${year}-${month}`;
  if (period === 'daily') return `${year}-${month}-${day}`;

  // El jueves determina el año ISO. UTC evita cambios de duración por el horario de verano.
  const thursday = new Date(`${year}-${month}-${day}T00:00:00Z`);
  const weekday = thursday.getUTCDay() || 7;
  thursday.setUTCDate(thursday.getUTCDate() + 4 - weekday);
  const weekYear = thursday.getUTCFullYear().toString().padStart(4, '0');
  const yearStart = new Date(`${weekYear}-01-01T00:00:00Z`);
  const week = Math.floor((thursday.getTime() - yearStart.getTime()) / millisecondsPerWeek) + 1;
  return `${weekYear}-W${week.toString().padStart(2, '0')}`;
}
