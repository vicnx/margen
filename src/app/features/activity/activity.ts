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

import { Category } from '../../core/models/category-data.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { Entry } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { getEntryDay, groupEntriesByDay, summarizeEntryDays } from '../../core/utils/entry-history';
import { getCalendarPeriodStart } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { EntryConfirmation } from '../../shared/ui/entry-confirmation/entry-confirmation';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { EntryDayHeader } from '../entries/entry-day-header';
import { EntryForm } from '../entries/entry-form';
import { ActivityPosition } from './activity-position';
import { MonthSelector } from './month-selector';
import { MovementRow } from './movement-row';

const PAGE_SIZE = 30;

@Component({
  selector: 'app-activity',
  imports: [
    MonthSelector,
    EntryDayHeader,
    RouterLink,
    PageHeader,
    Card,
    EmptyState,
    LoadError,
    Button,
    ConfirmationBadge,
    EntryConfirmation,
    EntryForm,
    MovementRow,
  ],
  templateUrl: './activity.html',
  styleUrl: './activity.css',
})
export class Activity implements OnInit {
  private readonly categoryData = inject(CategoryDataService);
  private readonly entryData = inject(EntryDataService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly editor = viewChild(EntryForm);

  private readonly position = inject(ActivityPosition);
  private readonly routerReady = signal(false);
  private readonly today = inject(LocalDayService).today;
  private readonly locale = inject(LOCALE_ID);
  protected readonly currentMonth = computed(() => getCalendarPeriodStart(this.today(), 'monthly'));
  protected readonly month = signal(this.position.month ?? this.currentMonth());
  protected readonly limit = signal(this.position.limit ?? PAGE_SIZE);
  protected readonly categories = signal<ReadonlyMap<string, Category>>(new Map());
  protected readonly entries = signal<Entry[] | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly correctedEntry = signal<Entry | null>(null);
  protected readonly editingId = signal<string | null>(null);

  protected readonly rowsLocked = computed(
    () => this.loading() || this.editor()?.saving() === true,
  );
  private readonly days = computed(() =>
    summarizeEntryDays(groupEntriesByDay(this.entries() ?? [])),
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

  protected readonly correctionOutsidePage = computed(() => {
    const corrected = this.correctedEntry();
    if (!corrected) return null;
    const day = getEntryDay(corrected);
    if (getCalendarPeriodStart(day, 'monthly') !== this.month()) {
      const month = formatDate(day, "MMMM 'de' y", this.locale);
      return { message: 'Registro corregido. Ahora está en ' + month + '.' };
    }
    const visible = this.visibleDays().some((group) =>
      group.entries.some((entry) => entry.id === corrected.id),
    );
    return visible
      ? null
      : { message: 'Registro corregido. Pulsa «Cargar más» para ver su nueva fecha.' };
  });

  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationStart) this.position.remember(this.month(), this.limit());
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
    this.correctedEntry.set(null);
    this.limit.set(PAGE_SIZE);
    void this.load();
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
    this.editingId.set(entry.id);
  }

  protected cancelCorrection(id: string): void {
    this.editingId.set(null);
    this.focusMovement(id);
  }

  private focusMovement(id: string): void {
    afterNextRender(
      () => {
        const row = this.document.getElementById('movement-' + id);
        row?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  protected async correctionSaved(entry: Entry): Promise<void> {
    const inMonth = getCalendarPeriodStart(getEntryDay(entry), 'monthly') === this.month();
    this.entries.update((entries) => {
      if (!entries) return null;
      return inMonth
        ? mergeEntries(entries, [entry])
        : entries.filter((row) => row.id !== entry.id);
    });
    this.editingId.set(null);
    this.correctedEntry.set(entry);
    await this.load();
    this.focusMovement(entry.id);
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
