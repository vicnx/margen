import { Component, input, output } from '@angular/core';
import { Receivable } from '../../core/models/receivable.model';
import { DeleteConfirmation } from '../../shared/ui/delete-confirmation/delete-confirmation';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-receivable-actions',
  imports: [Button, DeleteConfirmation],
  templateUrl: './receivable-actions.html',
  styleUrl: './receivable-actions.css',
})
export class ReceivableActions {
  readonly debt = input.required<Receivable>();
  readonly disabled = input.required<boolean>();
  readonly busy = input.required<boolean>();
  readonly confirming = input.required<boolean>();
  readonly togglePaid = output<void>();
  readonly edit = output<void>();
  readonly requestDelete = output<void>();
  readonly cancelDelete = output<void>();
  readonly remove = output<void>();
}
