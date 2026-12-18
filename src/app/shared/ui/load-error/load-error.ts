import { Component, input, output } from '@angular/core';
import { Button } from '../button/button';

@Component({
  selector: 'app-load-error',
  imports: [Button],
  templateUrl: './load-error.html',
  styleUrl: './load-error.css',
})
export class LoadError {
  readonly message = input.required<string>();
  readonly disabled = input(false);
  readonly retrying = input(false);
  readonly retry = output<void>();
}
