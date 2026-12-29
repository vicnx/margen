import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateField } from '../../shared/ui/date-field/date-field';
import { FieldValidationError } from '../../core/models/field-error.model';
import {
  RECEIVABLE_CONCEPT_MAX,
  RECEIVABLE_NAME_MAX,
  ReceivableEditor,
  ReceivableGroup,
} from '../../core/models/receivable.model';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PersonSuggestions } from './person-suggestions';

@Component({
  selector: 'app-receivable-form',
  imports: [DateField, FormsModule, Button, Card, PersonSuggestions],
  templateUrl: './receivable-form.html',
  styleUrl: './receivable-form.css',
})
export class ReceivableForm {
  readonly editor = input.required<ReceivableEditor>();
  readonly people = input.required<readonly ReceivableGroup[]>();
  protected readonly search = signal<string | null>('');
  readonly busy = input.required<boolean>();
  readonly fieldError = input.required<FieldValidationError | null>();
  readonly save = output<void>();
  readonly cancel = output<void>();

  protected readonly nameMax = RECEIVABLE_NAME_MAX;
  protected readonly conceptMax = RECEIVABLE_CONCEPT_MAX;
}
