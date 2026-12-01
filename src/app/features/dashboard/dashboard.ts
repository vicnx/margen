import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideArrowRight,
  LucideClock,
  LucideLayers,
} from '@lucide/angular';

import { STATUS_LABELS, evaluateCategoryLimit } from '../../core/models/category.model';
import { Category } from '../../core/models/category-data.model';
import { Entry } from '../../core/models/entry.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { getCategoryProgress } from '../../core/utils/category-progress';
import { getPeriodKey } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ProgressBar } from '../../shared/ui/progress-bar/progress-bar';
import { EntryForm } from '../entries/entry-form';

@Component({
  selector: 'app-dashboard',
  imports: [
    PageHeader,
    CurrencyPipe,
    DecimalPipe,
    NgTemplateOutlet,
    Card,
    Button,
    ProgressBar,
    EntryForm,
    LucideLayers,
    LucideClock,
    LucideArrowRight,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly router = inject(Router);
  private readonly categoryData = inject(CategoryDataService);
  private readonly entryData = inject(EntryDataService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly categories = signal<Category[]>([]);
  private readonly entries = signal<Entry[]>([]);
  private readonly now = signal(new Date());
  protected readonly addingToId = signal<string | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly activePeriodLabels = {
    daily: 'Hoy',
    weekly: 'Esta semana',
    monthly: 'Este mes',
  };
  protected readonly statusLabels = STATUS_LABELS;

  protected readonly items = computed(() => {
    const entriesByCategory = new Map<string, Entry[]>();
    for (const entry of this.entries()) {
      const entries = entriesByCategory.get(entry.categoryId);
      if (entries) entries.push(entry);
      else entriesByCategory.set(entry.categoryId, [entry]);
    }
    const now = this.now();
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const periodKeys = {
      daily: getPeriodKey(now, 'daily', timeZone),
      weekly: getPeriodKey(now, 'weekly', timeZone),
      monthly: getPeriodKey(now, 'monthly', timeZone),
    };
    return this.categories().map((category) => {
      const progress = getCategoryProgress(
        category, entriesByCategory.get(category.id) ?? [], periodKeys[category.period],
      );
      return { category, progress, metrics: evaluateCategoryLimit(progress) };
    });
  });

  async ngOnInit(): Promise<void> {
    const timer = globalThis.setInterval(() => this.now.set(new Date()), 60_000);
    this.destroyRef.onDestroy(() => globalThis.clearInterval(timer));
    await this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const categories = await this.categoryData.listActive();
      const entries = await this.entryData.listForCategories(categories.map((category) => category.id));
      this.entries.set(entries);
      this.categories.set(categories);
      this.now.set(new Date());
    } catch {
      this.error.set('No se pudo actualizar el panel.');
    } finally {
      this.loading.set(false);
    }
  }

  protected startEntry(category: Category): void {
    this.success.set('');
    this.addingToId.set(category.id);
  }

  protected async entrySaved(): Promise<void> {
    this.addingToId.set(null);
    this.success.set('Registro guardado.');
    await this.load();
  }

  protected navigateTo(path: string): void {
    void this.router.navigate([path]);
  }
}
