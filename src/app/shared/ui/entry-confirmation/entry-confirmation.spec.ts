import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { QuantityEntry } from '../../../core/models/entry.model';
import { EntryConfirmation } from './entry-confirmation';

registerLocaleData(localeEs);

const entry: QuantityEntry = {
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

describe('EntryConfirmation', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    TestBed.configureTestingModule({
      imports: [EntryConfirmation],
      providers: [{ provide: LOCALE_ID, useValue: 'es-ES' }],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('restarts the confirmation for consecutive saves with the same amount', () => {
    const fixture = TestBed.createComponent(EntryConfirmation);
    const element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('entry', entry);
    fixture.detectChanges();
    const firstAnnouncement = element.querySelector('[role=status]')?.firstElementChild;
    expect(firstAnnouncement).toBeTruthy();
    expect(element.querySelector('.confirmation')?.textContent).toContain('+1 guardado');

    vi.advanceTimersByTime(2500);
    fixture.componentRef.setInput('entry', { ...entry, id: 'second' });
    fixture.detectChanges();
    expect(element.querySelector('[role=status]')?.firstElementChild).not.toBe(firstAnnouncement);
    vi.advanceTimersByTime(1500);
    fixture.detectChanges();
    expect(element.querySelector('.confirmation')?.textContent).toContain('+1 guardado');

    vi.advanceTimersByTime(2500);
    fixture.detectChanges();
    expect(element.querySelector('.confirmation')).toBeNull();
  });

  it('distinguishes a backdated save from a correction', () => {
    const fixture = TestBed.createComponent(EntryConfirmation);
    const element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('today', '2026-12-02');
    fixture.componentRef.setInput('entry', entry);
    fixture.detectChanges();
    expect(element.querySelector('.confirmation')?.textContent).toContain('Guardado el');

    fixture.componentRef.setInput('action', 'corrected');
    fixture.componentRef.setInput('entry', { ...entry, amount: 2 });
    fixture.detectChanges();
    expect(element.querySelector('.confirmation')?.textContent).toContain('Registro corregido');
  });

  it('keeps a quick confirmation visible until it is replaced by the undo result', () => {
    const fixture = TestBed.createComponent(EntryConfirmation);
    const element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('entry', entry);
    fixture.componentRef.setInput('persistent', true);
    fixture.detectChanges();

    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(element.querySelector('.confirmation')?.textContent).toContain('+1 guardado');

    fixture.componentRef.setInput('action', 'undone');
    fixture.componentRef.setInput('persistent', false);
    fixture.detectChanges();
    expect(element.querySelector('[role=status]')?.textContent).toContain('Registro deshecho');
    vi.advanceTimersByTime(4000);
    fixture.detectChanges();
    expect(element.querySelector('.confirmation')).toBeNull();
  });
});
