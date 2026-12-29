import { DOCUMENT, formatDate } from '@angular/common';
import {
  Component,
  Injector,
  LOCALE_ID,
  OnInit,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, Scroll } from '@angular/router';

import { DateFormatService } from '../../core/services/date-format.service';
import { ActivityFilter } from '../../core/models/activity-filter.model';
import { Category } from '../../core/models/category-data.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { Entry, EntryRemovalResult } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import {
  getEntryDay,
  groupEntriesByDay,
  sumEntryAmounts,
  summarizeEntryDays,
} from '../../core/utils/entry-history';
import { getCalendarPeriodStart } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { EntryConfirmation } from '../../shared/ui/entry-confirmation/entry-confirmation';
import { EntryDayHeader } from '../entries/entry-day-header';
import { ActivityPosition } from './activity-position';
import { ActivityHeader } from './activity-header';
import { ActivityMonthSummary } from './activity-month-summary';
import { ActivityTrend } from './activity-trend';
import { filterActivityEntries } from './filter-activity-entries';
import { MovementEditor } from './movement-editor';
import { MovementRow } from './movement-row';

const PAGE_SIZE = 30;

@Component({
  selector: 'app-activity',
  imports: [
    ActivityHeader,
    ActivityMonthSummary,
    ActivityTrend,
    EntryDayHeader,
    RouterLink,
    Card,
    EmptyState,
    LoadError,
    Button,
    ConfirmationBadge,
    EntryConfirmation,
    MovementEditor,
    MovementRow,
  ],
  templateUrl: './activity.html',
  styleUrl: './activity.css',
})
export class Activity implements OnInit {
  protected readonly dates = inject(DateFormatService);
  private readonly categoryData = inject(CategoryDataService);
  private readonly entryData = inject(EntryDataService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly editor = viewChild(MovementEditor);

  private readonly position = inject(ActivityPosition);
  private readonly routerReady = signal(false);
  private readonly today = inject(LocalDayService).today;
  private readonly locale = inject(LOCALE_ID);
  protected readonly currentMonth = computed(() => getCalendarPeriodStart(this.today(), 'monthly'));
  protected readonly month = signal(this.position.month ?? this.currentMonth());
  protected readonly limit = signal(this.position.limit ?? PAGE_SIZE);
  protected readonly filters = signal(this.position.filters);
  protected readonly showTrend = signal(false);
  protected readonly categories = signal<ReadonlyMap<string, Category>>(new Map());
  protected readonly entries = signal<Entry[] | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly removalNotice = signal<ConfirmationNotice | null>(null);
  protected readonly correctedEntry = signal<Entry | null>(null);
  protected readonly editingId = signal<string | null>(null);

  protected readonly rowsLocked = computed(() => this.loading() || this.editor()?.busy() === true);
  protected readonly filteredEntries = computed(() => {
    const entries = this.entries();
    return entries ? filterActivityEntries(entries, this.filters()) : null;
  });
  protected readonly monthTotals = computed(() => sumEntryAmounts(this.filteredEntries() ?? []));

  private readonly days = computed(() =>
    summarizeEntryDays(groupEntriesByDay(this.filteredEntries() ?? [])),
  );

  // El límite afecta solo a las filas. Los totales siempre incluyen el día completo.
  protected readonly visibleDays = computed(() => {
    let remaining = this.limit();
    return this.days().flatMap((day) => {
      if (remaining <= 0) return [];
      const entries = day.entries.slice(0, remaining);
      remaining -= entries.length;
      return [{ day, entries }];
    });
  });

  private readonly visibleEntries = computed(() =>
    this.visibleDays().flatMap((group) => group.entries),
  );

  protected readonly correctionOutsidePage = computed(() => {
    const corrected = this.correctedEntry();
    if (!corrected) return null;
    const day = getEntryDay(corrected);
    if (getCalendarPeriodStart(day, 'monthly') !== this.month()) {
      const month = formatDate(day, this.dates.month(), this.locale);
      return { message: 'Registro corregido. Ahora está en ' + month + '.' };
    }
    const visible = this.visibleEntries().some((entry) => entry.id === corrected.id);
    return visible
      ? null
      : { message: 'Registro corregido. Pulsa «Cargar más» para ver su nueva fecha.' };
  });

  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationStart)
          this.position.remember(this.month(), this.limit(), this.filters());
        if (event instanceof Scroll) this.routerReady.set(true);
      });

    // Esperamos tanto al desplazamiento del router como a las filas leídas de IndexedDB.
    afterRenderEffect(() => {
      if (this.routerReady() && this.entries() !== null) this.position.restore(this.month());
    });
  }

  ngOnInit(): void {
    void this.load();
    // Los movimientos se pueden consultar aunque no carguen los iconos.
    void this.categoryData
      .listById()
      .then((categories) => this.categories.set(categories))
      .catch(() => this.categories.set(new Map()));
  }

  protected changeMonth(month: string): void {
    if (this.rowsLocked() || month === this.month()) return;
    this.month.set(month);
    this.entries.set(null);
    this.editingId.set(null);
    this.resetList();
    void this.load();
  }

  protected changeFilters(filters: ActivityFilter): void {
    if (this.rowsLocked()) return;
    const current = this.filters();
    if (current.type === filters.type && current.categoryId === filters.categoryId) return;
    this.filters.set(filters);
    this.resetList();
    const editing = this.editingId();
    if (editing && !this.visibleEntries().some((entry) => entry.id === editing)) {
      this.editingId.set(null);
    }
  }

  private resetList(): void {
    this.correctedEntry.set(null);
    this.removalNotice.set(null);
    this.limit.set(PAGE_SIZE);
  }

  protected showMore(): void {
    this.limit.update((limit) => limit + PAGE_SIZE);
  }

  protected async load(): Promise<void> {
    if (this.loading() || this.editingId() !== null) return;
    this.loading.set(true);
    this.error.set('');
    try {
      this.entries.set(await this.entryData.listForMonth(this.month()));
    } catch {
      this.error.set(
        this.entries() === null
          ? 'No se pudieron cargar los registros del mes.'
          : 'No se pudieron actualizar los movimientos. Se muestran los últimos registros disponibles.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  protected startCorrection(entry: Entry): void {
    if (this.rowsLocked()) return;

    this.correctedEntry.set(null);
    this.removalNotice.set(null);
    this.editingId.set(entry.id);
  }

  protected cancelCorrection(id: string): void {
    this.editingId.set(null);
    this.focusMovement(id);
  }

  private focusMovement(id?: string): void {
    afterNextRender(
      () => {
        const row = id ? this.document.getElementById('movement-' + id) : null;
        if (row) row.focus({ preventScroll: true });
        else this.document.querySelector<HTMLElement>('app-month-selector button')?.focus();
      },
      { injector: this.injector },
    );
  }

  protected async correctionSaved(entry: Entry): Promise<void> {
    this.replaceEntry(entry.id, entry);
    this.editingId.set(null);
    this.correctedEntry.set(entry);
    await this.load();
    this.focusMovement(entry.id);
  }

  protected async removalFinished(id: string, result: EntryRemovalResult): Promise<void> {
    const index = this.visibleEntries().findIndex((row) => row.id === id);
    const updated = result.status === 'changed' ? result.entry : null;
    this.replaceEntry(id, updated);
    this.editingId.set(null);
    this.removalNotice.set({
      message: updated
        ? 'El movimiento cambió en otra pestaña. Se ha conservado.'
        : 'Movimiento eliminado',
    });
    await this.load();
    const remaining = this.visibleEntries();
    this.focusMovement(updated?.id ?? remaining[index]?.id ?? remaining.at(-1)?.id);
  }

  // La vista refleja la escritura aunque falle la siguiente lectura.
  private replaceEntry(id: string, entry: Entry | null): void {
    this.entries.update((entries) => {
      if (!entries) return null;
      if (entry && getCalendarPeriodStart(getEntryDay(entry), 'monthly') === this.month()) {
        return mergeEntries(entries, [entry]);
      }
      return entries.filter((row) => row.id !== id);
    });
  }
}

function mergeEntries(current: readonly Entry[], incoming: readonly Entry[]): Entry[] {
  const byId = new Map(current.map((entry) => [entry.id, entry]));
  for (const entry of incoming) byId.set(entry.id, entry);
  return [...byId.values()].sort(
    (first, second) =>
      descending(first.occurredAt, second.occurredAt) || descending(first.id, second.id),
  );
}

function descending(first: string, second: string): number {
  return first === second ? 0 : first > second ? -1 : 1;
}
