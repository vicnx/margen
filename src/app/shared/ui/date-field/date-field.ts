import { DatePipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { DateFormatService } from '../../../core/services/date-format.service';

@Component({
  selector: 'app-date-field',
  imports: [DatePipe],
  templateUrl: './date-field.html',
  styleUrl: './date-field.css',
})
export class DateField {
  readonly inputId = input.required<string>();
  readonly value = input.required<string>();
  readonly label = input('Fecha');
  readonly errorId = input<string | null>(null);
  readonly valueChange = output<string>();
  protected readonly dates = inject(DateFormatService);

  protected openPicker(picker: HTMLInputElement): void {
    try {
      picker.showPicker?.();
    } catch {
      // El navegador puede reservar la apertura para la acción nativa del usuario.
    }
  }
}
