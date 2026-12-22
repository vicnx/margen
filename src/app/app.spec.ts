import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { App } from './app';
import { routes } from './app.routes';
import { MargenDatabase } from './core/services/margen-database';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('keeps the menu visible during startup and reports a storage failure', async () => {
    const open = vi.fn().mockRejectedValue(new Error('Almacenamiento no disponible'));
    TestBed.overrideProvider(MargenDatabase, { useValue: { open } });
    const fixture = TestBed.createComponent(App);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();

    expect(page.querySelector('nav')).not.toBeNull();
    expect(page.querySelector('[role=status]')?.textContent).toContain('Abriendo');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(page.querySelector('[role=alert]')?.textContent).toContain('datos locales');
    expect(page.querySelector('router-outlet')).toBeNull();
    expect(open).toHaveBeenCalledOnce();
  });

  it('scrolls to the top when reselecting the current mobile tab', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/dashboard');
    await fixture.whenStable();

    const page: HTMLElement = fixture.nativeElement;
    const tabs = page.querySelectorAll<HTMLAnchorElement>('.mobile-nav a');
    expect(tabs).toHaveLength(4);
    expect(tabs[0].getAttribute('aria-current')).toBe('page');

    const scroll = vi
      .spyOn(TestBed.inject(ViewportScroller), 'scrollToPosition')
      .mockImplementation(() => {});
    tabs[0].click();
    await fixture.whenStable();
    expect(scroll).toHaveBeenCalledWith([0, 0]);
  });

  it('should render MARGEN brand in shell', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('MARGEN');
  });
});
