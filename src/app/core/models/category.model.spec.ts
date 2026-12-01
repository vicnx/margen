import { CategoryLimitPreview, evaluateCategoryLimit } from './category.model';

describe('evaluateCategoryLimit', () => {
  const baseCategory: CategoryLimitPreview = {
    id: 'test',
    name: 'Categoría prueba',
    type: 'monetary',
    unit: '€',
    period: 'monthly',
    limit: 100,
    consumed: 0,
  };

  it('returns normal status below 80%', () => {
    const metrics = evaluateCategoryLimit({ ...baseCategory, consumed: 79.9 });
    expect(metrics.status).toBe('normal');
    expect(metrics.remaining).toBeCloseTo(20.1);
  });

  it('returns warning status between 80% and 99.9%', () => {
    const at80 = evaluateCategoryLimit({ ...baseCategory, consumed: 80 });
    const at99 = evaluateCategoryLimit({ ...baseCategory, consumed: 99.9 });

    expect(at80.status).toBe('warning');
    expect(at99.status).toBe('warning');
  });

  it('returns exceeded status at or above 100% and clamps progress bar width to 100', () => {
    const at100 = evaluateCategoryLimit({ ...baseCategory, consumed: 100 });
    const over = evaluateCategoryLimit({ ...baseCategory, consumed: 112.5 });

    expect(at100.status).toBe('exceeded');
    expect(at100.remaining).toBe(0);

    expect(over.status).toBe('exceeded');
    expect(over.percentage).toBeCloseTo(112.5);
    expect(over.clampedPercentage).toBe(100);
    expect(over.remaining).toBeCloseTo(-12.5);
  });
});

