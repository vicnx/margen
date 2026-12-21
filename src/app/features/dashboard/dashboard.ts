import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';

import { Category, QuantityCategory } from '../../core/models/category-data.model';
import { evaluateCategoryLimit } from '../../core/models/category.model';
import { Entry, EntryTotal, QuantityEntry } from '../../core/models/entry.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { DashboardOrderService } from '../../core/services/dashboard-order.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { MascotService } from '../../core/services/mascot.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { getCategoryProgress } from '../../core/utils/category-progress';
import {
  getEntryCalendarPeriod,
  groupEntriesByDay,
  sumEntryAmounts,
} from '../../core/utils/entry-history';
import { getCalendarPeriodKey } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { CategoryMargin } from '../../shared/ui/category-margin/category-margin';
import { EntryConfirmation } from '../../shared/ui/entry-confirmation/entry-confirmation';
import { EntryForm } from '../entries/entry-form';
import { DashboardCompanion } from './dashboard-companion';
import { DashboardHeader } from './dashboard-header';
import { DashboardOrder } from './dashboard-order';
import { DashboardOverview } from './dashboard-overview';
import { DashboardStart } from './dashboard-start';

@Component({
  selector: 'app-dashboard',
  imports: [
    DashboardStart,
    DashboardOrder,
    DashboardHeader,
    DashboardCompanion,
    Card,
    EmptyState,
    LoadError,
    Button,
    CategoryMargin,
    DashboardOverview,
    EntryConfirmation,
    EntryForm,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly order = inject(DashboardOrderService);
  protected readonly canReorder = this.order.canReorder;
  protected readonly orderError = signal(false);
  protected readonly orderedCategories = computed(() =>
    this.order.arrange(this.snapshot()?.categories ?? []),
  );

  private readonly document = inject(DOCUMENT);
  private readonly categoryData = inject(CategoryDataService);
  private readonly entryData = inject(EntryDataService);
  private readonly localDay = inject(LocalDayService);
  private readonly snapshot = signal<{
    day: string;
    categories: Category[];
    entries: Entry[];
  } | null>(null);
  private loadRequest = 0;

  protected readonly showMascot = inject(MascotService).visible;
  protected readonly today = this.localDay.today;
  protected readonly alertsOnly = signal(false);
  protected readonly displayedDay = computed(() => this.snapshot()?.day ?? this.today());
  protected readonly hasData = computed(() => this.snapshot() !== null);
  protected readonly addingToId = signal<string | null>(null);
  protected readonly quickEntryPending = signal(false);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly quickEntryError = signal<{ categoryId: string; message: string } | null>(null);
  protected readonly entryFeedback = signal<
    { kind: 'quick'; entry: QuantityEntry } | { kind: 'saved' | 'undone'; entry: Entry } | null
  >(null);

  private readonly entriesByCategoryAndDay = computed(() => {
    const byCategory = new Map<string, Entry[]>();
    for (const entry of this.snapshot()?.entries ?? []) {
      const entries = byCategory.get(entry.categoryId);
      if (entries) entries.push(entry);
      else byCategory.set(entry.categoryId, [entry]);
    }
    return new Map(
      Array.from(
        byCategory,
        ([categoryId, entries]) => [categoryId, groupEntriesByDay(entries)] as const,
      ),
    );
  });

  protected readonly items = computed(() => {
    const snapshot = this.snapshot();
    if (!snapshot) return [];

    const { day } = snapshot;
    const byCategory = this.entriesByCategoryAndDay();
    return this.orderedCategories().map((category) => {
      const entriesByDay = byCategory.get(category.id) ?? new Map<string, readonly Entry[]>();
      const progress = getCategoryProgress(category, entriesByDay, day);
      const periodTotal = { type: progress.type, unit: progress.unit, amount: progress.consumed };
      const daily = category.period === 'daily';
      let todayTotals: EntryTotal[] = [];
      if (daily || category.showToday) {
        todayTotals = sumEntryAmounts(entriesByDay.get(day) ?? []);
        if (!todayTotals.length) todayTotals.push({ ...periodTotal, amount: 0 });
      }
      return {
        category,
        progress,
        metrics: evaluateCategoryLimit(progress),
        totals: daily ? todayTotals : [periodTotal],
        extraToday: daily ? [] : todayTotals,
      };
    });
  });

  protected readonly alerts = computed(() =>
    this.items().filter((item) => item.metrics.status !== 'normal'),
  );
  protected readonly visibleItems = computed(() =>
    this.alertsOnly() ? this.alerts() : this.items(),
  );

  protected moveCategory({ from, to }: { from: number; to: number }): void {
    const visible = this.visibleItems().map((item) => item.category);
    const moved = visible[from];
    if (!moved || !visible[to] || from === to) return;
    const ids = new Set(visible.map((item) => item.id));
    visible.splice(from, 1);
    visible.splice(to, 0, moved);
    // En Avisos, conservar las posiciones de las categorías ocultas.
    let index = 0;
    const next = this.orderedCategories().map((category) =>
      ids.has(category.id) ? visible[index++]! : category,
    );
    this.orderError.set(!this.order.save(next));
  }

  constructor() {
    this.localDay.refresh();
    effect(() => {
      const day = this.today();
      untracked(() => void this.load(day));
    });
  }

  protected async load(day = this.today()): Promise<void> {
    const request = ++this.loadRequest;
    this.loading.set(true);
    this.error.set('');
    try {
      const categories = await this.categoryData.listActive();
      const entries = await this.entryData.listForCurrentPeriods(categories, day);
      if (request === this.loadRequest && day === this.today()) {
        this.snapshot.set({ day, categories, entries });
      }
    } catch {
      if (request === this.loadRequest && day === this.today()) {
        this.error.set(
          this.hasData()
            ? 'No se pudieron actualizar los registros. Se muestran los últimos datos disponibles.'
            : 'No se pudieron cargar las categorías y los registros.',
        );
      }
    } finally {
      if (request === this.loadRequest) this.loading.set(false);
    }
  }

  protected startEntry(category: Category): void {
    if (this.entryFeedback()?.kind !== 'quick') this.entryFeedback.set(null);
    this.quickEntryError.set(null);
    this.addingToId.set(category.id);
  }

  protected async addOne(category: QuantityCategory): Promise<void> {
    if (this.quickEntryPending() || this.addingToId()) return;

    this.quickEntryPending.set(true);
    this.quickEntryError.set(null);
    try {
      const entry = await this.entryData.create(
        category.id,
        {
          date: this.localDay.refresh(),
          amount: 1,
          note: '',
        },
        'quantity',
      );
      this.entrySaved(entry, true);
    } catch (error) {
      this.quickEntryError.set({
        categoryId: category.id,
        message: error instanceof Error ? error.message : 'No se pudo guardar el registro.',
      });
    } finally {
      this.quickEntryPending.set(false);
    }
  }

  protected entrySaved(entry: Entry, quick = false): void {
    this.localDay.refresh();
    this.updateEntry(entry.id, entry);
    this.addingToId.set(null);
    this.entryFeedback.set(
      quick && entry.type === 'quantity' ? { kind: 'quick', entry } : { kind: 'saved', entry },
    );
  }

  protected async undoQuickEntry(event: Event): Promise<void> {
    const feedback = this.entryFeedback();
    if (this.quickEntryPending() || this.addingToId() || feedback?.kind !== 'quick') return;

    const entry = feedback.entry;
    const trigger = event.currentTarget;
    this.quickEntryPending.set(true);
    this.quickEntryError.set(null);
    try {
      const result = await this.entryData.undoQuickEntry(entry);
      this.localDay.refresh();
      if (trigger instanceof HTMLElement && trigger.contains(this.document.activeElement)) {
        this.document
          .getElementById(`quick-add-${entry.categoryId}`)
          ?.querySelector('button')
          ?.focus({ preventScroll: true });
      }

      if (result.status === 'changed') {
        this.updateEntry(entry.id, result.entry);
        this.entryFeedback.set(null);
        this.quickEntryError.set({
          categoryId: entry.categoryId,
          message: 'El registro cambió en otra pestaña. Se ha conservado la versión actual.',
        });
      } else {
        this.updateEntry(entry.id);
        this.entryFeedback.set({ kind: 'undone', entry });
      }
    } catch {
      this.quickEntryError.set({
        categoryId: entry.categoryId,
        message: 'No se pudo deshacer el registro. Inténtalo de nuevo.',
      });
    } finally {
      this.quickEntryPending.set(false);
    }
  }

  private updateEntry(id: string, entry?: Entry): void {
    this.snapshot.update((snapshot) => {
      if (!snapshot) return null;

      const entries = snapshot.entries.filter((current) => current.id !== id);
      const category = snapshot.categories.find(({ id }) => id === entry?.categoryId);
      if (
        entry &&
        category &&
        getEntryCalendarPeriod(entry, category.period) ===
          getCalendarPeriodKey(snapshot.day, category.period)
      ) {
        entries.push(entry);
      }
      return { ...snapshot, entries };
    });

    // Una lectura anterior al guardado puede acabar después y devolver una copia obsoleta.
    if (this.loading()) void this.load();
  }
}
