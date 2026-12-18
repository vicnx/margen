import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID, signal } from '@angular/core';
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { MonetaryCategory } from '../../core/models/category-data.model';
import { MonetaryEntry } from '../../core/models/entry.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { EntryForm } from '../entries/entry-form';
import { Dashboard } from './dashboard';

registerLocaleData(localeEs);

describe('Dashboard monetary totals', () => {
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

  async function save(entry: MonetaryEntry, showToday = false) {
    const current = {
      ...expense,
      id: 'today',
      occurredAt: today + 'T09:00:00Z',
      amountMinorUnits: 1250,
    };
    TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: LOCALE_ID, useValue: 'es-ES' },
        { provide: LocalDayService, useValue: { today: signal(today), refresh: () => today } },
        {
          provide: CategoryDataService,
          useValue: { listActive: async () => [{ ...category, showToday }] },
        },
        { provide: EntryDataService, useValue: { listForCurrentPeriods: async () => [current] } },
      ],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(Dashboard);
    const view = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(view.textContent).toContain('Añadir gasto');
    });
    view.querySelector<HTMLButtonElement>('app-card app-button button')!.click();
    fixture.detectChanges();
    const [block] = await fixture.getDeferBlocks();
    await block!.render(DeferBlockState.Complete);
    const form = fixture.debugElement.query(By.directive(EntryForm)).componentInstance as EntryForm;
    form.saved.emit(entry);
    fixture.detectChanges();
    return view.querySelector('app-card')!.textContent;
  }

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
