import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID, signal } from '@angular/core';
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { Category, MonetaryCategory } from '../../core/models/category-data.model';
import { MonetaryEntry } from '../../core/models/entry.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { DashboardOrderService } from '../../core/services/dashboard-order.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { EntryForm } from '../entries/entry-form';
import { Dashboard } from './dashboard';

registerLocaleData(localeEs);

describe('Dashboard totals and confirmations', () => {
  const today = '2026-12-18';
  const category: MonetaryCategory = {
    id: 'food',
    name: 'Comida',
    type: 'monetary',
    currency: 'EUR',
    period: 'monthly',
    limitMinorUnits: 0,
    archived: false,
    createdAt: today,
    updatedAt: today,
  };
  const expense: MonetaryEntry = {
    id: 'yesterday',
    categoryId: category.id,
    categoryNameSnapshot: category.name,
    type: 'monetary',
    currency: 'EUR',
    amountMinorUnits: 750,
    limitMinorUnitsSnapshot: 0,
    period: 'monthly',
    periodKey: '2026-12',
    timeZone: 'Europe/Madrid',
    occurredAt: '2026-12-17T12:00:00Z',
    note: '',
  };

  async function render(
    categories: Category[],
    entries: MonetaryEntry[],
    actions: Partial<EntryDataService> = {},
  ) {
    TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: LOCALE_ID, useValue: 'es-ES' },
        { provide: LocalDayService, useValue: { today: signal(today), refresh: () => today } },
        { provide: CategoryDataService, useValue: { listActive: async () => categories } },
        {
          provide: EntryDataService,
          useValue: { listForCurrentPeriods: async () => entries, ...actions },
        },
      ],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(Dashboard);
    const view = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(view.querySelector('.loading-status')).toBeNull();
      expect(view.querySelectorAll('app-dashboard-overview')).toHaveLength(categories.length);
    });
    return { fixture, view };
  }

  async function save(entry: MonetaryEntry, showToday = false) {
    const current = {
      ...expense,
      id: 'today',
      occurredAt: today + 'T09:00:00Z',
      amountMinorUnits: 1250,
    };
    const { fixture, view } = await render([{ ...category, showToday }], [current]);
    view.querySelector<HTMLButtonElement>('app-card app-button button')!.click();
    fixture.detectChanges();
    const block = (await fixture.getDeferBlocks()).at(-1);
    await block!.render(DeferBlockState.Complete);
    const form = fixture.debugElement.query(By.directive(EntryForm)).componentInstance as EntryForm;
    form.saved.emit(entry);
    fixture.detectChanges();
    return view.textContent;
  }

  it('moves cards directly with the keyboard and saves their order', async () => {
    const { fixture, view } = await render(
      [category, { ...category, id: 'second', name: 'Otra' }],
      [],
    );
    try {
      const order = TestBed.inject(DashboardOrderService);
      order.setEnabled(false);
      fixture.detectChanges();
      const link = view.querySelector('.stretched-card-link')!;
      link.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
      );
      fixture.detectChanges();
      expect(view.querySelector('app-dashboard-overview')?.textContent).toContain('Comida');
      order.setEnabled(true);
      fixture.detectChanges();
      link.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
      );
      fixture.detectChanges();
      expect(view.querySelector('app-dashboard-overview')?.textContent).toContain('Otra');
      expect(JSON.parse(localStorage.getItem('margen.dashboardOrder')!)).toEqual([
        'second',
        'food',
      ]);
    } finally {
      localStorage.removeItem('margen.dashboardOrder');
      localStorage.removeItem('margen.dashboardOrderEnabled');
    }
  });

  it('offers two starting points only after loading an empty dashboard', async () => {
    const { view } = await render([], []);
    const actions = Array.from(view.querySelectorAll('app-empty-state a'), (link) =>
      link.getAttribute('href'),
    );
    expect(actions).toEqual(['/categories?first=monetary', '/categories?first=quantity']);
  });

  it('keeps the return destination on a category link from Home', async () => {
    const { view } = await render([category], []);
    const link = view.querySelector('app-category-link a');
    expect(link?.getAttribute('href')).toBe('/categories/food?from=dashboard');
    expect(link?.textContent).toContain(category.name);
  });

  it('offers one undo action for the latest quick entry only', async () => {
    const water = {
      ...category,
      id: 'water',
      name: 'Agua',
      type: 'quantity',
      unit: 'vasos',
      limit: 8,
    } as const;
    const entry = {
      id: 'first',
      categoryId: water.id,
      categoryNameSnapshot: water.name,
      type: water.type,
      unit: water.unit,
      amount: 1,
      limitSnapshot: water.limit,
      period: water.period,
      periodKey: '2026-12',
      timeZone: 'UTC',
      occurredAt: today + 'T10:00:00Z',
      note: '',
    };
    const latest = { ...entry, id: 'latest' };
    const undoQuickEntry = vi.fn().mockResolvedValue({ status: 'removed' });
    const { fixture, view } = await render([water], [], {
      create: vi.fn().mockResolvedValueOnce(entry).mockResolvedValueOnce(latest),
      undoQuickEntry,
    });
    const add = view.querySelector<HTMLButtonElement>('#quick-add-water button')!;
    for (const total of [1, 2]) {
      add.click();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(view.querySelector('app-dashboard-total')?.textContent).toContain(String(total));
      expect(view.querySelectorAll('.floating button')).toHaveLength(1);
    }
    view.querySelector<HTMLButtonElement>('.floating button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(undoQuickEntry).toHaveBeenCalledExactlyOnceWith(latest);
    expect(view.querySelector('app-dashboard-total')?.textContent).toContain('1');
    expect(view.querySelector('.floating button')).toBeNull();
    expect(view.querySelector('.floating')?.textContent).toContain('Registro deshecho');
  });

  it('filters at 80%, distinguishes the exact limit from excess and restores all categories', async () => {
    const limits = [0, 1000, 1000, 1000, 1000];
    const categories = limits.map((limitMinorUnits, i) => ({
      ...category,
      id: String(i),
      name: 'Grupo ' + i,
      limitMinorUnits,
    }));
    const entries = [1500, 799, 800, 1000, 1100].map((amountMinorUnits, i) => ({
      ...expense,
      id: String(i),
      categoryId: String(i),
      amountMinorUnits,
    }));
    const { fixture, view } = await render(categories, entries);
    const [all, alerts] = view.querySelectorAll<HTMLButtonElement>(
      'app-dashboard-header [aria-pressed]',
    );
    alerts!.click();
    fixture.detectChanges();
    expect(view.querySelectorAll('app-card')).toHaveLength(3);
    expect(view.textContent).toContain('Cerca del límite');
    expect(view.textContent).toContain('Límite alcanzado');
    expect(view.textContent).toContain('Exceso de 1,00');
    all!.click();
    fixture.detectChanges();
    expect(view.querySelectorAll('app-card')).toHaveLength(5);
    expect(view.textContent).toContain('Quedan 2,01');
  });

  it('updates the month while keeping today unchanged without a spending limit', async () => {
    const text = await save(expense, true);
    expect(text).toMatch(/Hoy\s*12,50/);
    expect(text).toMatch(/Este mes\s*20,00/);
    expect(text).toContain('Sin límite');
  });

  it('only shows the monthly total when today is disabled', async () => {
    const text = await save(expense);
    expect(text).toMatch(/Este mes\s*20,00/);
    expect(text).not.toContain('Hoy');
  });

  it('confirms an earlier month without adding it to this month', async () => {
    const text = await save({
      ...expense,
      occurredAt: '2026-11-30T12:00:00Z',
      periodKey: '2026-11',
    });
    expect(text).toMatch(/Este mes\s*12,50/);
    expect(text).toContain('Fuera del periodo actual');
  });
});
