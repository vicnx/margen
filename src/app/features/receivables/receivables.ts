import { DatePipe, DOCUMENT } from '@angular/common';
import {
  Component,
  Injector,
  OnInit,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../core/models/icons';
import { ConfirmationNotice } from '../../core/models/confirmation.model';
import { FieldValidationError } from '../../core/models/field-error.model';
import {
  RECEIVABLE_CONCEPT_MAX,
  RECEIVABLE_NAME_MAX,
  Receivable,
  ReceivableDraft,
  ReceivableGroup,
} from '../../core/models/receivable.model';
import { MascotService } from '../../core/services/mascot.service';
import { ReceivableService } from '../../core/services/receivable.service';
import { formatMoneyInput } from '../../core/utils/money';
import { getTodayKey } from '../../core/utils/period';
import { groupReceivables } from '../../core/utils/receivable-groups';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { LoadError } from '../../shared/ui/load-error/load-error';
import { ConfirmationBadge } from '../../shared/ui/confirmation-badge/confirmation-badge';
import { MascotAvatar } from '../../shared/ui/mascot-avatar/mascot-avatar';
import { PageHeader } from '../../shared/ui/page-header/page-header';

const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

@Component({
  imports: [
    Button,
    Card,
    LoadError,
    ConfirmationBadge,
    DatePipe,
    FormsModule,
    LucideDynamicIcon,
    MascotAvatar,
    PageHeader,
    RouterLink,
  ],
  templateUrl: './receivables.html',
  styleUrl: './receivables.css',
})
export class Receivables implements OnInit {
  protected readonly icons = icons;

  private readonly service = inject(ReceivableService);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly records = signal<Receivable[]>([]);

  protected readonly mascot = inject(MascotService).mascot;
  protected readonly nameMax = RECEIVABLE_NAME_MAX;
  protected readonly conceptMax = RECEIVABLE_CONCEPT_MAX;
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly loadError = signal('');
  protected readonly error = signal('');
  protected readonly fieldError = signal<FieldValidationError | null>(null);
  protected readonly notice = signal<ConfirmationNotice | null>(null);
  protected readonly editor = signal<{ id?: string; draft: ReceivableDraft } | null>(null);
  protected readonly deleteId = signal<string | null>(null);
  protected readonly paidOpen = signal(false);
  protected readonly busy = computed(() => this.loading() || this.saving());
  protected readonly pending = computed(() =>
    this.records()
      .filter((record) => record.paidOn === null)
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
  );
  protected readonly paid = computed(() =>
    this.records()
      .filter((record) => record.paidOn !== null)
      .sort(
        (a, b) =>
          (b.paidOn ?? '').localeCompare(a.paidOn ?? '') || b.updatedAt.localeCompare(a.updatedAt),
      ),
  );
  protected readonly total = computed(() =>
    this.formatAmount(
      this.pending().reduce((sum, record) => sum + BigInt(record.amountMinorUnits), 0n),
    ),
  );
  protected readonly pendingGroups = computed(() => groupReceivables(this.pending()));
  protected readonly paidGroups = computed(() => groupReceivables(this.paid()));

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set('');
    try {
      this.records.set(await this.service.list());
    } catch {
      this.loadError.set('No se pudieron leer las deudas.');
    } finally {
      this.loading.set(false);
    }
  }

  protected formatAmount(amount: number | bigint): string {
    const cents = BigInt(amount);
    const fraction = String(cents % 100n).padStart(2, '0');
    return euro
      .formatToParts(cents / 100n)
      .map((part) => (part.type === 'fraction' ? fraction : part.value))
      .join('');
  }

  protected openEditor(record?: Receivable): void {
    this.deleteId.set(null);
    this.error.set('');
    this.fieldError.set(null);
    this.notice.set(null);
    this.editor.set({
      id: record?.id,
      draft: {
        person: record?.person ?? '',
        amount: record ? formatMoneyInput(record.amountMinorUnits) : '',
        concept: record?.concept ?? '',
        date: record?.date ?? getTodayKey(),
      },
    });
    this.focus('receivable-person');
  }

  protected closeEditor(): void {
    const edited = this.editor()?.id;
    this.editor.set(null);
    this.error.set('');
    this.fieldError.set(null);
    this.focus(edited ? `receivable-edit-${edited}` : 'receivable-new');
  }

  protected async save(): Promise<void> {
    const editor = this.editor();
    if (!editor) return;
    const saved = await this.change(
      () => this.service.save(editor.draft, editor.id),
      editor.id ? 'Deuda actualizada' : 'Deuda añadida',
      'No se pudo guardar la deuda.',
    );
    if (saved) this.closeEditor();
  }

  protected async changeStatus(record: Receivable): Promise<void> {
    const paid = record.paidOn === null;
    await this.change(
      () => this.service.setPaid(record.id, paid),
      paid ? 'Deuda cobrada' : 'Deuda marcada como pendiente',
      'No se pudo cambiar el estado de la deuda.',
      'receivable-pending',
    );
  }

  protected confirmDelete(record: Receivable): void {
    this.error.set('');
    this.deleteId.set(record.id);
    this.focus(`receivable-cancel-delete-${record.id}`);
  }

  protected cancelDelete(record: Receivable): void {
    this.deleteId.set(null);
    this.focus(`receivable-delete-${record.id}`);
  }

  protected onGroupToggle(details: HTMLDetailsElement, group: ReceivableGroup): void {
    if (!details.open && group.records.some((record) => record.id === this.deleteId())) {
      this.deleteId.set(null);
    }
  }

  protected async remove(record: Receivable): Promise<void> {
    await this.change(
      async () => {
        await this.service.remove(record.id);
        this.deleteId.set(null);
      },
      'Deuda eliminada',
      'No se pudo eliminar la deuda.',
      record.paidOn === null ? 'receivable-pending' : 'receivable-paid-toggle',
    );
  }

  private async change(
    write: () => Promise<void>,
    message: string,
    failure: string,
    focusAfter?: string,
  ): Promise<boolean> {
    if (this.busy() || this.loadError()) return false;
    this.saving.set(true);
    this.error.set('');
    this.fieldError.set(null);
    this.notice.set(null);
    try {
      await write();
      this.notice.set({ message });
      await this.load();
      if (focusAfter) this.focus(focusAfter);
      return true;
    } catch (error) {
      if (error instanceof FieldValidationError) {
        this.fieldError.set(error);
        this.focus(`receivable-${error.field}`);
      } else {
        this.error.set(failure);
      }
      return false;
    } finally {
      this.saving.set(false);
    }
  }

  private focus(id: string): void {
    afterNextRender(
      () => {
        const target = this.document.getElementById(id);
        const group = target?.closest('details');
        if (group) group.open = true;
        (
          target?.querySelector('button') ??
          target ??
          this.document.getElementById('receivable-pending')
        )?.focus();
      },
      { injector: this.injector },
    );
  }
}
