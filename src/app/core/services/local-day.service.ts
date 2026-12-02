import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';

import { getTodayKey } from '../utils/period';

@Injectable({ providedIn: 'root' })
export class LocalDayService {
  private readonly currentDay = signal(getTodayKey());
  readonly today = this.currentDay.asReadonly();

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
