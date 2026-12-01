import { Component, computed, input } from '@angular/core';

import { CardPadding } from '../../../core/models/ui.model';

@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card {
  readonly padding = input<CardPadding>('md');
  readonly elevated = input(false);
  readonly interactive = input(false);

  protected readonly containerClasses = computed(() => {
    const paddingMap: Record<CardPadding, string> = {
      none: '',
      sm: 'p-4',
      md: 'p-5 sm:p-6',
      lg: 'p-6 sm:p-7',
    };

    const surface = this.elevated()
      ? 'bg-[var(--bg-surface-elevated)]'
      : 'bg-[var(--bg-surface)]';

    const interaction = this.interactive()
      ? 'transition-colors duration-150 hover:border-[var(--border-strong)]'
      : '';

    return [
      'h-full rounded-2xl border border-[var(--border-subtle)]',
      surface,
      paddingMap[this.padding()],
      interaction,
    ]
      .filter(Boolean)
      .join(' ');
  });
}
