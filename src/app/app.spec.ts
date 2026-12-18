import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { App } from './app';
import { routes } from './app.routes';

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
