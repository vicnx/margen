import { Component, input } from '@angular/core';

import { CardPadding } from '../../../core/models/ui.model';

@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card {
  readonly padding = input<CardPadding>('md');
  readonly interactive = input(false);
}
