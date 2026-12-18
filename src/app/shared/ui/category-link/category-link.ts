import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../../core/models/icons';
import { Category } from '../../../core/models/category-data.model';

@Component({
  selector: 'app-category-link',
  imports: [RouterLink, LucideDynamicIcon],
  templateUrl: './category-link.html',
  styleUrl: './category-link.css',
})
export class CategoryLink {
  protected readonly icons = icons;

  readonly category = input.required<Category>();
  readonly fromDashboard = input(false);
}
