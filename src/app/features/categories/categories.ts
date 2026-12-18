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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import { Category } from '../../core/models/category-data.model';
import { PERIOD_LABELS } from '../../core/models/category.model';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { CategoryLink } from '../../shared/ui/category-link/category-link';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { LoadError } from '../../shared/ui/load-error/load-error';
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
    CategoryLink,
    EmptyState,
    LoadError,
    Button,
    ConfirmationBadge,
    EntryAmountPipe,
    LucideDynamicIcon,
  ],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {
  protected readonly icons = icons;

  private readonly router = inject(Router);
  private readonly requestedType = inject(ActivatedRoute).snapshot.queryParamMap.get('first');
  protected readonly firstType = computed(() => {
    const type = this.requestedType;
    return !this.categories().length && (type === 'monetary' || type === 'quantity') ? type : null;
  });

  private readonly categoryData = inject(CategoryDataService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly editor = signal<Category | 'new' | null>(null);
  protected readonly listError = signal('');
  protected readonly notice = signal<ConfirmationNotice | null>(null);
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
    this.notice.set(null);
    this.editor.set(category ?? 'new');
    this.focusResult('category-form-title');
  }

  protected closeEditor(): void {
    const editor = this.editor();
    this.editor.set(null);
    this.focusResult(editor && editor !== 'new' ? 'category-edit-' + editor.id : 'category-new');
  }

  protected async categorySaved(saved: Category): Promise<void> {
    if (this.firstType() && !this.destroyRef.destroyed) {
      if (await this.router.navigateByUrl('/dashboard', { replaceUrl: true })) return;
    }
    const creating = this.editor() === 'new';
    this.editor.set(null);
    await this.loadCategories();
    this.notice.set({
      message: (creating ? 'Creada' : 'Actualizada') + ' · ' + saved.name,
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
      this.notice.set({ message: `Se archivó «${category.name}»` });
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
