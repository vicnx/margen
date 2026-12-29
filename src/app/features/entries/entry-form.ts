import {
  Component,
  computed,
  OnChanges,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Category } from '../../core/models/category-data.model';
import { ENTRY_NOTE_MAX, Entry, EntryDraft } from '../../core/models/entry.model';
import { FieldValidationError, FormField } from '../../core/models/field-error.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { getEntryDay } from '../../core/utils/entry-history';
import { formatMoneyInput } from '../../core/utils/money';
import { shiftCalendarDate } from '../../core/utils/period';
import { Button } from '../../shared/ui/button/button';
import { DateField } from '../../shared/ui/date-field/date-field';

@Component({
  selector: 'app-entry-form',
  imports: [DateField, FormsModule, Button],
  templateUrl: './entry-form.html',
  styleUrl: './entry-form.css',
})
export class EntryForm implements OnChanges {
  private readonly entryData = inject(EntryDataService);
  private readonly localDay = inject(LocalDayService);
  private readonly amountField = viewChild.required<ElementRef<HTMLInputElement>>('amountField');
  private readonly optionalFields = viewChild<ElementRef<HTMLDetailsElement>>('optionalFields');
  readonly target = input.required<Category | Entry>();
  readonly saved = output<Entry>();
  readonly cancelled = output<void>();
  private readonly savingState = signal(false);
  readonly saving = this.savingState.asReadonly();
  protected readonly error = signal('');
  protected readonly fieldError = signal<FieldValidationError | null>(null);
  protected readonly today = this.localDay.today;
  protected readonly yesterday = computed(() => shiftCalendarDate(this.today(), 'daily', -1));
  protected readonly noteMax = ENTRY_NOTE_MAX;
  protected date: string | null = null;
  protected amount = '';
  protected note = '';

  constructor() {
    afterNextRender(() => this.amountField().nativeElement.focus());
  }

  ngOnChanges(): void {
    const target = this.target();
    if ('categoryId' in target) {
      this.date = getEntryDay(target);
      if (target.type === 'monetary') {
        this.amount = formatMoneyInput(target.amountMinorUnits);
      } else {
        this.amount = target.amount.toLocaleString('es-ES', {
          useGrouping: false,
          maximumSignificantDigits: 17,
        });
      }
      this.note = target.note;
    } else {
      this.date = null;
      this.amount = '';
      this.note = '';
    }
    this.error.set('');
    this.fieldError.set(null);
  }

  protected selectDate(day: string | null): void {
    this.date = day;
    this.clearFieldError('date');
  }

  protected clearFieldError(field: FormField): void {
    if (this.fieldError()?.field === field) this.fieldError.set(null);
  }

  protected async save(): Promise<void> {
    if (this.saving()) return;

    const target = this.target();
    const draft: EntryDraft = {
      date: this.date ?? this.localDay.refresh(),
      amount: this.amount,
      note: this.note,
    };
    this.savingState.set(true);
    this.error.set('');
    this.fieldError.set(null);
    try {
      const entry =
        'categoryId' in target
          ? await this.entryData.correct(target.id, draft)
          : await this.entryData.create(target.id, draft);
      this.saved.emit(entry);
    } catch (error) {
      if (error instanceof FieldValidationError) {
        this.fieldError.set(error);
        if (error.field === 'note') {
          const details = this.optionalFields()?.nativeElement;
          if (details) details.open = true;
        }
      } else {
        this.error.set(error instanceof Error ? error.message : 'No se pudo guardar el registro.');
      }
    } finally {
      this.savingState.set(false);
    }
  }
}
