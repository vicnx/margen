import { DatePipe, DOCUMENT } from '@angular/common';
import {
  Component,
  Injector,
  OnInit,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { Category } from '../../core/models/category-data.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { Entry, EntryPageCursor } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { getEntryDay } from '../../core/utils/entry-history';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { EntryConfirmation } from '../../shared/ui/entry-confirmation/entry-confirmation';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { EntryForm } from '../entries/entry-form';
import { MovementRow } from './movement-row';

const PAGE_SIZE = 30;

@Component({
  selector: 'app-activity',
  imports: [
    DatePipe,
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

  protected readonly relativeDays = inject(LocalDayService).relativeDays;
  protected readonly categories = signal<ReadonlyMap<string, Category>>(new Map());
  protected readonly entries = signal<Entry[] | null>(null);
  protected readonly loading = signal<'refresh' | 'more' | null>(null);
  protected readonly error = signal('');
  protected readonly moreError = signal(false);
  protected readonly nextCursor = signal<EntryPageCursor | null>(null);
  protected readonly correctedEntry = signal<Entry | null>(null);
  protected readonly editingId = signal<string | null>(null);

  protected readonly rowsLocked = computed(
    () => this.loading() !== null || this.editor()?.saving() === true,
  );

  // Solo agrupamos fechas contiguas para respetar el orden de paginación entre zonas horarias.
  protected readonly days = computed(() => {
    const groups: { day: string; entries: Entry[] }[] = [];
    for (const entry of this.entries() ?? []) {
      const day = getEntryDay(entry);
      const last = groups.at(-1);
      if (last?.day === day) last.entries.push(entry);
      else groups.push({ day, entries: [entry] });
    }
    return groups;
  });
  protected readonly correctionOutsidePage = computed(() => {
    const corrected = this.correctedEntry();
    return corrected && !this.entries()?.some(({ id }) => id === corrected.id)
      ? { message: 'Registro corregido. Su nueva fecha está entre los registros anteriores.' }
      : null;
  });

  ngOnInit(): void {
    void this.load();
    // Los movimientos se pueden consultar aunque no carguen los iconos.
    void this.categoryData
      .listById()
      .then((categories) => this.categories.set(categories))
      .catch(() => this.categories.set(new Map()));
  }

  protected async load(append = false): Promise<void> {
    if (this.loading() || this.editingId() !== null) return;

    const before = append ? this.nextCursor() : null;
    if (append && !before) return;

    this.loading.set(append ? 'more' : 'refresh');
    try {
      const size = append ? PAGE_SIZE : Math.max(PAGE_SIZE, this.entries()?.length ?? 0);
      const page = await this.entryData.listPage(size, before);
      if (append) {
        this.entries.update((current) => mergeEntries(current ?? [], page.entries));
      } else {
        this.entries.set(page.entries);
        this.error.set('');
      }
      this.nextCursor.set(page.nextCursor);
      this.moreError.set(false);
    } catch {
      if (append) {
        this.moreError.set(true);
      } else {
        this.error.set(
          this.entries() === null
            ? 'No se pudieron cargar los registros.'
            : 'No se pudieron actualizar los movimientos. Se muestran los últimos registros disponibles.',
        );
      }
    } finally {
      this.loading.set(null);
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
    this.entries.update((entries) => entries && mergeEntries(entries, [entry]));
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
