import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Entry, QuantityEntry } from '../../core/models/entry.model';
import { EntryDataService } from '../../core/services/entry-data.service';
import { EntryForm } from '../entries/entry-form';
import { History } from './history';

const first: QuantityEntry = {
  id: 'first', categoryId: 'cigarettes', categoryNameSnapshot: 'Cigarros', type: 'quantity',
  unit: 'cigarros', amount: 1, limitSnapshot: 5, period: 'daily', periodKey: '2026-12-01',
  timeZone: 'Europe/Madrid', occurredAt: '2026-12-01T10:00:00Z', note: '',
};
const second: QuantityEntry = {
  ...first, id: 'second', categoryNameSnapshot: 'Otro registro', occurredAt: '2026-12-02T10:00:00Z',
};

describe('History', () => {
  const listAll = vi.fn<() => Promise<Entry[]>>();
  let fixture: ComponentFixture<History>;
  let view: HTMLElement;

  beforeEach(() => {
    listAll.mockReset().mockResolvedValue([second, first]);
    TestBed.configureTestingModule({
      imports: [History],
      providers: [{ provide: EntryDataService, useValue: { listAll } }],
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
    const button = Array.from(scope.querySelectorAll('button'))
      .find((candidate) => candidate.textContent?.trim() === label);
    expect(button).toBeDefined();
    button!.click();
  }

  it('distinguishes a failed first read from an empty history and retries it', async () => {
    listAll.mockRejectedValueOnce(new Error('Read failed'));
    await render();

    expect(view.querySelector('[role=alert]')?.textContent).toContain('No se pudieron cargar');
    expect(view.textContent).not.toContain('aparecerán aquí');

    listAll.mockResolvedValueOnce([]);
    clickButton('Reintentar');
    await render();

    expect(view.querySelector('[role=alert]')).toBeNull();
    expect(view.textContent).toContain('aparecerán aquí');
  });

  it('keeps the saved correction, its new position and the confirmation when refresh fails', async () => {
    await render();
    clickButton('Corregir', view.querySelectorAll('li')[1]!);
    fixture.detectChanges();

    const corrected = { ...first, amount: 3, occurredAt: '2026-12-03T10:00:00Z' };
    listAll.mockRejectedValueOnce(new Error('Refresh failed'));
    const form = fixture.debugElement.query(By.directive(EntryForm)).componentInstance as EntryForm;
    form.saved.emit(corrected);
    await render();

    expect(view.querySelector('[role=alert]')?.textContent).toContain('últimos registros disponibles');
    const rows = view.querySelectorAll('li');
    expect(rows).toHaveLength(2);
    expect(rows[0]?.textContent).toContain('3 cigarros');
    expect(rows[0]?.querySelector('.confirmation')?.textContent).toContain('Registro corregido');

    listAll.mockResolvedValueOnce([corrected, second]);
    clickButton('Reintentar');
    await render();

    expect(view.querySelector('[role=alert]')).toBeNull();
    expect(view.querySelector('li')?.textContent).toContain('3 cigarros');
  });
});
