import { DestroyRef, Injectable, inject, signal } from '@angular/core';

import { getTodayKey } from '../utils/period';

@Injectable({ providedIn: 'root' })
export class LocalDayService {
  private readonly currentDay = signal(getTodayKey());
  readonly today = this.currentDay.asReadonly();

  constructor() {
    const timer = globalThis.setInterval(() => this.refresh(), 60_000);
    inject(DestroyRef).onDestroy(() => globalThis.clearInterval(timer));
  }

  refresh(): string {
    const today = getTodayKey();
    this.currentDay.set(today);
    return today;
  }
}
