import { CategoryProgress, evaluateCategoryLimit } from '../models/category.model';
import { summarizeLimits } from './mascot-mood';

function item(consumed: number, limit = 100) {
  const progress: CategoryProgress = {
    type: 'monetary',
    name: 'Ejemplo',
    unit: 'EUR',
    period: 'monthly',
    limit,
    consumed,
  };
  return { progress, metrics: evaluateCategoryLimit(progress) };
}

describe('summarizeLimits', () => {
  it('excludes categories without limits and sleeps without activity', () => {
    expect(summarizeLimits([item(15, 0)])).toMatchObject({ mood: 'sleeping', total: 0 });
    expect(summarizeLimits([item(15, 0), item(0)])).toMatchObject({ mood: 'sleeping', total: 1 });
  });
  it('uses the highest usage across current periods', () => {
    expect(summarizeLimits([item(0), item(49)]).mood).toBe('excited');
    expect(summarizeLimits([item(50), item(79)]).mood).toBe('happy');
    expect(summarizeLimits([item(10), item(80)]).mood).toBe('attentive');
  });
  it('keeps warnings separate from reached limits', () => {
    expect(summarizeLimits([item(100), item(99), item(0)])).toMatchObject({
      mood: 'worried',
      normal: 1,
      warnings: 1,
      reached: 1,
    });
    expect(summarizeLimits([item(110), item(100)])).toMatchObject({ mood: 'sad', reached: 2 });
  });
});
