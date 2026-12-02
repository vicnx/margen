import {
  Category,
  MonetaryCategory,
  QuantityCategory,
} from '../../core/models/category-data.model';
import { Entry } from '../../core/models/entry.model';
import { createId } from '../../core/utils/id';
import {
  getCalendarPeriodKey,
  getPeriodKey,
  getTodayKey,
  shiftCalendarDate,
} from '../../core/utils/period';

export const demoCigarettesId = 'c301aae1-18fa-4e90-a5f6-04030dfb7554';
export const demoMealsId = '3a6e9382-0986-4242-a145-d257b57bcf80';

export function createDemoCategories(now: Date) {
  const month = previousMonth(now);
  const createdAt = localInstant(`${month}-01`, '08:00');
  const dates = { createdAt, updatedAt: createdAt, archived: false };

  const cigarettes: QuantityCategory = {
    ...dates,
    id: demoCigarettesId,
    name: 'Cigarros (prueba)',
    type: 'quantity',
    unit: 'cigarros',
    icon: '🚬',
    period: 'daily',
    limit: 5,
  };
  const meals: MonetaryCategory = {
    ...dates,
    id: demoMealsId,
    name: 'Comidas (prueba)',
    type: 'monetary',
    currency: 'EUR',
    icon: '🍽️',
    period: 'monthly',
    limitMinorUnits: 20000,
  };
  return { cigarettes, meals };
}

export function createDemoCigaretteEntries(cigarettes: QuantityCategory, now: Date): Entry[] {
  const today = getTodayKey(now);
  const yesterday = shiftCalendarDate(today, 'daily', -1);
  const lastWeek = shiftCalendarDate(today, 'weekly', -1);
  const records = [
    { day: today, timestamp: now.toISOString(), amount: 1 },
    ...['09:15', '11:40', '14:10', '17:45', '21:05'].map((hour) => ({
      day: yesterday,
      timestamp: localInstant(yesterday, hour),
      amount: 1,
    })),
    { day: lastWeek, timestamp: localInstant(lastWeek, '19:20'), amount: 3 },
  ];
  return records.map(({ day, timestamp, amount }) => ({
    ...entryBase(cigarettes, day, timestamp),
    type: cigarettes.type,
    unit: cigarettes.unit,
    limitSnapshot: cigarettes.limit,
    amount,
  }));
}

export function createInitialMealEntries(meals: MonetaryCategory, now: Date): Entry[] {
  const lastMonth = previousMonth(now);
  return [
    { day: getTodayKey(now), hour: '09:10', amount: 250, note: 'Café' },
    { day: `${lastMonth}-08`, hour: '12:45', amount: 1050, note: 'Menú del día' },
    { day: `${lastMonth}-08`, hour: '19:20', amount: 820, note: 'Compra para cenar' },
    { day: `${lastMonth}-15`, hour: '13:25', amount: 1430, note: 'Almuerzo' },
    { day: `${lastMonth}-22`, hour: '10:55', amount: 650, note: 'Desayuno' },
  ].map((expense) => mealEntry(meals, expense));
}

export function createEarlierMealEntries(meals: MonetaryCategory): Entry[] {
  const originalDay = getTodayKey(new Date(meals.createdAt));
  const secondMonth = getCalendarPeriodKey(
    shiftCalendarDate(originalDay, 'monthly', -1),
    'monthly',
  );
  const thirdMonth = getCalendarPeriodKey(
    shiftCalendarDate(`${secondMonth}-01`, 'monthly', -1),
    'monthly',
  );
  return [
    { day: `${secondMonth}-05`, hour: '13:30', amount: 1840, note: 'Comida de fin de semana' },
    { day: `${secondMonth}-05`, hour: '18:15', amount: 760, note: 'Merienda' },
    { day: `${secondMonth}-19`, hour: '14:10', amount: 1290, note: 'Menú del día' },
    { day: `${thirdMonth}-07`, hour: '09:20', amount: 980, note: 'Desayuno' },
    { day: `${thirdMonth}-14`, hour: '13:45', amount: 1650, note: 'Almuerzo' },
    { day: `${thirdMonth}-25`, hour: '17:30', amount: 520, note: 'Café y tostada' },
  ].map((expense, index) => {
    // Los identificadores reservados dejan añadir cada ejemplo una sola vez.
    const id = `3a6e9382-0986-4242-a145-d257b57b${String(index + 1).padStart(4, '0')}`;
    return mealEntry(meals, expense, id);
  });
}

function mealEntry(
  meals: MonetaryCategory,
  expense: { day: string; hour: string; amount: number; note: string },
  id?: string,
): Entry {
  return {
    ...entryBase(meals, expense.day, localInstant(expense.day, expense.hour), id),
    type: meals.type,
    currency: meals.currency,
    limitMinorUnitsSnapshot: meals.limitMinorUnits,
    amountMinorUnits: expense.amount,
    note: expense.note,
  };
}

function entryBase(category: Category, day: string, occurredAt: string, id = createId()) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return {
    id,
    categoryId: category.id,
    categoryNameSnapshot: category.name,
    period: category.period,
    periodKey: getCalendarPeriodKey(day, category.period),
    timeZone,
    occurredAt,
    createdAt: occurredAt,
    note: '',
  };
}

function previousMonth(now: Date): string {
  return getCalendarPeriodKey(shiftCalendarDate(getTodayKey(now), 'monthly', -1), 'monthly');
}

function localInstant(day: string, hour: string): string {
  return new Date(`${day}T${hour}:00`).toISOString();
}
