import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  Injector,
  OnInit,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucidePencil, LucideArchive } from '@lucide/angular';

import {
  CATEGORY_NAME_MAX,
  CATEGORY_UNIT_MAX,
  Category,
  CategoryDefinition,
  CategoryDraft,
} from '../../core/models/category-data.model';
import { PERIOD_LABELS } from '../../core/models/category.model';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { FieldValidationError, FormField } from '../../core/models/field-error.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { toMinorUnits } from '../../core/utils/money';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-categories',
  imports: [
    FormsModule,
    RouterLink,
    PageHeader,
    Card,
    Button,
    ConfirmationBadge,
    EntryAmountPipe,
    LucidePlus,
    LucidePencil,
    LucideArchive,
  ],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {
  private readonly categoryData = inject(CategoryDataService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly listError = signal('');
  protected readonly formError = signal('');
  protected readonly fieldError = signal<FieldValidationError | null>(null);
  protected readonly categoryNotice = signal<{ id: string; notice: ConfirmationNotice } | null>(
    null,
  );
  protected readonly archivedNotice = signal<ConfirmationNotice | null>(null);
  protected readonly archiveTargetId = signal<string | null>(null);
  protected readonly archiving = signal(false);
  protected readonly archiveError = signal('');
  protected readonly busy = computed(() => this.loading() || this.saving() || this.archiving());
  protected readonly periodLabels = PERIOD_LABELS;
  protected readonly nameMax = CATEGORY_NAME_MAX;
  protected readonly unitMax = CATEGORY_UNIT_MAX;
  protected readonly iconOptions = [
    '🍽️',
    '🚬',
    '🛒',
    '🏠',
    '🚗',
    '☕',
    '💊',
    '🎮',
    '✈️',
    '🐾',
  ] as const;
  protected editingId: string | null = null;

  protected draft = this.emptyDraft();

  async ngOnInit(): Promise<void> {
    await this.loadCategories();
  }

  protected async saveCategory(): Promise<void> {
    if (this.busy()) return;

    this.formError.set('');
    this.fieldError.set(null);
    this.archiveTargetId.set(null);
    this.categoryNotice.set(null);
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
      const editingId = this.editingId;
      const saved = editingId
        ? await this.categoryData.update(editingId, definition)
        : await this.categoryData.create(definition);
      this.resetForm();
      await this.loadCategories();
      this.categoryNotice.set({
        id: saved.id,
        notice: {
          message: editingId ? 'Actualizada' : 'Creada',
          announcement: editingId
            ? `Categoría ${saved.name} actualizada.`
            : `Categoría ${saved.name} creada.`,
        },
      });
      this.focusResult(`category-link-${saved.id}`);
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

  protected editCategory(category: Category): void {
    if (this.busy()) return;

    this.editingId = category.id;
    this.draft = {
      type: category.type,
      name: category.name,
      period: category.period,
      showToday: category.showToday ?? false,
      limit: category.type === 'monetary' ? category.limitMinorUnits / 100 : category.limit,
      currency: category.type === 'monetary' ? category.currency : 'EUR',
      unit: category.type === 'quantity' ? category.unit : '',
      icon: category.icon ?? this.iconOptions[0],
    };
    this.fieldError.set(null);
    this.formError.set('');
    this.categoryNotice.set(null);
    this.archiveTargetId.set(null);
    globalThis.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelEdit(): void {
    this.resetForm();
  }

  protected clearFieldError(field: FormField): void {
    if (this.fieldError()?.field === field) this.fieldError.set(null);
  }

  protected toggleArchive(category: Category): void {
    if (this.busy()) return;
    const closing = this.archiveTargetId() === category.id;
    this.archiveError.set('');
    this.archiveTargetId.set(closing ? null : category.id);
    if (closing) this.focusResult(`archive-trigger-${category.id}`);
  }

  protected async archiveCategory(category: Category): Promise<void> {
    if (this.busy() || this.archiveTargetId() !== category.id) return;

    this.archiving.set(true);
    this.archiveError.set('');
    try {
      await this.categoryData.archive(category.id);
      this.archiveTargetId.set(null);
      if (this.editingId === category.id) this.cancelEdit();
      await this.loadCategories();
      this.archivedNotice.set({ message: `Se archivó «${category.name}»` });
      this.focusResult('category-list-title');
    } catch {
      this.archiveError.set('No se pudo archivar la categoría.');
    } finally {
      this.archiving.set(false);
    }
  }

  private resetForm(): void {
    this.editingId = null;
    this.draft = this.emptyDraft();
    this.formError.set('');
    this.fieldError.set(null);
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
      icon: this.iconOptions[0],
    };
  }

  private focusResult(id: string): void {
    if (this.destroyRef.destroyed) return;
    afterNextRender(
      () => {
        const target = this.document.getElementById(id);
        (target?.querySelector('button') ?? target)?.focus();
      },
      { injector: this.injector },
    );
  }

  protected async loadCategories(): Promise<void> {
    this.loading.set(true);
    this.listError.set('');
    try {
      this.categories.set(await this.categoryData.listActive());
    } catch {
      this.listError.set('No se pudieron cargar las categorías.');
    } finally {
      this.loading.set(false);
    }
  }
}
