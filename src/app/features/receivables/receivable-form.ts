import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FieldValidationError } from '../../core/models/field-error.model';
import {
  RECEIVABLE_CONCEPT_MAX,
  RECEIVABLE_NAME_MAX,
  ReceivableEditor,
} from '../../core/models/receivable.model';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';

@Component({
  selector: 'app-receivable-form',
  imports: [FormsModule, Button, Card],
  templateUrl: './receivable-form.html',
  styleUrl: './receivable-form.css',
})
export class ReceivableForm {
  readonly editor = input.required<ReceivableEditor>();
  readonly busy = input.required<boolean>();
  readonly fieldError = input.required<FieldValidationError | null>();
  readonly save = output<void>();
  readonly cancel = output<void>();

  protected readonly nameMax = RECEIVABLE_NAME_MAX;
  protected readonly conceptMax = RECEIVABLE_CONCEPT_MAX;
}
