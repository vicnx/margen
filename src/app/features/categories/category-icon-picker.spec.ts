import { TestBed } from '@angular/core/testing';
import { CategoryIconPicker } from './category-icon-picker';
import { CATEGORY_ICON_GROUPS } from './category-icons';

describe('CategoryIconPicker', () => {
  it('keeps existing icons and unique choices', () => {
    const emojis = CATEGORY_ICON_GROUPS.flatMap((group) => group.icons.map((item) => item.emoji));
    expect(new Set(emojis).size).toBe(emojis.length);
    expect(emojis).toEqual(
      expect.arrayContaining(['🍽️', '🚬', '🛒', '🏠', '🚗', '☕', '💊', '🎮', '✈️', '🐾']),
    );
  });

  it('shows all icons together and marks the current choice', () => {
    const fixture = TestBed.createComponent(CategoryIconPicker);
    fixture.componentRef.setInput('icon', '🐾');
    fixture.detectChanges();
    const view: HTMLElement = fixture.nativeElement;
    expect(view.querySelectorAll('.icon-option')).toHaveLength(80);
    expect(view.querySelector('[aria-pressed=true]')?.textContent?.trim()).toBe('🐾');
    const picker = view.querySelector('dialog')!;
    picker.close = vi.fn();
    view.querySelector<HTMLButtonElement>('[aria-label="Café"]')!.click();
    fixture.detectChanges();
    expect(picker.close).toHaveBeenCalledOnce();
    expect(fixture.componentInstance.icon()).toBe('☕');
    expect(view.querySelector('fieldset')?.textContent).toContain('Café');
  });
});
