import { Component, computed, input } from '@angular/core';

import { ButtonSize, ButtonVariant } from '../../../core/models/ui.model';

@Component({
  selector: 'app-button',
  host: {
    '[class.w-full]': 'fullWidth()',
  },
  templateUrl: './button.html',
  styleUrl: './button.css',
})
export class Button {
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
  readonly fullWidth = input(false);
  readonly ariaLabel = input('');

  protected readonly buttonClasses = computed(() => {
    const variantMap: Record<ButtonVariant, string> = {
      primary:
        'bg-[var(--accent-solid)] text-[var(--accent-contrast)] border border-transparent hover:brightness-110',
      secondary:
        'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]',
      ghost:
        'bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]',
    };

    const sizeMap: Record<ButtonSize, string> = {
      sm: 'min-h-9 px-3.5 py-1.5 text-sm rounded-xl gap-1.5',
      md: 'min-h-10 px-4 py-2 text-sm rounded-xl gap-2',
    };

    return [
      'inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-150 select-none cursor-pointer',
      'disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none',
      variantMap[this.variant()],
      sizeMap[this.size()],
      this.fullWidth() ? 'w-full' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
