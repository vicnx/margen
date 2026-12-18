import { Component, effect, inject, input, signal } from '@angular/core';

import { ConfirmationNotice } from '../../../core/models/confirmation.model';
import { MascotService } from '../../../core/services/mascot.service';
import { MascotAvatar } from '../mascot-avatar/mascot-avatar';

@Component({
  selector: 'app-confirmation-badge',
  imports: [MascotAvatar],
  templateUrl: './confirmation-badge.html',
  styleUrl: './confirmation-badge.css',
})
export class ConfirmationBadge {
  protected readonly mascot = inject(MascotService).mascot;
  readonly notice = input<ConfirmationNotice | null>(null);
  readonly floating = input(false);
  readonly persistent = input(false);
  protected readonly visible = signal<(ConfirmationNotice & { sequence: number }) | null>(null);
  private sequence = 0;

  constructor() {
    effect((onCleanup) => {
      const notice = this.notice();
      this.visible.set(notice ? { ...notice, sequence: ++this.sequence } : null);
      if (!notice || this.persistent()) return;

      const timer = globalThis.setTimeout(
        () => this.visible.set(null),
        this.floating() ? 4000 : 2000,
      );
      onCleanup(() => globalThis.clearTimeout(timer));
    });
  }
}
