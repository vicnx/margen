import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucidePencil, LucideArchive } from '@lucide/angular';

import { Category, CategoryDefinition } from '../../core/models/category-data.model';
import { CategoryType, PERIOD_LABELS, PeriodType } from '../../core/models/category.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { toMinorUnits } from '../../core/utils/money';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, RouterLink, PageHeader, Card, Button, EntryAmountPipe, LucidePlus, LucidePencil, LucideArchive],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {
  private readonly categoryData = inject(CategoryDataService);

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly periodLabels = PERIOD_LABELS;
  protected readonly iconOptions = ['🍽️', '🚬', '🛒', '🏠', '🚗', '☕', '💊', '🎮', '✈️', '🐾'] as const;
  protected editingId: string | null = null;

  protected type: CategoryType = 'monetary';
  protected name = '';
  protected period: PeriodType = 'monthly';
  protected limit: number | null = null;
  protected currency = 'EUR';
  protected unit = '';
  protected icon: string = this.iconOptions[0];

  async ngOnInit(): Promise<void> {
    await this.loadCategories();
  }

  protected async saveCategory(): Promise<void> {
    if (this.saving()) return;

    this.error.set('');
    this.success.set('');
    const limit = this.limit;
    if (limit === null || !Number.isFinite(limit) || limit < 0) {
      this.error.set('Indica un límite válido o escribe 0 si no quieres establecerlo.');
      return;
    }

    this.saving.set(true);
    try {
      const common = { name: this.name, period: this.period, icon: this.icon };
      const definition: CategoryDefinition = this.type === 'monetary'
        ? { ...common, type: 'monetary', currency: this.currency, limitMinorUnits: toMinorUnits(limit) }
        : { ...common, type: 'quantity', unit: this.unit, limit };

      if (this.editingId) {
        await this.categoryData.update(this.editingId, definition);
        this.success.set('Categoría actualizada.');
      } else {
        await this.categoryData.create(definition);
        this.success.set('Categoría creada.');
      }
      this.resetForm();
      await this.loadCategories();
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo guardar la categoría.');
    } finally {
      this.saving.set(false);
    }
  }

  protected editCategory(category: Category): void {
    this.editingId = category.id;
    this.type = category.type;
    this.name = category.name;
    this.period = category.period;
    this.limit = category.type === 'monetary' ? category.limitMinorUnits / 100 : category.limit;
    this.currency = category.type === 'monetary' ? category.currency : 'EUR';
    this.unit = category.type === 'quantity' ? category.unit : '';
    this.icon = category.icon ?? this.iconOptions[0];
    this.error.set('');
    this.success.set('');
    globalThis.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelEdit(): void {
    this.resetForm();
    this.error.set('');
  }

  protected async archiveCategory(category: Category): Promise<void> {
    if (!globalThis.confirm(`¿Archivar “${category.name}”? Se conservarán sus registros anteriores.`)) return;
    try {
      await this.categoryData.archive(category.id);
      this.success.set('Categoría archivada.');
      await this.loadCategories();
      if (this.editingId === category.id) this.resetForm();
    } catch {
      this.error.set('No se pudo archivar la categoría.');
    }
  }

  private resetForm(): void {
    this.editingId = null;
    this.name = '';
    this.limit = null;
    this.currency = 'EUR';
    this.unit = '';
    this.type = 'monetary';
    this.period = 'monthly';
    this.icon = this.iconOptions[0];
  }

  private async loadCategories(): Promise<void> {
    try {
      this.categories.set((await this.categoryData.listActive()));
    } catch {
      this.error.set('No se pudieron cargar las categorías.');
    } finally {
      this.loading.set(false);
    }
  }
}
