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
import { RouterLink } from '@angular/router';
import { LucidePlus, LucidePencil, LucideArchive } from '@lucide/angular';

import { Category } from '../../core/models/category-data.model';
import { PERIOD_LABELS } from '../../core/models/category.model';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { EntryAmountPipe } from '../../shared/ui/entry-amount.pipe';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { CategoryForm } from './category-form';

@Component({
  selector: 'app-categories',
  imports: [
    CategoryForm,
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
  protected readonly editor = signal<Category | 'new' | null>(null);
  protected readonly listError = signal('');
  protected readonly categoryNotice = signal<{ id: string; notice: ConfirmationNotice } | null>(
    null,
  );
  protected readonly archivedNotice = signal<ConfirmationNotice | null>(null);
  protected readonly archiveTargetId = signal<string | null>(null);
  protected readonly archiving = signal(false);
  protected readonly archiveError = signal('');
  protected readonly busy = computed(() => this.loading() || this.archiving());
  protected readonly periodLabels = PERIOD_LABELS;

  async ngOnInit(): Promise<void> {
    await this.loadCategories();
  }

  protected openEditor(category?: Category): void {
    if (this.busy()) return;
    this.archiveTargetId.set(null);
    this.categoryNotice.set(null);
    this.editor.set(category ?? 'new');
    this.focusResult('category-form-title');
  }

  protected closeEditor(): void {
    const editor = this.editor();
    this.editor.set(null);
    this.focusResult(editor && editor !== 'new' ? 'category-edit-' + editor.id : 'category-new');
  }

  protected async categorySaved(saved: Category): Promise<void> {
    const creating = this.editor() === 'new';
    this.editor.set(null);
    await this.loadCategories();
    this.categoryNotice.set({
      id: saved.id,
      notice: {
        message: creating ? 'Creada' : 'Actualizada',
        announcement: 'Categoría ' + saved.name + (creating ? ' creada.' : ' actualizada.'),
      },
    });
    this.focusResult('category-link-' + saved.id);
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
      await this.loadCategories();
      this.archivedNotice.set({ message: `Se archivó «${category.name}»` });
      this.focusResult('category-list-title');
    } catch {
      this.archiveError.set('No se pudo archivar la categoría.');
    } finally {
      this.archiving.set(false);
    }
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
      const categories = await this.categoryData.listActive();
      this.categories.set(categories);
      if (!categories.length && !this.archiving()) this.editor.set('new');
    } catch {
      this.listError.set('No se pudieron cargar las categorías.');
    } finally {
      this.loading.set(false);
    }
  }
}
