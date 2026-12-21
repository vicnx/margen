import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { EntryPage, QuantityEntry } from '../../core/models/entry.model';
import { CategoryDataService } from '../../core/services/category-data.service';
import { LocalDayService } from '../../core/services/local-day.service';
import { EntryDataService } from '../../core/services/entry-data.service';
import { EntryForm } from '../entries/entry-form';
import { Activity } from './activity';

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
  const listPage =
    vi.fn<(...args: Parameters<EntryDataService['listPage']>) => Promise<EntryPage>>();
  const correct = vi.fn<EntryDataService['correct']>();
  let fixture: ComponentFixture<Activity>;
  let view: HTMLElement;

  beforeEach(() => {
    correct.mockReset();
    listPage.mockReset().mockResolvedValue({ entries: [second, first], nextCursor: null });
    TestBed.configureTestingModule({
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
        { provide: EntryDataService, useValue: { listPage, correct } },
      ],
    });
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
    listPage.mockResolvedValueOnce({
      entries: [second, { ...second, id: 'same-day' }, first],
      nextCursor: null,
    });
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

  it('labels recent days and opens a correction from the whole row', async () => {
    await render();
    const headings = view.querySelectorAll('h2 time');
    expect(headings[0]?.textContent).toContain('Hoy');
    expect(headings[1]?.textContent).toContain('Ayer');
    const row = view.querySelector<HTMLButtonElement>('app-movement-row button')!;
    expect(row.textContent).toContain('🚬');
    expect(row.textContent).toContain('Archivada');
    row.click();
    await render();
    expect(view.querySelector('app-entry-form')).not.toBeNull();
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

  it('keeps the original category name and identifies a later registration date', async () => {
    listPage.mockResolvedValueOnce({
      entries: [
        { ...first, categoryId: 'missing', createdAt: '2026-12-02T10:00:00Z', note: 'Prueba' },
      ],
      nextCursor: null,
    });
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
    listPage.mockResolvedValueOnce({
      entries: [
        {
          ...first,
          type: 'monetary',
          categoryNameSnapshot: 'Viaje',
          currency: 'EUR',
          amountMinorUnits: 2745,
          limitMinorUnitsSnapshot: 10000,
        },
      ],
      nextCursor: null,
    });
    await render();
    const row = view.querySelector('app-movement-row')!;
    expect(row.textContent).toContain('Viaje');
    expect(row.querySelector('strong')?.textContent).toMatch(/27[.,]45/);
    expect(row.textContent).toContain('€');
    expect(view.querySelector('[role=alert]')).toBeNull();
  });

  it('distinguishes a failed first read from an empty history and retries it', async () => {
    listPage.mockRejectedValueOnce(new Error('Read failed'));
    await render();

    expect(view.querySelector('[role=alert]')?.textContent).toContain('No se pudieron cargar');
    expect(view.textContent).not.toContain('aparecerán aquí');

    listPage.mockResolvedValueOnce({ entries: [], nextCursor: null });
    clickButton('Reintentar');
    await render();

    expect(view.querySelector('[role=alert]')).toBeNull();
    expect(view.textContent).toContain('aparecerán aquí');
    expect(view.querySelector('app-empty-state a')?.getAttribute('href')).toContain('/dashboard');
  });

  it('keeps the saved correction, its new position and the confirmation when refresh fails', async () => {
    await render();
    view.querySelectorAll<HTMLButtonElement>('app-movement-row button')[1]!.click();
    fixture.detectChanges();

    const corrected = { ...first, amount: 3, occurredAt: '2026-12-03T10:00:00Z' };
    listPage.mockRejectedValueOnce(new Error('Refresh failed'));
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

    listPage.mockResolvedValueOnce({ entries: [corrected, second], nextCursor: null });
    clickButton('Reintentar');
    await render();

    expect(view.querySelector('[role=alert]')).toBeNull();
    expect(view.querySelector('li')?.textContent).toContain('3 cigarros');
  });

  it('retries the same next page and appends its entries without duplicating a visible row', async () => {
    const cursor = { id: first.id, occurredAt: first.occurredAt };
    const older = {
      ...first,
      id: 'older',
      categoryNameSnapshot: 'Registro antiguo',
      occurredAt: '2026-11-30T10:00:00Z',
    };
    listPage.mockResolvedValueOnce({ entries: [second, first], nextCursor: cursor });
    await render();

    listPage.mockRejectedValueOnce(new Error('Page failed'));
    clickButton('Cargar más');
    await render();
    expect(view.querySelector('[role=alert]')?.textContent).toContain('No se pudieron cargar más');
    expect(view.querySelectorAll('li')).toHaveLength(2);
    expect(listPage).toHaveBeenLastCalledWith(30, cursor);

    listPage.mockResolvedValueOnce({ entries: [first, older], nextCursor: null });
    clickButton('Reintentar');
    await render();
    expect(listPage).toHaveBeenLastCalledWith(30, cursor);
    expect(view.querySelector('[role=alert]')).toBeNull();
    expect(view.querySelectorAll('li')).toHaveLength(3);
    expect(view.textContent).toContain('Registro antiguo');
    expect(view.textContent).not.toContain('Cargar más');
  });
});
