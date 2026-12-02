import { MargenDatabase } from '../../core/services/margen-database';
import {
  createDemoCategories,
  createDemoCigaretteEntries,
  createEarlierMealEntries,
  createInitialMealEntries,
  demoCigarettesId,
  demoMealsId,
} from './demo-data.mock';

export async function updateDemoData(database: MargenDatabase, enabled: boolean): Promise<void> {
  const { categories, entries } = database;
  const demoIds = [demoCigarettesId, demoMealsId];

  await database.transaction('rw', categories, entries, async () => {
    if (!enabled) {
      await entries.where('categoryId').anyOf(demoIds).delete();
      await categories.bulkDelete(demoIds);
      return;
    }

    const now = new Date();
    const defaults = createDemoCategories(now);
    const [existingCigarettes, existingMeals] = await categories.bulkGet(demoIds);
    if (!existingCigarettes) {
      await categories.add(defaults.cigarettes);
      await entries.bulkAdd(createDemoCigaretteEntries(defaults.cigarettes, now));
    }

    const meals = existingMeals ?? defaults.meals;
    if (meals.type !== 'monetary' || meals.currency !== 'EUR') return;

    const earlier = createEarlierMealEntries(meals);
    const saved = await entries.bulkGet(earlier.map(({ id }) => id));
    const missing = earlier.filter((_, index) => !saved[index]);
    if (!existingMeals) {
      await categories.add(meals);
      missing.push(...createInitialMealEntries(meals, now));
    }
    if (missing.length > 0) await entries.bulkAdd(missing);
  });
}
