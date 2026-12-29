import { TestBed } from '@angular/core/testing';
import { DateFormatService } from '../../core/services/date-format.service';
import { groupReceivables } from '../../core/utils/receivable-groups';
import { ReceivableForm } from './receivable-form';

describe('ReceivableForm', () => {
  async function render(id?: string) {
    const fixture = TestBed.createComponent(ReceivableForm);
    const date = '2026-03-01';
    const people = groupReceivables(
      ['Ana', 'Luis', 'Marta', 'José', '  ANA  '].map((person, index) => ({
        id: String(index),
        person,
        amountMinorUnits: 125,
        concept: '',
        date,
        paidOn: null,
        createdAt: date,
        updatedAt: date,
      })),
    );
    fixture.componentRef.setInput('editor', {
      id,
      draft: { person: '', amount: '', concept: '', date },
    });
    fixture.componentRef.setInput('people', people);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('fieldError', null);
    fixture.detectChanges();
    await fixture.whenStable();
    const view: HTMLElement = fixture.nativeElement;
    const buttons = () => view.querySelectorAll<HTMLButtonElement>('app-person-suggestions button');
    const person = view.querySelector<HTMLInputElement>('#receivable-person')!;
    const amount = view.querySelector<HTMLInputElement>('#receivable-amount')!;
    return { fixture, buttons, person, amount };
  }

  it('keeps the ISO date while changing its visible format and editing the debt', async () => {
    const { fixture } = await render();
    const view: HTMLElement = fixture.nativeElement;
    const field = view.querySelector('app-date-field')!;
    const picker = field.querySelector('input')!;
    expect(field.textContent).toContain('01/03/2026');
    expect(picker.value).toBe('2026-03-01');
    const dates = TestBed.inject(DateFormatService);
    try {
      dates.setFormat('MM/dd/yyyy');
      fixture.detectChanges();
      expect(field.textContent).toContain('03/01/2026');
      dates.setFormat('yyyy-MM-dd');
      picker.value = '2026-12-17';
      picker.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(field.textContent).toContain('2026-12-17');
    } finally {
      localStorage.removeItem('margen.dateFormat');
    }
  });

  it('offers three grouped names, expands the list and focuses the empty amount', async () => {
    const { fixture, buttons, person, amount } = await render();
    expect(buttons()).toHaveLength(4);
    expect(buttons()[0].textContent).toContain('2,50');
    expect(buttons()[3].textContent).toContain('Ver todas (4)');
    buttons()[3].click();
    fixture.detectChanges();
    expect(buttons()).toHaveLength(5);
    buttons()[3].click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(person.value).toBe('José');
    expect(amount.value).toBe('');
    expect(document.activeElement).toBe(amount);
    expect(buttons()).toHaveLength(0);
  });

  it('filters names and accepts a new one without suggestions', async () => {
    const { fixture, buttons, person } = await render();
    for (const name of ['  JOSÉ ', 'Eva']) {
      person.value = name;
      person.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(buttons()).toHaveLength(name === 'Eva' ? 0 : 1);
    }
    expect(person.value).toBe('Eva');
  });

  it('keeps the edit form free of suggestions', async () => {
    expect((await render('existing')).buttons()).toHaveLength(0);
  });
});
