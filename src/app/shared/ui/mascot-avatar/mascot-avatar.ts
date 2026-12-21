import { Component, computed, inject, input } from '@angular/core';

import { MascotService } from '../../../core/services/mascot.service';
import { MascotId } from '../../../core/models/mascot.model';

@Component({
  host: {
    '[style.display]': "preferences.visible() ? null : 'none'",
    '[class.static]': '!preferences.animated()',
  },
  selector: 'app-mascot-avatar',
  templateUrl: './mascot-avatar.html',
  styleUrl: './mascot-avatar.css',
})
export class MascotAvatar {
  protected readonly preferences = inject(MascotService);
  readonly mascot = input.required<MascotId>();

  protected readonly sprite = computed(() => `url("mascots/${this.mascot()}.png")`);
  protected readonly idleDelay = `${-Math.random() * 9}s`;
}
