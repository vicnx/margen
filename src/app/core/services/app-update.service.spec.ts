import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { vi } from 'vitest';

import { AppUpdateService } from './app-update.service';

describe('AppUpdateService', () => {
  const versionUpdates = new Subject<VersionEvent>();
  const checkForUpdate = vi.fn<() => Promise<boolean>>();
  const worker = Object.assign(new EventTarget(), { controller: {} });
  const navigator = { onLine: true, serviceWorker: worker };
  const reload = vi.fn();
  const window = Object.assign(new EventTarget(), { navigator, location: { reload } });
  const document = Object.assign(new EventTarget(), {
    defaultView: window,
    visibilityState: 'visible',
  });

  beforeEach(() => {
    vi.useFakeTimers();
    navigator.onLine = true;
    document.visibilityState = 'visible';
    checkForUpdate.mockReset().mockResolvedValue(false);
    reload.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: DOCUMENT, useValue: document },
        { provide: SwUpdate, useValue: { isEnabled: true, checkForUpdate, versionUpdates } },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('checks on startup and again when returning after five minutes', async () => {
    TestBed.inject(AppUpdateService);
    expect(checkForUpdate).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(60_000);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(checkForUpdate).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(240_000);
    document.visibilityState = 'hidden';
    document.dispatchEvent(new Event('visibilitychange'));
    expect(checkForUpdate).toHaveBeenCalledOnce();
    document.visibilityState = 'visible';
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pageshow'));
    expect(checkForUpdate).toHaveBeenCalledTimes(2);
  });

  it('reports an offline manual check and resumes after reconnecting', async () => {
    navigator.onLine = false;
    const service = TestBed.inject(AppUpdateService);
    await service.check(true);
    expect(service.status()).toBe('offline');
    expect(checkForUpdate).not.toHaveBeenCalled();

    navigator.onLine = true;
    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    await service.check(true);
    expect(checkForUpdate).toHaveBeenCalledTimes(2);
    expect(service.status()).toBe('current');
  });

  it('keeps the existing page until the user applies a ready version', async () => {
    const service = TestBed.inject(AppUpdateService);
    service.reload();
    expect(reload).not.toHaveBeenCalled();
    versionUpdates.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'previous' },
      latestVersion: { hash: 'new' },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(service.ready()).toBe(true);
    expect(reload).not.toHaveBeenCalled();
    service.reload();
    expect(reload).toHaveBeenCalledOnce();
  });
});
