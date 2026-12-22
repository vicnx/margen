import {
  Component,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { Entry, EntryRemovalResult } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { Button } from '../../shared/ui/button/button';
import { DeleteConfirmation } from '../../shared/ui/delete-confirmation/delete-confirmation';
import { EntryForm } from '../entries/entry-form';
import { EntrySummary } from '../entries/entry-summary';

@Component({
  selector: 'app-movement-editor',
  imports: [Button, DeleteConfirmation, EntryForm, EntrySummary],
  templateUrl: './movement-editor.html',
  styleUrl: './movement-editor.css',
})
export class MovementEditor {
  private readonly data = inject(EntryDataService);
  private readonly injector = inject(Injector);
  private readonly form = viewChild(EntryForm);
  private readonly deleteAction = viewChild.required<Button>('deleteAction');

  readonly entry = input.required<Entry>();
  readonly saved = output<Entry>();
  readonly cancelled = output<void>();
  readonly removalFinished = output<EntryRemovalResult>();

  protected readonly confirming = signal(false);
  protected readonly deleting = signal(false);
  protected readonly error = signal('');
  readonly busy = computed(() => this.deleting() || this.form()?.saving() === true);

  protected cancelDelete(): void {
    this.confirming.set(false);
    this.error.set('');
    afterNextRender(() => this.deleteAction().focus(), { injector: this.injector });
  }

  protected async remove(): Promise<void> {
    if (!this.confirming() || this.busy()) return;
    this.deleting.set(true);
    this.error.set('');
    try {
      const result = await this.data.remove(this.entry());
      this.removalFinished.emit(result);
    } catch {
      this.error.set('No se pudo eliminar el movimiento. Inténtalo de nuevo.');
    } finally {
      this.deleting.set(false);
    }
  }
}
