import { Component, computed, input } from '@angular/core';

import { MascotExpression, MascotId } from '../../../core/models/mascot.model';

@Component({
  selector: 'app-mascot-avatar',
  templateUrl: './mascot-avatar.html',
  styleUrl: './mascot-avatar.css',
})
export class MascotAvatar {
  readonly mascot = input.required<MascotId>();
  readonly expression = input<MascotExpression>('happy');

  protected readonly sprite = computed(() => `url("mascots/${this.mascot()}.png")`);
  protected readonly idleDelay = `${-Math.random() * 9}s`;
}
