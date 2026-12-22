import { Component, ElementRef, computed, input, viewChild } from '@angular/core';

import { ButtonSize, ButtonVariant } from '../../../core/models/ui.model';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-[var(--accent-solid)] text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]',
  secondary:
    'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]',
  danger:
    'border-[var(--status-exceeded)] text-[var(--status-exceeded-text)] hover:bg-[var(--bg-muted)]',
  ghost:
    'border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 gap-1.5 px-3.5 py-1.5',
  md: 'min-h-10 gap-2 px-4 py-2',
};

@Component({
  selector: 'app-button',
  templateUrl: './button.html',
  styleUrl: './button.css',
})
export class Button {
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit'>('button');
  readonly disabled = input(false);
  readonly focusableWhenDisabled = input(false);
  readonly ariaLabel = input('');
  readonly ariaExpanded = input<boolean | null>(null);
  readonly ariaControls = input('');

  protected readonly buttonClasses = computed(
    () => `${variantClasses[this.variant()]} ${sizeClasses[this.size()]}`,
  );

  focus(): void {
    this.button().nativeElement.focus();
  }

  protected preventDisabledClick(event: Event): void {
    if (!this.disabled()) return;

    event.preventDefault();
    event.stopPropagation();
  }
}
