import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SwUpdate } from '@angular/service-worker';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent, merge } from 'rxjs';

type CheckStatus = 'idle' | 'checking' | 'current' | 'offline' | 'starting' | 'failed';
const automaticCheckInterval = 5 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class AppUpdateService {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly updates = inject(SwUpdate, { optional: true });
  private readonly readyState = signal(false);
  private readonly statusState = signal<CheckStatus>('idle');
  private lastCheck = -Infinity;

  readonly enabled = this.updates?.isEnabled === true;
  readonly ready = this.readyState.asReadonly();
  readonly status = this.statusState.asReadonly();

  constructor() {
    const destroyRef = inject(DestroyRef);
    if (!this.updates?.isEnabled || !this.window) return;

    this.updates.versionUpdates.pipe(takeUntilDestroyed(destroyRef)).subscribe((event) => {
      if (event.type === 'VERSION_READY') this.readyState.set(true);
    });

    merge(
      fromEvent(this.document, 'visibilitychange'),
      fromEvent(this.window, 'pageshow'),
      fromEvent(this.window, 'online'),
      fromEvent(this.window.navigator.serviceWorker, 'controllerchange'),
    )
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => {
        if (this.document.visibilityState === 'visible') void this.check();
      });

    if (this.document.visibilityState === 'visible') void this.check();
  }

  async check(manual = false): Promise<void> {
    if (!this.updates?.isEnabled || !this.window || this.ready() || this.status() === 'checking')
      return;
    if (!manual && Date.now() - this.lastCheck < automaticCheckInterval) return;
    if (!this.window.navigator.onLine) {
      this.statusState.set(manual ? 'offline' : 'idle');
      return;
    }
    if (!this.window.navigator.serviceWorker.controller) {
      this.statusState.set(manual ? 'starting' : 'idle');
      return;
    }

    this.lastCheck = Date.now();
    this.statusState.set('checking');
    try {
      if (await this.updates.checkForUpdate()) this.readyState.set(true);
      this.statusState.set(manual && !this.ready() ? 'current' : 'idle');
    } catch {
      this.statusState.set(manual && !this.ready() ? 'failed' : 'idle');
    }
  }

  reload(): void {
    if (this.ready()) this.window?.location.reload();
  }
}
