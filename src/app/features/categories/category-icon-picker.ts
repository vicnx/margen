import { Component, input, model, signal } from '@angular/core';

export const DEFAULT_CATEGORY_ICON = '🍽️';

@Component({
  selector: 'app-category-icon-picker',
  templateUrl: './category-icon-picker.html',
  styleUrl: './category-icon-picker.css',
})
export class CategoryIconPicker {
  readonly icon = model.required<string>();
  readonly compact = input(false);
  protected readonly expanded = signal(false);
  protected readonly iconOptions = [
    DEFAULT_CATEGORY_ICON,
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

  protected select(option: string): void {
    this.icon.set(option);
    this.expanded.set(false);
  }
}
