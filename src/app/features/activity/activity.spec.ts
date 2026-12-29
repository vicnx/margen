import { ViewportScroller } from '@angular/common';
import { ComponentFixture, DeferBlockState, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';

import { QuantityEntry } from '../../core/models/entry.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { EntryForm } from '../entries/entry-form';
import { Activity } from './activity';
import { ActivityPosition } from './activity-position';

const first: QuantityEntry = {
  id: 'first',
  categoryId: 'cigarettes',
  categoryNameSnapshot: 'Cigarros',
  type: 'quantity',
  unit: 'cigarros',
  amount: 1,
  limitSnapshot: 5,
  period: 'daily',
  periodKey: '2026-12-01',
  timeZone: 'Europe/Madrid',
  occurredAt: '2026-12-01T10:00:00Z',
  note: '',
};
const second: QuantityEntry = {
  ...first,
  id: 'second',
  categoryNameSnapshot: 'Otro registro',
  occurredAt: '2026-12-02T10:00:00Z',
};

describe('Activity', () => {
  const listForMonth = vi.fn<EntryDataService['listForMonth']>();
  const listForMonths = vi.fn<EntryDataService['listForMonths']>();
  const correct = vi.fn<EntryDataService['correct']>();
  const remove = vi.fn<EntryDataService['remove']>();
  let fixture: ComponentFixture<Activity>;
  let view: HTMLElement;

  beforeEach(async () => {
    correct.mockReset();
    remove.mockReset().mockResolvedValue({ status: 'removed' });
    listForMonth.mockReset().mockResolvedValue([second, first]);
    listForMonths.mockReset().mockResolvedValue([]);
    await TestBed.configureTestingModule({
      imports: [Activity],
      providers: [
        provideRouter([]),
        {
          provide: CategoryDataService,
          useValue: {
            listById: async () => new Map([['cigarettes', { icon: '🚬', archived: true }]]),
          },
        },
        {
          provide: LocalDayService,
          useValue: {
            today: () => '2026-12-02',
            relativeDays: () =>
              new Map([
                ['2026-12-02', 'Hoy'],
                ['2026-12-01', 'Ayer'],
              ]),
          },
        },
        { provide: EntryDataService, useValue: { listForMonth, listForMonths, correct, remove } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Activity);
    view = fixture.nativeElement as HTMLElement;
  });

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function movement(id: string): HTMLButtonElement {
    return view.querySelector<HTMLButtonElement>('#movement-' + id)!;
  }

  function clickButton(label: string, scope: ParentNode = view): void {
    const button = Array.from(scope.querySelectorAll('button')).find(
      (candidate) => candidate.textContent?.trim() === label,
    );
    expect(button).toBeDefined();
    button!.click();
  }

  it('groups entries by day and keeps the newest day first', async () => {
    listForMonth.mockResolvedValueOnce([second, { ...second, id: 'same-day' }, first]);
    await render();

    const groups = Array.from(view.querySelectorAll('section'), (group) => [
      group.querySelector<HTMLTimeElement>('h2 time')?.dateTime,
      group.querySelectorAll('li').length,
    ]);
    expect(groups).toEqual([
      ['2026-12-02', 2],
      ['2026-12-01', 1],
    ]);
  });

  async function selectCategory(id: string): Promise<void> {
    const select = view.querySelector<HTMLSelectElement>('app-activity-header select')!;
    select.value = id;
    select.dispatchEvent(new Event('change'));
    await render();
  }

  it('combines type and category by saved type and stable id before summing and paging', async () => {
    const expenses = Array.from({ length: 31 }, (_, index) => ({
      ...first,
      id: 'expense-' + index,
      type: 'monetary' as const,
      currency: 'EUR',
      amountMinorUnits: 100,
      limitMinorUnitsSnapshot: 10000,
      categoryNameSnapshot: 'Nombre anterior',
    }));
    listForMonth.mockResolvedValueOnce([
      first,
      { ...expenses[0]!, id: 'other', categoryId: 'other' },
      ...expenses,
    ]);
    await render();
    clickButton('Filtros');
    await render();
    expect(view.querySelector('option[value="cigarettes"]')?.textContent).toContain('archivada');
    clickButton('Gastos');
    await render();
    expect(view.querySelector('app-entry-day-header')?.textContent).toMatch(/32[.,]00/);
    await selectCategory('cigarettes');
    expect(view.querySelectorAll('li')).toHaveLength(30);
    expect(view.textContent).toContain('30 de 31 movimientos');
    expect(view.querySelector('app-entry-day-header')?.textContent).toMatch(/31[.,]00/);
    expect(view.querySelector('app-activity-month-summary')?.textContent).toMatch(/31[.,]00/);
    clickButton('Cargar más');
    await render();
    expect(view.querySelectorAll('li')).toHaveLength(31);
    expect(view.querySelector('app-activity-month-summary')?.textContent).toMatch(/31[.,]00/);
    clickButton('Consumos');
    await render();
    expect(view.querySelectorAll('li')).toHaveLength(1);
    expect(view.querySelector('li')?.textContent).toContain('Cigarros');
    clickButton('Limpiar filtros');
    await render();
    expect(view.textContent).toContain('30 de 33 movimientos');
    expect(listForMonth).toHaveBeenCalledOnce();
  });

  it('summarizes the month by currency and unit and resets the summary when changing month', async () => {
    const euro = {
      ...first,
      type: 'monetary' as const,
      id: 'eur',
      currency: 'EUR',
      amountMinorUnits: 1200,
      limitMinorUnitsSnapshot: 10000,
    };
    listForMonth.mockResolvedValueOnce([
      euro,
      { ...euro, id: 'usd', currency: 'USD', amountMinorUnits: 2300 },
      first,
      { ...second, amount: 2 },
      { ...first, id: 'water', unit: 'litros', amount: 1.5 },
    ]);
    await render();

    const summary = view.querySelector('app-activity-month-summary')!;
    const amounts = Array.from(summary.querySelectorAll('dd'), (total) => total.textContent);
    expect(amounts).toEqual([
      expect.stringMatching(/€.*12[.,]00|12[.,]00.*€/),
      expect.stringMatching(/\$.*23[.,]00|23[.,]00.*\$/),
      expect.stringContaining('3 cigarros'),
      expect.stringMatching(/1[.,]5 litros/),
    ]);
    clickButton('Filtros');
    await render();
    clickButton('Consumos');
    await render();
    expect(summary.textContent).not.toContain('Gastos');
    expect(summary.querySelectorAll('dd')).toHaveLength(2);

    listForMonth.mockResolvedValueOnce([]);
    view.querySelector<HTMLButtonElement>('button[aria-label="Mes anterior"]')!.click();
    await render();
    expect(view.querySelector('app-activity-month-summary')).toBeNull();
  });

  it('reads the prior month on demand and applies the same filters to both months', async () => {
    const water = { ...first, id: 'water', categoryId: 'water', unit: 'litros', amount: 2 };
    const previous = { ...first, id: 'prior', occurredAt: '2026-11-14T10:00:00Z', amount: 3 };
    listForMonth.mockResolvedValueOnce([first, water]).mockResolvedValueOnce([previous]);
    await render();
    expect(listForMonth.mock.calls).toEqual([['2026-12-01']]);

    clickButton('Comparar con el mes anterior');
    await render();
    const comparison = view.querySelector('app-activity-month-comparison')!;
    expect(listForMonth).toHaveBeenLastCalledWith('2026-11-01');
    expect(comparison.textContent).toContain('El mes seleccionado aún está en curso');
    expect(comparison.textContent).toContain('3 cigarros');
    expect(comparison.textContent).toContain('0 litros');
    expect(comparison.querySelector('.difference')).toBeNull();

    clickButton('Filtros');
    await render();
    await selectCategory('water');
    expect(comparison.textContent).toContain('No hay movimientos con esta selección');
    expect(listForMonth).toHaveBeenCalledTimes(2);
    clickButton('Ocultar comparación');
    await render();
    expect(view.querySelector('app-activity-month-comparison')).toBeNull();
  });

  it('shows precise differences by unit and currency for completed months', async () => {
    const november = {
      ...first,
      occurredAt: '2026-11-14T10:00:00Z',
      amount: 0.3,
    };
    const novemberExpense = {
      ...november,
      id: 'expense',
      type: 'monetary' as const,
      currency: 'EUR',
      amountMinorUnits: 300,
      limitMinorUnitsSnapshot: 10000,
    };
    const novemberWater = { ...november, id: 'water', unit: 'litros', amount: 1.75 };
    const october = { occurredAt: '2026-10-14T10:00:00Z' };
    listForMonth
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([november, novemberExpense, novemberWater])
      .mockResolvedValueOnce([
        { ...november, ...october, amount: 0.1 },
        { ...novemberExpense, ...october, amountMinorUnits: 550 },
        { ...novemberWater, ...october },
      ]);
    await render();
    view.querySelector<HTMLButtonElement>('button[aria-label="Mes anterior"]')!.click();
    await render();
    clickButton('Comparar con el mes anterior');
    await render();

    const differences = Array.from(view.querySelectorAll('.difference'), (item) =>
      item.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(differences).toEqual([
      expect.stringMatching(/2[.,]50.*€ menos|€.*2[.,]50 menos/),
      expect.stringMatching(/0[.,]2 cigarros más/),
      'Sin cambios',
    ]);
  });

  it('permite reintentar la comparación sin quitar el resumen del mes seleccionado', async () => {
    listForMonth.mockResolvedValueOnce([first]).mockRejectedValueOnce(new Error('Read failed'));
    await render();
    clickButton('Comparar con el mes anterior');
    await render();
    const comparison = view.querySelector('app-activity-month-comparison')!;
    expect(comparison.textContent).toContain('No se pudo cargar el mes anterior.');
    expect(view.querySelector('app-activity-month-summary dd')?.textContent).toContain(
      '1 cigarros',
    );
    listForMonth.mockResolvedValueOnce([second]);
    clickButton('Reintentar', comparison);
    await render();
    expect(comparison.querySelector('table')).not.toBeNull();
  });

  it('only reads the six completed months when opened and keeps currencies and units separate', async () => {
    const quantity = { ...first, occurredAt: '2026-06-14T10:00:00Z' };
    const euro = {
      ...quantity,
      type: 'monetary' as const,
      id: 'euros',
      amountMinorUnits: 1200,
      limitMinorUnitsSnapshot: 10000,
      currency: 'EUR',
    };
    listForMonths.mockResolvedValueOnce([
      quantity,
      euro,
      { ...euro, id: 'dollars', currency: 'USD', amountMinorUnits: 2300 },
    ]);
    await render();
    expect(listForMonths).not.toHaveBeenCalled();

    clickButton('Ver evolución');
    await render();
    const [trendBlock] = await fixture.getDeferBlocks();
    await trendBlock.render(DeferBlockState.Complete);
    await render();
    const trend = view.querySelector('app-activity-trend')!;
    expect(listForMonths).toHaveBeenCalledExactlyOnceWith('2026-06-01', '2026-12-01');
    expect(trend.querySelectorAll('time')).toHaveLength(6);
    expect(trend.querySelector('time')?.dateTime).toBe('2026-06-01');
    expect(trend.querySelector('app-period-bars')?.textContent).toMatch(/12[.,]00/);
    expect(trend.querySelector('app-period-bars')?.textContent).not.toMatch(/23[.,]00/);

    const select = trend.querySelector('select')!;
    select.value = 'monetary:USD';
    select.dispatchEvent(new Event('change'));
    await render();
    expect(trend.querySelector('app-period-bars')?.textContent).toMatch(/23[.,]00/);

    clickButton('Filtros');
    await render();
    clickButton('Consumos');
    await render();
    expect(trend.querySelector('app-period-bars')?.textContent).toContain('1 cigarros');
    expect(listForMonths).toHaveBeenCalledOnce();
  });

  it('keeps filters between months and sections and distinguishes no matches from no data', async () => {
    const water = {
      ...first,
      id: 'water-entry',
      categoryId: 'water',
      categoryNameSnapshot: 'Agua',
    };
    listForMonth.mockResolvedValueOnce([first, water]).mockResolvedValue([water]);
    await render();
    clickButton('Filtros');
    await render();
    await selectCategory('cigarettes');
    clickButton('Filtros');
    await render();
    expect(view.querySelector('app-activity-header [role=status]')?.textContent).toContain(
      '1 movimiento',
    );
    view.querySelector<HTMLButtonElement>('button[aria-label="Mes anterior"]')!.click();
    await render();
    expect(view.textContent).toContain('Sin coincidencias');
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.destroy();
    fixture = TestBed.createComponent(Activity);
    view = fixture.nativeElement as HTMLElement;
    await render();
    expect(view.textContent).toContain('Sin coincidencias');
    clickButton('Filtros');
    await render();
    expect(view.querySelector<HTMLSelectElement>('select')?.value).toBe('cigarettes');
    clickButton('Limpiar filtros');
    await render();
    expect(view.querySelector('li')?.textContent).toContain('Agua');
    listForMonth.mockResolvedValueOnce([]);
    clickButton('Mes actual');
    await render();
    expect(view.textContent).toContain('Sin movimientos este mes');
  });

  it('keeps unsaved changes while the edited movement remains visible', async () => {
    await render();
    movement(first.id).click();
    await render();
    const amount = view.querySelector<HTMLInputElement>('input[name="amount"]')!;
    amount.value = '7';
    amount.dispatchEvent(new Event('input'));
    clickButton('Filtros');
    await render();
    clickButton('Consumos');
    await render();
    expect(view.querySelector<HTMLInputElement>('input[name="amount"]')?.value).toBe('7');
    clickButton('Limpiar filtros');
    await render();
    expect(view.querySelector<HTMLInputElement>('input[name="amount"]')?.value).toBe('7');
    expect(document.activeElement?.textContent?.trim()).toBe('Filtros');
    expect(correct).not.toHaveBeenCalled();
  });

  it('uses the saved category name when metadata is unavailable and cancels a pending deletion when filtering', async () => {
    vi.spyOn(TestBed.inject(CategoryDataService), 'listById').mockRejectedValueOnce(
      new Error('Read failed'),
    );
    await render();
    movement(second.id).click();
    await render();
    await requestRemoval();
    clickButton('Filtros');
    await render();
    expect(view.querySelector('option[value="cigarettes"]')?.textContent).toContain(
      'Otro registro',
    );
    clickButton('Gastos');
    await render();
    expect(view.querySelector('app-delete-confirmation')).toBeNull();
    expect(view.textContent).toContain('Sin coincidencias');
    expect(remove).not.toHaveBeenCalled();
    expect(correct).not.toHaveBeenCalled();
  });

  it('labels recent days and opens a correction from the whole row', async () => {
    await render();
    const headings = view.querySelectorAll('h2 time');
    expect(headings[0]?.textContent).toContain('Hoy');
    expect(headings[0]?.textContent).toContain('02/12/2026');
    expect(headings[1]?.textContent).toContain('Ayer');
    expect(headings[1]?.textContent).toContain('01/12/2026');
    const row = view.querySelector<HTMLButtonElement>('app-movement-row button')!;
    expect(row.textContent).toContain('🚬');
    expect(row.textContent).toContain('Archivada');
    row.click();
    await render();
    expect(view.querySelector('app-entry-form')).not.toBeNull();
    expect(view.querySelector('app-date-field')?.textContent).toContain('02/12/2026');
    expect(view.querySelector<HTMLInputElement>('input[name="date"]')?.value).toBe('2026-12-02');
    clickButton('Cancelar');
    await render();
    expect(view.querySelector('app-entry-form')).toBeNull();
    expect(document.activeElement).toBe(row);
  });

  it('switches days with a single editor and discards the previous draft without saving', async () => {
    await render();
    movement(second.id).click();
    await render();
    const amount = view.querySelector<HTMLInputElement>('input[name="amount"]')!;
    amount.value = '7';
    amount.dispatchEvent(new Event('input'));
    await render();

    movement(first.id).click();
    await render();
    expect(view.querySelectorAll('app-entry-form')).toHaveLength(1);
    expect(movement(second.id).getAttribute('aria-expanded')).toBe('false');
    expect(movement(first.id).getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement?.id).toBe('entry-first-amount');

    movement(second.id).click();
    await render();
    expect(view.querySelector<HTMLInputElement>('#entry-second-amount')?.value).toBe('1');
    expect(correct).not.toHaveBeenCalled();
  });

  it('locks other rows only while saving and releases them if saving fails', async () => {
    correct.mockRejectedValueOnce(new Error('Error al guardar'));
    await render();
    movement(second.id).click();
    await render();
    clickButton('Guardar');
    fixture.detectChanges();
    expect(correct).toHaveBeenCalledOnce();
    expect(movement(first.id).disabled).toBe(true);
    movement(first.id).click();
    expect(movement(second.id).getAttribute('aria-expanded')).toBe('true');

    await render();
    expect(view.querySelector('[role=alert]')?.textContent).toContain('Error al guardar');
    expect(movement(first.id).disabled).toBe(false);
    movement(first.id).click();
    await render();
    expect(movement(first.id).getAttribute('aria-expanded')).toBe('true');
    expect(view.querySelector('[role=alert]')).toBeNull();
  });

  async function requestRemoval(): Promise<HTMLElement> {
    clickButton('Eliminar');
    await render();
    return view.querySelector<HTMLElement>('app-delete-confirmation')!;
  }

  it('keeps the draft on cancel and drops the confirmation when switching rows', async () => {
    await render();
    movement(second.id).click();
    await render();
    const amount = view.querySelector<HTMLInputElement>('input[name="amount"]')!;
    amount.value = '7';
    amount.dispatchEvent(new Event('input'));
    const confirmation = await requestRemoval();
    expect(confirmation.textContent).toContain('Otro registro');
    expect(document.activeElement?.textContent?.trim()).toBe('Cancelar');
    clickButton('Cancelar', confirmation);
    await render();
    expect(document.activeElement?.textContent?.trim()).toBe('Eliminar');
    expect(amount.value).toBe('7');
    await requestRemoval();
    movement(first.id).click();
    await render();
    expect(view.querySelector('app-delete-confirmation')).toBeNull();
    expect(document.activeElement?.id).toBe('entry-first-amount');
    expect(remove).not.toHaveBeenCalled();
    expect(correct).not.toHaveBeenCalled();
  });

  it('deletes only the confirmed movement and preserves that result on failed refresh', async () => {
    const sibling = { ...second, id: 'sibling', amount: 3 };
    listForMonth.mockResolvedValueOnce([second, sibling, first]);
    await render();
    expect(view.querySelector('app-entry-day-header')?.textContent).toContain('4 cigarros');
    expect(view.querySelector('app-activity-month-summary')?.textContent).toContain('5 cigarros');
    movement(second.id).click();
    await render();
    const confirmation = await requestRemoval();
    listForMonth.mockRejectedValueOnce(new Error('Read failed'));
    clickButton('Confirmar eliminación', confirmation);
    fixture.detectChanges();
    expect(movement(first.id).disabled).toBe(true);
    await render();
    expect(remove).toHaveBeenCalledExactlyOnceWith(second);
    expect(view.querySelectorAll('li')).toHaveLength(2);
    expect(view.querySelector('app-entry-day-header')?.textContent).not.toContain('4 cigarros');
    expect(view.querySelector('app-activity-month-summary')?.textContent).toContain('4 cigarros');
    expect(view.querySelector('.confirmation')?.textContent).toContain('Movimiento eliminado');
    await fixture.whenStable();
    expect(document.activeElement).toBe(movement(sibling.id));
    expect(view.querySelector('[role=alert]')).not.toBeNull();
  });

  it('shows a failed deletion and can retry the last movement of a month', async () => {
    listForMonth.mockResolvedValueOnce([second]).mockResolvedValueOnce([]);
    remove.mockRejectedValueOnce(new Error('Write failed'));
    await render();
    movement(second.id).click();
    await render();
    const confirmation = await requestRemoval();
    clickButton('Confirmar eliminación', confirmation);
    await render();
    expect(confirmation.querySelector('[role=alert]')?.textContent).toContain(
      'No se pudo eliminar',
    );
    expect(movement(second.id)).toBeTruthy();
    clickButton('Confirmar eliminación', confirmation);
    await render();
    expect(view.querySelector('app-empty-state')).not.toBeNull();
    expect(view.querySelector('.confirmation')?.textContent).toContain('Movimiento eliminado');
    await fixture.whenStable();
    expect(document.activeElement).toBe(view.querySelector('app-month-selector button'));
  });

  it('keeps a movement corrected in another tab and closes the stale editor', async () => {
    const changed = { ...second, amount: 8 };
    remove.mockResolvedValueOnce({ status: 'changed', entry: changed });
    listForMonth.mockResolvedValueOnce([second, first]).mockResolvedValueOnce([changed, first]);
    await render();
    movement(second.id).click();
    await render();
    const confirmation = await requestRemoval();
    clickButton('Confirmar eliminación', confirmation);
    await render();
    expect(movement(second.id).textContent).toContain('8 cigarros');
    expect(view.querySelector('app-movement-editor')).toBeNull();
    expect(view.querySelector('.confirmation')?.textContent).toContain('Se ha conservado');
  });

  it('keeps the original category name and identifies a later registration date', async () => {
    listForMonth.mockResolvedValueOnce([
      { ...first, categoryId: 'missing', createdAt: '2026-12-02T10:00:00Z', note: 'Prueba' },
    ]);
    await render();
    const row = view.querySelector('app-movement-row')!;
    expect(row.textContent).toContain('Cigarros');
    expect(row.textContent).toContain('Prueba');
    expect(row.textContent).toContain('Anotado hoy');
    expect(row.textContent).not.toContain('1 cigarros');
    expect(row.textContent).not.toContain('Archivada');
  });

  it('keeps monetary amounts and saved names when category metadata fails', async () => {
    vi.spyOn(TestBed.inject(CategoryDataService), 'listById').mockRejectedValueOnce(
      new Error('Read failed'),
    );
    listForMonth.mockResolvedValueOnce([
      {
        ...first,
        type: 'monetary',
        categoryNameSnapshot: 'Viaje',
        currency: 'EUR',
        amountMinorUnits: 2745,
        limitMinorUnitsSnapshot: 10000,
      },
    ]);
    await render();
    const row = view.querySelector('app-movement-row')!;
    expect(row.textContent).toContain('Viaje');
    expect(row.querySelector('strong')?.textContent).toMatch(/27[.,]45/);
    expect(row.textContent).toContain('€');
    expect(view.querySelector('[role=alert]')).toBeNull();
  });

  it('distinguishes a failed first read from an empty history and retries it', async () => {
    listForMonth.mockRejectedValueOnce(new Error('Read failed'));
    await render();

    expect(view.querySelector('[role=alert]')?.textContent).toContain('No se pudieron cargar');
    expect(view.querySelector('app-empty-state')).toBeNull();

    listForMonth.mockResolvedValueOnce([]);
    clickButton('Reintentar');
    await render();

    expect(view.querySelector('[role=alert]')).toBeNull();
    expect(view.querySelector('app-empty-state')).not.toBeNull();
    expect(view.querySelector('app-empty-state a')?.getAttribute('href')).toContain('/dashboard');
  });

  it('keeps the saved correction, its new position and the confirmation when refresh fails', async () => {
    await render();
    view.querySelectorAll<HTMLButtonElement>('app-movement-row button')[1]!.click();
    fixture.detectChanges();

    const corrected = { ...first, amount: 3, occurredAt: '2026-12-03T10:00:00Z' };
    listForMonth.mockRejectedValueOnce(new Error('Refresh failed'));
    const form = fixture.debugElement.query(By.directive(EntryForm)).componentInstance as EntryForm;
    form.saved.emit(corrected);
    await render();

    expect(view.querySelector('[role=alert]')?.textContent).toContain(
      'últimos registros disponibles',
    );
    const rows = view.querySelectorAll('li');
    expect(rows).toHaveLength(2);
    expect(rows[0]?.textContent).toContain('3 cigarros');
    expect(view.querySelector('.confirmation')?.textContent).toContain('Registro corregido');

    listForMonth.mockResolvedValueOnce([corrected, second]);
    clickButton('Reintentar');
    await render();

    expect(view.querySelector('[role=alert]')).toBeNull();
    expect(view.querySelector('li')?.textContent).toContain('3 cigarros');
  });

  it('uses the entire day for totals even before revealing the remaining rows', async () => {
    const entries = Array.from({ length: 31 }, (_, index) => ({ ...first, id: String(index) }));
    listForMonth.mockResolvedValueOnce(entries);
    await render();
    expect(view.querySelectorAll('li')).toHaveLength(30);
    expect(view.querySelector('app-entry-day-header')?.textContent).toContain('31 cigarros');
    clickButton('Cargar más');
    await render();
    expect(view.querySelectorAll('li')).toHaveLength(31);
    expect(view.querySelector('app-entry-day-header')?.textContent).toContain('31 cigarros');
    expect(listForMonth).toHaveBeenCalledOnce();
    expect(view.textContent).not.toContain('Cargar más');
  });

  it('restores the month and expanded list with fresh data and a closed editor', async () => {
    await render();
    const previous = Array.from({ length: 31 }, (_, index) => ({
      ...first,
      id: String(index),
      occurredAt: '2026-11-15T10:00:00Z',
    }));
    listForMonth.mockResolvedValueOnce(previous);
    view.querySelector<HTMLButtonElement>('button[aria-label="Mes anterior"]')!.click();
    await render();
    clickButton('Cargar más');
    await render();
    movement('30').click();
    await render();
    expect(view.querySelector('app-entry-form')).not.toBeNull();

    await TestBed.inject(Router).navigateByUrl('/');
    fixture.destroy();
    listForMonth.mockResolvedValueOnce([{ ...previous[0]!, id: 'new' }, ...previous]);
    fixture = TestBed.createComponent(Activity);
    view = fixture.nativeElement as HTMLElement;
    await render();

    expect(listForMonth).toHaveBeenLastCalledWith('2026-11-01');
    expect(view.querySelectorAll('li')).toHaveLength(32);
    expect(view.querySelector('#movement-new')).not.toBeNull();
    expect(view.querySelector('app-entry-form')).toBeNull();
    expect(correct).not.toHaveBeenCalled();
  });

  it('anchors the visible movement once when a new row has shifted it down', async () => {
    await render();
    const viewport = TestBed.inject(ViewportScroller);
    const scroll = vi.spyOn(viewport, 'scrollToPosition').mockImplementation(() => {});
    vi.spyOn(viewport, 'getScrollPosition').mockReturnValueOnce([0, 250]).mockReturnValue([0, 0]);
    vi.spyOn(movement(second.id), 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, -85, 300, 70),
    );
    vi.spyOn(movement(first.id), 'getBoundingClientRect')
      .mockReturnValueOnce(new DOMRect(0, -15, 300, 70))
      .mockReturnValue(new DOMRect(0, 305, 300, 70));
    const position = TestBed.inject(ActivityPosition);
    position.remember('2026-12-01', 30);
    position.restore('2026-12-01');
    position.restore('2026-12-01');
    expect(scroll).toHaveBeenCalledExactlyOnceWith([0, 320]);
  });

  it('ignores a saved offset if a failed read is followed by a different month', () => {
    const viewport = TestBed.inject(ViewportScroller);
    const scroll = vi.spyOn(viewport, 'scrollToPosition').mockImplementation(() => {});
    vi.spyOn(viewport, 'getScrollPosition').mockReturnValue([0, 250]);
    const position = TestBed.inject(ActivityPosition);
    position.remember('2026-11-01', 60);
    position.restore('2026-12-01');
    position.restore('2026-11-01');
    expect(scroll).not.toHaveBeenCalled();
  });

  it('keeps currencies and units separate in the same day', async () => {
    const money = {
      ...first,
      type: 'monetary' as const,
      amountMinorUnits: 120,
      limitMinorUnitsSnapshot: 10000,
    };
    listForMonth.mockResolvedValueOnce([
      first,
      { ...first, id: 'water', unit: 'litros', amount: 2 },
      { ...money, id: 'euro', currency: 'EUR' },
      { ...money, id: 'more', currency: 'EUR' },
      { ...money, id: 'dollar', currency: 'USD' },
    ]);
    await render();
    const header = view.querySelector('app-entry-day-header')?.textContent;
    expect(header).toContain('2 litros');
    expect(header).toContain('1 cigarros');
    expect(header).toMatch(/2[.,]40/);
    expect(header).toMatch(/1[.,]20/);
  });

  it('crosses the year, clears the previous editor and returns to the current month', async () => {
    await render();
    expect(listForMonth).toHaveBeenCalledWith('2026-12-01');
    movement(first.id).click();
    await render();
    listForMonth.mockResolvedValueOnce([]);
    view.querySelector<HTMLButtonElement>('button[aria-label="Mes siguiente"]')!.click();
    await render();
    expect(listForMonth).toHaveBeenLastCalledWith('2027-01-01');
    expect(view.querySelector('app-entry-form')).toBeNull();
    expect(view.querySelector('app-movement-row')).toBeNull();
    expect(view.textContent).toContain('Sin movimientos este mes');
    clickButton('Mes actual');
    await render();
    expect(listForMonth).toHaveBeenLastCalledWith('2026-12-01');
    expect(view.querySelectorAll('li')).toHaveLength(2);
  });

  it('removes a correction from the month and identifies its destination even when refresh fails', async () => {
    await render();
    movement(first.id).click();
    await render();
    const form = fixture.debugElement.query(By.directive(EntryForm)).componentInstance as EntryForm;
    listForMonth.mockRejectedValueOnce(new Error('Read failed'));
    form.saved.emit({ ...first, occurredAt: '2026-11-30T12:00:00Z' });
    await render();
    expect(view.querySelectorAll('li')).toHaveLength(1);
    expect(view.querySelector('.confirmation')?.textContent).toContain('2026');
    expect(view.querySelector('#movement-first')).toBeNull();
  });
});
