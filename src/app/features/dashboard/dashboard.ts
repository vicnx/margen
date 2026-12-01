import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Category, QuantityCategory } from '../../core/models/category-data.model';
import { Entry } from '../../core/models/entry.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { getCategoryProgress } from '../../core/utils/category-progress';
import { groupEntriesByDay, sumEntryAmounts } from '../../core/utils/entry-history';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { CategoryMargin } from '../../shared/ui/category-margin/category-margin';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';
import { EntryConfirmation } from '../../shared/ui/entry-confirmation/entry-confirmation';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { EntryForm } from '../entries/entry-form';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, PageHeader, Card, Button, CategoryMargin, EntryAmountPipe, EntryConfirmation, EntryForm],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly categoryData = inject(CategoryDataService);
  private readonly entryData = inject(EntryDataService);
  private readonly localDay = inject(LocalDayService);
  private readonly categories = signal<Category[]>([]);
  private readonly entries = signal<Entry[]>([]);

  protected readonly today = this.localDay.today;
  protected readonly addingToId = signal<string | null>(null);
  protected readonly savingQuickEntry = signal(false);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly quickEntryError = signal<{ categoryId: string; message: string } | null>(null);
  protected readonly lastSavedEntry = signal<Entry | null>(null);

  private readonly entriesByCategoryAndDay = computed(() => {
    const byCategory = new Map<string, Entry[]>();
    for (const entry of this.entries()) {
      const entries = byCategory.get(entry.categoryId);
      if (entries) entries.push(entry);
      else byCategory.set(entry.categoryId, [entry]);
    }
    return new Map(
      Array.from(byCategory, ([categoryId, entries]) => [categoryId, groupEntriesByDay(entries)] as const),
    );
  });

  protected readonly items = computed(() => {
    const today = this.today();
    const byCategory = this.entriesByCategoryAndDay();
    return this.categories().map((category) => {
      const entriesByDay = byCategory.get(category.id) ?? new Map<string, readonly Entry[]>();
      const progress = getCategoryProgress(category, entriesByDay, today);
      const totals = sumEntryAmounts(entriesByDay.get(today) ?? []);
      if (totals.length === 0) {
        totals.push({ type: progress.type, unit: progress.unit, amount: 0 });
      }
      return { category, totals, progress };
    });
  });

  ngOnInit(): void {
    this.localDay.refresh();
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const categories = await this.categoryData.listActive();
      const entries = await this.entryData.listForCategories(categories.map((category) => category.id));
      this.entries.set(entries);
      this.categories.set(categories);
    } catch {
      this.error.set('No se pudieron cargar las categorías y los registros.');
    } finally {
      this.loading.set(false);
    }
  }

  protected startEntry(category: Category): void {
    this.lastSavedEntry.set(null);
    this.quickEntryError.set(null);
    this.addingToId.set(category.id);
  }

  protected async addOne(category: QuantityCategory): Promise<void> {
    if (this.savingQuickEntry() || this.addingToId()) return;

    this.savingQuickEntry.set(true);
    this.quickEntryError.set(null);
    try {
      const entry = await this.entryData.create(category.id, {
        date: this.localDay.refresh(),
        amount: 1,
        note: '',
      });
      this.entrySaved(entry);
    } catch (error) {
      this.lastSavedEntry.set(null);
      this.quickEntryError.set({
        categoryId: category.id,
        message: error instanceof Error ? error.message : 'No se pudo guardar el registro.',
      });
    } finally {
      this.savingQuickEntry.set(false);
    }
  }

  protected entrySaved(entry: Entry): void {
    this.localDay.refresh();
    this.entries.update((entries) => [...entries, entry]);
    this.addingToId.set(null);
    this.lastSavedEntry.set(entry);
  }
}
