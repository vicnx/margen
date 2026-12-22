import { Component, computed, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';

import { ActivityFilter, ALL_MOVEMENTS } from '../../core/models/activity-filter.model';
import { Category } from '../../core/models/category-data.model';
import { CategoryType } from '../../core/models/category.model';
import { Entry } from '../../core/models/entry.model';
import { icons } from '../../core/models/icons';
import { Button } from '../../shared/ui/button/button';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { MonthSelector } from './month-selector';

@Component({
  selector: 'app-activity-header',
  imports: [Button, FormsModule, LucideDynamicIcon, MonthSelector, PageHeader],
  templateUrl: './activity-header.html',
  styleUrl: './activity-header.css',
})
export class ActivityHeader {
  readonly month = input.required<string>();
  readonly currentMonth = input.required<string>();
  readonly entries = input.required<readonly Entry[] | null>();
  readonly categories = input.required<ReadonlyMap<string, Category>>();
  readonly filters = input.required<ActivityFilter>();
  readonly count = input.required<number>();
  readonly disabled = input(false);
  readonly monthChange = output<string>();
  readonly filterChange = output<ActivityFilter>();

  protected readonly expanded = signal(false);
  protected readonly icons = icons;
  private readonly filterToggle = viewChild.required<Button>('filterToggle');
  protected readonly types = [
    { type: null, label: 'Todos' },
    { type: 'monetary', label: 'Gastos' },
    { type: 'quantity', label: 'Consumos' },
  ] as const;

  // Incluimos la selección aunque el mes de destino no tenga registros de esa categoría.
  protected readonly options = computed(() => {
    const names = new Map<string, string>();
    for (const entry of this.entries() ?? []) {
      if (!names.has(entry.categoryId)) names.set(entry.categoryId, entry.categoryNameSnapshot);
    }
    const selected = this.filters().categoryId;
    if (selected && !names.has(selected)) names.set(selected, 'Categoría seleccionada');

    const categories = this.categories();
    return Array.from(names, ([id, fallback]) => {
      const category = categories.get(id);
      const name = category?.name ?? fallback;
      const label = [category?.icon, name, category?.archived ? '(archivada)' : '']
        .filter(Boolean)
        .join(' ');
      return { id, name, label };
    }).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  });

  protected readonly summary = computed(() => {
    const { type, categoryId } = this.filters();
    if (!type && !categoryId) return '';
    const typeLabel = type && this.types.find((option) => option.type === type)?.label;
    const category = categoryId
      ? this.options().find((option) => option.id === categoryId)
      : undefined;
    return [typeLabel, category?.label].filter(Boolean).join(' · ');
  });

  protected clearFilters(): void {
    this.filterChange.emit(ALL_MOVEMENTS);
    this.filterToggle().focus();
  }

  protected selectType(type: CategoryType | null): void {
    this.filterChange.emit({ ...this.filters(), type });
  }

  protected selectCategory(categoryId: string): void {
    this.filterChange.emit({ ...this.filters(), categoryId });
  }
}
