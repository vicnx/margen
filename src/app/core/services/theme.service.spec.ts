import { TestBed } from '@angular/core/testing';

import { DEFAULT_ACCENT, DEFAULT_THEME } from '../models/theme.model';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset['theme'] = '';
    document.documentElement.dataset['accent'] = '';
    TestBed.configureTestingModule({});
  });

  it('uses Graphite and Emerald by default', () => {
    const service = TestBed.inject(ThemeService);
    TestBed.flushEffects();

    expect(service.theme()).toBe(DEFAULT_THEME);
    expect(service.accent()).toBe(DEFAULT_ACCENT);
    expect(document.documentElement.dataset['theme']).toBe('graphite');
    expect(document.documentElement.dataset['accent']).toBe('emerald');
  });

  it('persists theme and accent changes independently', () => {
    const service = TestBed.inject(ThemeService);
    service.setTheme('midnight');
    service.setAccent('amber');
    TestBed.flushEffects();

    expect(document.documentElement.dataset['theme']).toBe('midnight');
    expect(document.documentElement.dataset['accent']).toBe('amber');

    const stored = JSON.parse(localStorage.getItem('margen.preferences.v1') ?? '{}') as {
      theme?: string;
      accent?: string;
    };
    expect(stored.theme).toBe('midnight');
    expect(stored.accent).toBe('amber');
  });

  it('ignores invalid persisted values safely', () => {
    localStorage.setItem(
      'margen.preferences.v1',
      JSON.stringify({ theme: 'invalid-theme', accent: 42 }),
    );

    const service = TestBed.inject(ThemeService);
    expect(service.theme()).toBe(DEFAULT_THEME);
    expect(service.accent()).toBe(DEFAULT_ACCENT);
  });
});

