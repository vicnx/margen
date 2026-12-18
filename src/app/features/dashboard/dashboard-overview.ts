import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChevronRight } from '@lucide/angular';

import { Category, QuantityCategory } from '../../core/models/category-data.model';
import { EntryTotal } from '../../core/models/entry.model';
import { Button } from '../../shared/ui/button/button';
import { DashboardTotal } from './dashboard-total';

@Component({
  selector: 'app-dashboard-overview',
  imports: [RouterLink, LucideChevronRight, Button, DashboardTotal],
  templateUrl: './dashboard-overview.html',
  styleUrl: './dashboard-overview.css',
})
export class DashboardOverview {
  readonly category = input.required<Category>();
  readonly totals = input.required<readonly EntryTotal[]>();
  readonly extraToday = input.required<readonly EntryTotal[]>();
  readonly editing = input(false);
  readonly busy = input(false);
  readonly quickPending = input(false);
  readonly addOne = output<QuantityCategory>();
  readonly startEntry = output<void>();
}
