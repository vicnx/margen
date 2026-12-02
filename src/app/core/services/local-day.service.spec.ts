import { TestBed } from '@angular/core/testing';

import { LocalDayService } from './local-day.service';

describe('LocalDayService', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 11, 1, 23, 59));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('updates the day as soon as the document becomes visible', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    const service = TestBed.inject(LocalDayService);
    expect(service.today()).toBe('2026-12-01');

    vi.setSystemTime(new Date(2026, 11, 2, 0, 0));
    document.dispatchEvent(new Event('visibilitychange'));
    expect(service.today()).toBe('2026-12-01');

    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(service.today()).toBe('2026-12-02');
  });

  it.each(['focus', 'pageshow'])(
    'updates the day on %s and stops listening on destroy',
    (event) => {
      vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
      const service = TestBed.inject(LocalDayService);

      vi.setSystemTime(new Date(2026, 11, 2, 0, 0));
      window.dispatchEvent(new Event(event));
      expect(service.today()).toBe('2026-12-02');

      TestBed.resetTestingModule();
      vi.setSystemTime(new Date(2026, 11, 3, 0, 0));
      window.dispatchEvent(new Event(event));
      expect(service.today()).toBe('2026-12-02');
    },
  );
});
