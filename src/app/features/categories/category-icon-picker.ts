import { Component, computed, model } from '@angular/core';

import { Button } from '../../shared/ui/button/button';
import { CATEGORY_ICON_GROUPS } from './category-icons';

export const DEFAULT_CATEGORY_ICON = '🍽️';
const icons = CATEGORY_ICON_GROUPS.flatMap((group) => [...group.icons]);

@Component({
  selector: 'app-category-icon-picker',
  imports: [Button],
  templateUrl: './category-icon-picker.html',
  styleUrl: './category-icon-picker.css',
})
export class CategoryIconPicker {
  readonly icon = model.required<string>();
  protected readonly groups = CATEGORY_ICON_GROUPS;
  protected readonly selected = computed(() => icons.find((item) => item.emoji === this.icon()));
}
