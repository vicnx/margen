import { Component, inject, input } from '@angular/core';
import { MascotService } from '../../../core/services/mascot.service';
import { Card } from '../card/card';
import { MascotAvatar } from '../mascot-avatar/mascot-avatar';

@Component({
  selector: 'app-empty-state',
  imports: [Card, MascotAvatar],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css',
})
export class EmptyState {
  protected readonly mascot = inject(MascotService).mascot;
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
