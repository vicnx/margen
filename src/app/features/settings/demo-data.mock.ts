import { Category } from '../../core/models/category-data.model';
import { Entry } from '../../core/models/entry.model';
import { MargenDatabase } from '../../core/services/margen-database';
import { createId } from '../../core/utils/id';
import { getCalendarPeriodKey, getPeriodKey, getTodayKey, shiftCalendarDate } from '../../core/utils/period';

const cigarettesId = 'c301aae1-18fa-4e90-a5f6-04030dfb7554';
const mealsId = '3a6e9382-0986-4242-a145-d257b57bcf80';

export async function updateDemoData(database: MargenDatabase, enabled: boolean): Promise<void> {
  await database.transaction('rw', database.categories, database.entries, async () => {
    if (!enabled) {
      const demoIds = [cigarettesId, mealsId];
      await database.entries.where('categoryId').anyOf(demoIds).delete();
      await database.categories.bulkDelete(demoIds);
      return;
    }

    const now = new Date();
    const today = getTodayKey(now);
    const yesterday = shiftCalendarDate(today, 'daily', -1);
    const lastWeek = shiftCalendarDate(today, 'weekly', -1);
    const lastMonth = getCalendarPeriodKey(shiftCalendarDate(today, 'monthly', -1), 'monthly');
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const createdAt = new Date(`${lastMonth}-01T08:00:00`).toISOString();
    const categoryDates = { createdAt, updatedAt: createdAt, archived: false };

    if (!(await database.categories.get(cigarettesId))) {
      const cigarettes = {
        ...categoryDates,
        id: cigarettesId,
        name: 'Cigarros (prueba)',
        type: 'quantity',
        unit: 'cigarros',
        icon: '🚬',
        period: 'daily',
        limit: 5,
      } as const;
      const records = [
        { day: today, timestamp: now.toISOString(), amount: 1 },
        ...['09:15', '11:40', '14:10', '17:45', '21:05'].map((hour) => ({
          day: yesterday,
          timestamp: localInstant(yesterday, hour),
          amount: 1,
        })),
        { day: lastWeek, timestamp: localInstant(lastWeek, '19:20'), amount: 3 },
      ];
      const entries: Entry[] = records.map(({ day, timestamp, amount }) => ({
        ...entryBase(cigarettes, day, timeZone, timestamp),
        type: cigarettes.type,
        unit: cigarettes.unit,
        limitSnapshot: cigarettes.limit,
        amount,
      }));
      await database.categories.add(cigarettes);
      await database.entries.bulkAdd(entries);
    }

    const existingMeals = await database.categories.get(mealsId);
    const meals = existingMeals ?? {
      ...categoryDates,
      id: mealsId,
      name: 'Comidas (prueba)',
      type: 'monetary',
      currency: 'EUR',
      icon: '🍽️',
      period: 'monthly',
      limitMinorUnits: 20000,
    } as const;
    if (meals.type !== 'monetary' || meals.currency !== 'EUR') return;

    const initialExpenses = existingMeals ? [] : [
      { day: today, hour: '09:10', amount: 250, note: 'Café' },
      { day: `${lastMonth}-08`, hour: '12:45', amount: 1050, note: 'Menú del día' },
      { day: `${lastMonth}-08`, hour: '19:20', amount: 820, note: 'Compra para cenar' },
      { day: `${lastMonth}-15`, hour: '13:25', amount: 1430, note: 'Almuerzo' },
      { day: `${lastMonth}-22`, hour: '10:55', amount: 650, note: 'Desayuno' },
    ].map((expense) => ({ ...expense, id: createId() }));
    const originalMonth = getPeriodKey(new Date(meals.createdAt), 'daily', timeZone);
    const earlierExpenses = await getMissingEarlierExpenses(database, originalMonth);
    const entries: Entry[] = [...initialExpenses, ...earlierExpenses].map(({ id, day, hour, amount, note }) => ({
      ...entryBase(meals, day, timeZone, localInstant(day, hour), id),
      type: meals.type,
      currency: meals.currency,
      limitMinorUnitsSnapshot: meals.limitMinorUnits,
      amountMinorUnits: amount,
      note,
    }));

    if (!existingMeals) await database.categories.add(meals);
    if (entries.length > 0) await database.entries.bulkAdd(entries);
  });
}

async function getMissingEarlierExpenses(database: MargenDatabase, originalMonth: string) {
  const secondMonth = getCalendarPeriodKey(shiftCalendarDate(originalMonth, 'monthly', -1), 'monthly');
  const thirdMonth = getCalendarPeriodKey(shiftCalendarDate(`${secondMonth}-01`, 'monthly', -1), 'monthly');
  const expenses = [
    { day: `${secondMonth}-05`, hour: '13:30', amount: 1840, note: 'Comida de fin de semana' },
    { day: `${secondMonth}-05`, hour: '18:15', amount: 760, note: 'Merienda' },
    { day: `${secondMonth}-19`, hour: '14:10', amount: 1290, note: 'Menú del día' },
    { day: `${thirdMonth}-07`, hour: '09:20', amount: 980, note: 'Desayuno' },
    { day: `${thirdMonth}-14`, hour: '13:45', amount: 1650, note: 'Almuerzo' },
    { day: `${thirdMonth}-25`, hour: '17:30', amount: 520, note: 'Café y tostada' },
  ].map((expense, index) => ({
    ...expense,
    // Los identificadores reservados dejan añadir cada ejemplo una sola vez.
    id: `3a6e9382-0986-4242-a145-d257b57b${String(index + 1).padStart(4, '0')}`,
  }));
  const saved = await database.entries.bulkGet(expenses.map((expense) => expense.id));
  return expenses.filter((_, index) => !saved[index]);
}

function entryBase(category: Category, day: string, timeZone: string, occurredAt: string, id = createId()) {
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

function localInstant(day: string, hour: string): string {
  return new Date(`${day}T${hour}:00`).toISOString();
}
