import { Component, OnChanges, afterNextRender, inject, input, output, signal, viewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Category } from '../../core/models/category-data.model';
import { Entry, EntryDraft } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { getEntryDay } from '../../core/utils/entry-history';
import { Button } from '../../shared/ui/button/button';

@Component({
  selector: 'app-entry-form',
  imports: [FormsModule, Button],
  templateUrl: './entry-form.html',
  styleUrl: './entry-form.css',
})
export class EntryForm implements OnChanges {
  private readonly entryData = inject(EntryDataService);
  private readonly localDay = inject(LocalDayService);
  private readonly amountField = viewChild.required<ElementRef<HTMLInputElement>>('amountField');
  readonly target = input.required<Category | Entry>();
  readonly saved = output<Entry>();
  readonly cancelled = output<void>();
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly today = this.localDay.today;
  protected date: string | null = null;
  protected amount: number | null = null;
  protected note = '';

  constructor() {
    afterNextRender(() => this.amountField().nativeElement.focus());
  }

  ngOnChanges(): void {
    const target = this.target();
    if ('categoryId' in target) {
      this.date = getEntryDay(target);
      this.amount = target.type === 'monetary' ? target.amountMinorUnits / 100 : target.amount;
      this.note = target.note;
    } else {
      this.date = null;
      this.amount = null;
      this.note = '';
    }
    this.error.set('');
  }

  protected async save(): Promise<void> {
    if (this.saving()) return;

    const target = this.target();
    const draft: EntryDraft = { date: this.date ?? this.localDay.refresh(), amount: this.amount, note: this.note };
    this.saving.set(true);
    this.error.set('');
    try {
      const entry = 'categoryId' in target
        ? await this.entryData.correct(target.id, draft)
        : await this.entryData.create(target.id, draft);
      this.saved.emit(entry);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo guardar el registro.');
    } finally {
      this.saving.set(false);
    }
  }
}
