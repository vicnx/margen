import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

import { getTodayKey, shiftCalendarDate } from '../utils/period';

@Injectable({ providedIn: 'root' })
export class LocalDayService {
  private readonly currentDay = signal(getTodayKey());
  readonly today = this.currentDay.asReadonly();

  readonly relativeDays = computed(() => {
    const today = this.today();
    const yesterday = shiftCalendarDate(today, 'daily', -1);
    const dayBeforeYesterday = shiftCalendarDate(yesterday, 'daily', -1);
    return new Map([
      [today, 'Hoy'],
      [yesterday, 'Ayer'],
      [dayBeforeYesterday, 'Anteayer'],
    ]);
  });

  constructor() {
    const document = inject(DOCUMENT);
    const window = document.defaultView;
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') this.refresh();
    };

    document.addEventListener('visibilitychange', refreshWhenVisible);
    window?.addEventListener('focus', refreshWhenVisible);
    window?.addEventListener('pageshow', refreshWhenVisible);

    const timer = globalThis.setInterval(refreshWhenVisible, 60_000);
    inject(DestroyRef).onDestroy(() => {
      globalThis.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      window?.removeEventListener('focus', refreshWhenVisible);
      window?.removeEventListener('pageshow', refreshWhenVisible);
    });
  }

  refresh(): string {
    const today = getTodayKey();
    this.currentDay.set(today);
    return today;
  }
}
