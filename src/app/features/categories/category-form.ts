import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import {
  CATEGORY_NAME_MAX,
  CATEGORY_UNIT_MAX,
  Category,
  CategoryDefinition,
  CategoryDraft,
} from '../../core/models/category-data.model';
import { CategoryType } from '../../core/models/category.model';
import { FieldValidationError, FormField } from '../../core/models/field-error.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { toMinorUnits } from '../../core/utils/money';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { CategoryIconPicker, DEFAULT_CATEGORY_ICON } from './category-icon-picker';

@Component({
  selector: 'app-category-form',
  imports: [FormsModule, Button, Card, LucideDynamicIcon, CategoryIconPicker],
  templateUrl: './category-form.html',
  styleUrl: './category-form.css',
})
export class CategoryForm implements OnInit {
  protected readonly icons = icons;

  private readonly categoryData = inject(CategoryDataService);
  readonly category = input<Category | null>(null);
  readonly firstType = input<CategoryType | null>(null);
  readonly canCancel = input(false);
  readonly saved = output<Category>();
  readonly cancelled = output<void>();
  protected readonly submitLabel = computed(() => {
    if (this.category()) return 'Guardar cambios';
    return this.firstType() ? 'Crear y volver a Inicio' : 'Crear categoría';
  });
  protected readonly saving = signal(false);
  protected readonly formError = signal('');
  protected readonly fieldError = signal<FieldValidationError | null>(null);
  protected readonly nameMax = CATEGORY_NAME_MAX;
  protected readonly unitMax = CATEGORY_UNIT_MAX;

  protected draft = this.emptyDraft();

  ngOnInit(): void {
    const category = this.category();
    if (!category) {
      const first = this.firstType();
      if (first) {
        this.draft.type = first;
        this.draft.limit = 0;
        this.draft.icon = first === 'quantity' ? '☕' : '🛒';
      }
      return;
    }
    this.draft = {
      type: category.type,
      name: category.name,
      period: category.period,
      showToday: category.showToday ?? false,
      limit: category.type === 'monetary' ? category.limitMinorUnits / 100 : category.limit,
      currency: category.type === 'monetary' ? category.currency : 'EUR',
      unit: category.type === 'quantity' ? category.unit : '',
      icon: category.icon ?? DEFAULT_CATEGORY_ICON,
    };
  }

  protected async saveCategory(): Promise<void> {
    if (this.saving()) return;

    this.formError.set('');
    this.fieldError.set(null);
    this.saving.set(true);
    try {
      const { name, period, icon, type, currency, unit, limit } = this.draft;
      if (limit === null || !Number.isFinite(limit) || limit < 0) {
        throw new FieldValidationError(
          'limit',
          'Indica un límite válido o escribe 0 si no quieres establecerlo.',
        );
      }

      const common = { name, period, icon, showToday: period !== 'daily' && this.draft.showToday };
      const definition: CategoryDefinition =
        type === 'monetary'
          ? { ...common, type, currency, limitMinorUnits: toMinorUnits(limit, 'limit') }
          : { ...common, type, unit, limit };
      const editingId = this.category()?.id;
      const saved = editingId
        ? await this.categoryData.update(editingId, definition)
        : await this.categoryData.create(definition);

      this.saved.emit(saved);
    } catch (error) {
      if (error instanceof FieldValidationError) {
        this.fieldError.set(error);
      } else {
        this.formError.set(
          error instanceof Error ? error.message : 'No se pudo guardar la categoría.',
        );
      }
    } finally {
      this.saving.set(false);
    }
  }

  protected clearFieldError(field: FormField): void {
    if (this.fieldError()?.field === field) this.fieldError.set(null);
  }

  private emptyDraft(): CategoryDraft {
    return {
      name: '',
      limit: null,
      currency: 'EUR',
      unit: '',
      type: 'monetary',
      period: 'monthly',
      showToday: false,
      icon: DEFAULT_CATEGORY_ICON,
    };
  }
}
