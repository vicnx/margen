import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucidePlus, LucidePencil, LucideArchive } from '@lucide/angular';

import { Category, CategoryDefinition } from '../../core/models/category-data.model';
import { PERIOD_LABELS, PeriodType } from '../../core/models/category.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, PageHeader, Card, Button, LucidePlus, LucidePencil, LucideArchive],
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

  protected type: 'monetary' | 'quantity' = 'monetary';
  protected name = '';
  protected period: PeriodType = 'monthly';
  protected limit = '';
  protected unit = '';
  protected icon: string = this.iconOptions[0];

  async ngOnInit(): Promise<void> {
    await this.loadCategories();
  }

  protected async saveCategory(): Promise<void> {
    this.error.set('');
    this.success.set('');
    const parsedLimit = Number(this.limit);
    if (!this.name.trim() || !Number.isFinite(parsedLimit) || parsedLimit < 0) {
      this.error.set('Indica un nombre y un límite igual o mayor que cero.');
      return;
    }
    if (this.type === 'quantity' && !this.unit.trim()) {
      this.error.set('Indica la unidad de medida.');
      return;
    }

    const definition: CategoryDefinition = this.type === 'monetary'
      ? { name: this.name, type: 'monetary', period: this.period, currency: 'EUR', limitMinorUnits: Math.round(parsedLimit * 100), icon: this.icon }
      : { name: this.name, type: 'quantity', period: this.period, unit: this.unit, limit: parsedLimit, icon: this.icon };

    this.saving.set(true);
    try {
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
    this.limit = category.type === 'monetary'
      ? String(category.limitMinorUnits / 100)
      : String(category.limit);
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

  protected formatLimit(category: Category): string {
    if (category.type === 'monetary') {
      return category.limitMinorUnits === 0 ? 'Sin límite' : `Límite: ${(category.limitMinorUnits / 100).toFixed(2)} €`;
    }
    return category.limit === 0 ? 'Sin límite' : `Límite: ${category.limit} ${category.unit}`;
  }

  private resetForm(): void {
    this.editingId = null;
    this.name = '';
    this.limit = '';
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
