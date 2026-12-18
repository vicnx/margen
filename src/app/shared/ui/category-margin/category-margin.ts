import { formatNumber } from '@angular/common';
import { Component, LOCALE_ID, computed, inject, input, signal } from '@angular/core';

import {
  CategoryProgress,
  CategoryLimitMetrics,
  STATUS_LABELS,
  evaluateCategoryLimit,
} from '../../../core/models/category.model';
import { MASCOTS, MascotExpression } from '../../../core/models/mascot.model';
import { LocalDayService } from '../../../core/services/local-day.service';
import { MascotService } from '../../../core/services/mascot.service';
import { getCalendarPeriodStart } from '../../../core/utils/period';
import { EntryAmountPipe } from '../entry-amount.pipe';
import { MascotAvatar } from '../mascot-avatar/mascot-avatar';
import { ProgressBar } from '../progress-bar/progress-bar';

@Component({
  selector: 'app-category-margin',
  imports: [EntryAmountPipe, MascotAvatar, ProgressBar],
  providers: [EntryAmountPipe],
  templateUrl: './category-margin.html',
  styleUrl: './category-margin.css',
})
export class CategoryMargin {
  private readonly locale = inject(LOCALE_ID);
  private readonly entryAmount = inject(EntryAmountPipe);
  private readonly today = inject(LocalDayService).today;
  protected readonly mascot = inject(MascotService).mascot;

  readonly progress = input.required<CategoryProgress>();
  readonly compact = input(false);
  readonly dashboardMetrics = input<CategoryLimitMetrics>();
  readonly limitTitle = input('');
  readonly periodDate = input<string | null>(null);
  readonly usingCurrentLimit = input(false);

  protected readonly summaryOpen = signal(false);
  protected readonly mascotName = computed(() => MASCOTS[this.mascot()].name);
  protected readonly metrics = computed(
    () => this.dashboardMetrics() ?? evaluateCategoryLimit(this.progress()),
  );
  protected readonly remainingLabel = computed(() => {
    const { remaining, status } = this.metrics();
    if (remaining === 0) return 'Límite alcanzado';
    const { type, unit } = this.progress();
    const value = Math.abs(remaining);
    // Las unidades son texto libre y pueden estar en plural, como "cafés".
    const amount =
      type === 'quantity' && value === 1 ? '1' : this.entryAmount.transform(value, type, unit);
    if (remaining < 0) return `Exceso de ${amount}`;
    const warning = status === 'warning' ? 'Cerca del límite · ' : '';
    return `${warning}${value === 1 && type === 'quantity' ? 'Queda' : 'Quedan'} ${amount}`;
  });
  protected readonly expression = computed<MascotExpression>(() => {
    const { status, remaining } = this.metrics();
    if (status === 'exceeded') return remaining === 0 ? 'surprised' : 'grumpy';
    return status === 'warning' ? 'attentive' : 'happy';
  });
  protected readonly statusLabel = computed(() => {
    const { status, remaining } = this.metrics();
    if (status !== 'exceeded') return STATUS_LABELS[status];
    if (this.compact()) return remaining === 0 ? 'Alcanzado' : 'Excedido';
    return remaining === 0 ? 'Límite alcanzado' : STATUS_LABELS[status];
  });
  protected readonly percentageLabel = computed(() => {
    const { percentage, remaining, status } = this.metrics();
    const formatted = formatNumber(percentage, this.locale, '1.0-2');

    // El redondeo del porcentaje puede caer sobre un umbral que el consumo aún no ha cruzado.
    if (status === 'normal' && formatted === '80') return '< 80 %';
    if (formatted === '100') {
      if (remaining > 0) return '< 100 %';
      if (remaining < 0) return '> 100 %';
    }
    return `${formatted} %`;
  });
  protected readonly limitTitles = {
    daily: 'Límite de hoy',
    weekly: 'Límite de esta semana',
    monthly: 'Límite de este mes',
  };

  protected readonly mascotSummary = computed(() => {
    const { type, unit, period } = this.progress();
    const { remaining } = this.metrics();
    const amount = this.entryAmount.transform(Math.abs(remaining), type, unit);
    const date = this.periodDate();
    if (date) {
      const displayed = getCalendarPeriodStart(date, period);
      const current = getCalendarPeriodStart(this.today(), period);
      if (displayed < current) {
        const closing = this.usingCurrentLimit()
          ? 'Con el límite actual, ese periodo habría terminado'
          : 'Ese periodo terminó';
        if (remaining === 0) return `${closing} justo en el límite.`;
        return remaining < 0
          ? `${closing} ${amount} por encima del límite.`
          : `${closing} con ${amount} de margen.`;
      }
      if (displayed > current) {
        if (remaining === 0) return 'Los registros de ese periodo ya alcanzan el límite.';
        return remaining < 0
          ? `Los registros de ese periodo suman ${amount} por encima del límite.`
          : `Quedan ${amount} de margen para ese periodo.`;
      }
    }

    const scope = { daily: 'de hoy', weekly: 'de esta semana', monthly: 'de este mes' }[period];
    if (remaining === 0) return `Has llegado al límite ${scope}.`;
    if (remaining < 0) return `Llevas ${amount} por encima del límite ${scope}.`;

    const until = { daily: 'para hoy', weekly: 'hasta el domingo', monthly: 'hasta fin de mes' }[
      period
    ];
    return `Tienes ${amount} de margen ${until}.`;
  });

  protected toggleSummary(): void {
    this.summaryOpen.update((open) => !open);
  }
}
