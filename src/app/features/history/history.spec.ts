import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { EntryPage, QuantityEntry } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { EntryForm } from '../entries/entry-form';
import { History } from './history';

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

describe('History', () => {
  const listPage =
    vi.fn<(...args: Parameters<EntryDataService['listPage']>) => Promise<EntryPage>>();
  let fixture: ComponentFixture<History>;
  let view: HTMLElement;

  beforeEach(() => {
    listPage.mockReset().mockResolvedValue({ entries: [second, first], nextCursor: null });
    TestBed.configureTestingModule({
      imports: [History],
      providers: [provideRouter([]), { provide: EntryDataService, useValue: { listPage } }],
    });
    fixture = TestBed.createComponent(History);
    view = fixture.nativeElement as HTMLElement;
  });

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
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
    clickButton('Corregir', view.querySelectorAll('li')[1]!);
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
