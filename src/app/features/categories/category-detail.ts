import { DatePipe, formatDate } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import { catchError, from, map, of, startWith, switchMap } from 'rxjs';

import { PeriodType } from '../../core/models/category.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { buildCategoryHistory } from '../../core/utils/category-history';
import { getCalendarWeekStart, shiftCalendarDate } from '../../core/utils/period';
import { Card } from '../../shared/ui/card/card';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { CategoryMargin } from '../../shared/ui/category-margin/category-margin';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { EntrySummary } from '../entries/entry-summary';
import { CategoryTrend } from './category-trend';

@Component({
  selector: 'app-category-detail',
  imports: [
    DatePipe,
    RouterLink,
    LucideDynamicIcon,
    PageHeader,
    Card,
    EmptyState,
    CategoryMargin,
    CategoryTrend,
    EntryAmountPipe,
    EntrySummary,
  ],
  templateUrl: './category-detail.html',
  styleUrl: './category-detail.css',
})
export class CategoryDetail {
  protected readonly icons = icons;

  private readonly route = inject(ActivatedRoute);
  private readonly categoryData = inject(CategoryDataService);
  private readonly entryData = inject(EntryDataService);
  private readonly localDay = inject(LocalDayService);
  private readonly locale = inject(LOCALE_ID);
  protected readonly today = this.localDay.today;
  protected readonly relativeDays = computed(() => {
    const today = this.today();
    const yesterday = shiftCalendarDate(today, 'daily', -1);
    const dayBeforeYesterday = shiftCalendarDate(yesterday, 'daily', -1);
    return new Map([
      [today, 'Hoy'],
      [yesterday, 'Ayer'],
      [dayBeforeYesterday, 'Anteayer'],
    ]);
  });
  protected readonly marginTitles = {
    daily: 'Margen de hoy',
    weekly: 'Margen de esta semana',
    monthly: 'Margen de este mes',
  };

  protected readonly fromDashboard = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('from') === 'dashboard')),
    { initialValue: false },
  );

  private readonly loadedCategory = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) =>
        from(this.load(params.get('id') ?? '')).pipe(
          startWith({ status: 'loading' } as const),
          catchError(() => of({ status: 'error' } as const)),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as const },
  );

  protected readonly detail = computed(() => {
    const state = this.loadedCategory();
    if (state.status !== 'ready') return state;

    const history = buildCategoryHistory(state.category, state.entries, this.today());
    const periods = history.periods.map((period) => ({
      ...period,
      title: this.formatPeriodTitle(period.date, state.category.period),
    }));
    return {
      status: state.status,
      category: state.category,
      history: { ...history, periods },
    };
  });

  protected readonly expandedPeriods = linkedSignal({
    source: this.loadedCategory,
    computation: () => new Set<string>(),
  });

  protected togglePeriod(key: string): void {
    const expanded = new Set(this.expandedPeriods());
    if (expanded.has(key)) expanded.delete(key);
    else expanded.add(key);
    this.expandedPeriods.set(expanded);
  }

  private formatPeriodTitle(day: string, period: PeriodType): string {
    if (period === 'daily') {
      return (
        this.relativeDays().get(day) ?? formatDate(day, "EEEE, d 'de' MMMM 'de' y", this.locale)
      );
    }
    if (period === 'weekly') {
      const monday = formatDate(getCalendarWeekStart(day), "d 'de' MMMM 'de' y", this.locale);
      return `Semana del ${monday}`;
    }

    return formatDate(day, "LLLL 'de' y", this.locale);
  }

  private async load(id: string) {
    this.localDay.refresh();
    const category = await this.categoryData.getById(id);
    if (!category) return { status: 'missing' } as const;

    const entries = await this.entryData.listForCategory(category.id);
    return { status: 'ready', category, entries } as const;
  }
}
