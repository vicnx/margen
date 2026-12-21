import { TestBed } from '@angular/core/testing';
import { MascotCharacter } from './mascot-character';

describe('MascotCharacter', () => {
  it('greets on tap and can respond without motion', () => {
    const fixture = TestBed.createComponent(MascotCharacter);
    const ref = fixture.componentRef;
    ref.setInput('mascot', 'miga');
    ref.setInput('mood', 'happy');
    ref.setInput('animated', true);
    ref.setInput('reaction', null);
    fixture.detectChanges();
    const view: HTMLElement = fixture.nativeElement;
    const button = view.querySelector('button')!;
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(view.querySelector('[data-action="bounce"]')).not.toBeNull();
    ref.setInput('animated', false);
    fixture.detectChanges();
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(view.querySelector('[data-action]')).toBeNull();
  });
});
