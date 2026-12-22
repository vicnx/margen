import { Component, afterNextRender, input, output, viewChild } from '@angular/core';

import { Button } from '../button/button';

@Component({
  selector: 'app-delete-confirmation',
  imports: [Button],
  templateUrl: './delete-confirmation.html',
  styleUrl: './delete-confirmation.css',
})
export class DeleteConfirmation {
  private readonly cancelAction = viewChild.required<Button>('cancelAction');
  readonly question = input.required<string>();
  readonly busy = input(false);
  readonly error = input('');
  readonly cancelled = output<void>();
  readonly confirmed = output<void>();

  constructor() {
    afterNextRender(() => this.cancelAction().focus());
  }
}
