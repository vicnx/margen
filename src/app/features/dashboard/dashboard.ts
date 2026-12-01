import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideArrowRight,
  LucideClock,
  LucideLayers,
} from '@lucide/angular';

import { PERIOD_LABELS } from '../../core/models/category.model';
import { Category } from '../../core/models/category-data.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-dashboard',
  imports: [
    PageHeader,
    DecimalPipe,
    Card,
    Button,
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
  protected readonly categories = signal<Category[]>([]);
  protected readonly periodLabels = PERIOD_LABELS;

  async ngOnInit(): Promise<void> {
    this.categories.set(await this.categoryData.listActive());
  }

  protected navigateTo(path: string): void {
    void this.router.navigate([path]);
  }
}
