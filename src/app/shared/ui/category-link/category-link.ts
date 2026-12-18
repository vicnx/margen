import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChevronRight } from '@lucide/angular';

import { Category } from '../../../core/models/category-data.model';

@Component({
  selector: 'app-category-link',
  imports: [RouterLink, LucideChevronRight],
  templateUrl: './category-link.html',
  styleUrl: './category-link.css',
})
export class CategoryLink {
  readonly category = input.required<Category>();
  readonly fromDashboard = input(false);
}
