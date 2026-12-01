import { Component, effect, input, signal } from '@angular/core';
import { LucideCheck } from '@lucide/angular';

import { ConfirmationNotice } from '../../../core/models/confirmation.model';

@Component({
  selector: 'app-confirmation-badge',
  imports: [LucideCheck],
  templateUrl: './confirmation-badge.html',
  styleUrl: './confirmation-badge.css',
})
export class ConfirmationBadge {
  readonly notice = input<ConfirmationNotice | null>(null);
  readonly persistent = input(false);
  protected readonly visible = signal<(ConfirmationNotice & { sequence: number }) | null>(null);
  private sequence = 0;

  constructor() {
    effect((onCleanup) => {
      const notice = this.notice();
      this.visible.set(notice ? { ...notice, sequence: ++this.sequence } : null);
      if (!notice || this.persistent()) return;

      const timer = globalThis.setTimeout(() => this.visible.set(null), 2000);
      onCleanup(() => globalThis.clearTimeout(timer));
    });
  }
}
