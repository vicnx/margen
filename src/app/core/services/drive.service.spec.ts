import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CurrentBackup } from '../models/backup.model';
import { GoogleOAuth, GoogleTokenResponse } from '../models/drive.model';
import { DRIVE_CLIENT_ID, DriveAuthService } from './drive-auth.service';
import { DriveService } from './drive.service';

const scope = 'https://www.googleapis.com/auth/drive.appdata';
const time = '2026-03-01T10:00:00.000Z';
const file = { id: 'demo-1', createdTime: time };
const backup: CurrentBackup = {
  format: 'margen-backup',
  version: 2,
  exportedAt: time,
  categories: [],
  entries: [],
  receivables: [],
  preferences: { theme: 'light', accent: 'amber', mascot: 'nimbo' },
};
const upload = 'https://www.googleapis.com/upload/drive/v3/files?upload_id=test';

describe('Google Drive', () => {
  const request = vi.fn<typeof fetch>();
  const optionsUsed = vi.fn();
  let auth: DriveAuthService;
  let drive: DriveService;
  let response: GoogleTokenResponse;

  beforeEach(() => {
    localStorage.removeItem('margen.drive.account');
    optionsUsed.mockClear();
    response = { scope, access_token: 'test-only', expires_in: '3600' };
    const oauth2: GoogleOAuth = {
      initTokenClient: (options) => ({
        requestAccessToken: () => {
          optionsUsed(options);
          options.callback(response);
        },
      }),
    };
    vi.stubGlobal('google', { accounts: { oauth2 } });
    vi.stubGlobal('fetch', request.mockReset());
    TestBed.configureTestingModule({
      providers: [
        DriveAuthService,
        DriveService,
        { provide: DRIVE_CLIENT_ID, useValue: 'test.apps.googleusercontent.com' },
      ],
    });
    auth = TestBed.inject(DriveAuthService);
    drive = TestBed.inject(DriveService);
  });

  afterEach(() => {
    localStorage.removeItem('margen.drive.account');
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('requires explicit appdata permission', async () => {
    response.scope = 'other';
    await expect(auth.connect()).rejects.toThrow('no concedió');
    expect(auth.connected()).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  it('drops the session before expiry and when disconnected', async () => {
    vi.useFakeTimers();
    await auth.connect();
    expect(auth.connected()).toBe(true);
    vi.advanceTimersByTime(3570000);
    expect(auth.connected()).toBe(false);
    await auth.connect();
    auth.disconnect();
    await expect(drive.list()).rejects.toThrow('caducado');
    expect(request).not.toHaveBeenCalled();
  });

  it('remembers the email after expiry and forgets it on explicit disconnect', async () => {
    vi.useFakeTimers();
    await auth.connect();
    auth.rememberAccount('demo@example.invalid');
    vi.advanceTimersByTime(3570000);
    expect(auth.connected()).toBe(false);
    expect(auth.remembered()).toBe('demo@example.invalid');
    await auth.connect();
    expect(optionsUsed).toHaveBeenLastCalledWith(
      expect.objectContaining({
        login_hint: 'demo@example.invalid',
        prompt: '',
      }),
    );
    await auth.connect(true);
    expect(optionsUsed).toHaveBeenLastCalledWith(
      expect.objectContaining({
        login_hint: undefined,
        prompt: 'select_account',
      }),
    );
    auth.disconnect();
    expect(auth.remembered()).toBe('');
    expect(localStorage.getItem('margen.drive.account')).toBeNull();
  });

  it('keeps the remembered account when Drive rejects a token', async () => {
    await auth.connect();
    auth.rememberAccount('demo@example.invalid');
    request.mockResolvedValueOnce(new Response(null, { status: 401 }));
    await expect(drive.list()).rejects.toThrow('caducado');
    expect(auth.connected()).toBe(false);
    expect(auth.remembered()).toBe('demo@example.invalid');
  });

  it('lists only the private folder and follows pagination', async () => {
    await auth.connect();
    request.mockResolvedValueOnce(Response.json({ files: [file], nextPageToken: 'more' }));
    expect((await drive.list('page+2')).files).toEqual([file]);
    const [url, options] = request.mock.calls[0];
    const query = new URL(String(url)).searchParams;
    expect(query.get('spaces')).toBe('appDataFolder');
    expect(query.get('pageToken')).toBe('page+2');
    expect(query.get('orderBy')).toBe('createdTime desc');
    expect(options?.headers).toMatchObject({ Authorization: 'Bearer test-only' });
  });

  it('creates a new version and verifies the returned contents', async () => {
    await auth.connect();
    request
      .mockResolvedValueOnce(new Response(null, { headers: { Location: upload } }))
      .mockResolvedValueOnce(Response.json(file))
      .mockResolvedValueOnce(Response.json(backup));
    await expect(drive.save(backup)).resolves.toBe(file.id);
    expect(request.mock.calls[0][1]?.method).toBe('POST');
    expect(JSON.parse(String(request.mock.calls[0][1]?.body)).parents).toEqual(['appDataFolder']);
    expect(request.mock.calls[1][0]).toBe(upload);
    expect(request.mock.calls[1][1]?.body).toBe(JSON.stringify(backup));
    expect(request.mock.calls[2][0]).toContain('/demo-1?alt=media');
  });

  it('reads all pages before cleanup and deletes a validated file by its ID', async () => {
    await auth.connect();
    const older = { ...file, id: 'demo-older' };
    request
      .mockResolvedValueOnce(Response.json({ files: [file], nextPageToken: 'next' }))
      .mockResolvedValueOnce(Response.json({ files: [file, older] }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(drive.listAll()).resolves.toEqual([file, older]);
    await expect(drive.remove({ ...older, id: '../about' })).rejects.toThrow('referencia');
    await drive.remove(older);
    expect(request.mock.calls[0][0]).toContain('pageSize=100');
    expect(request.mock.calls[1][0]).toContain('pageToken=next');
    expect(request.mock.calls[2][0]).toBe('https://www.googleapis.com/drive/v3/files/demo-older');
    expect(request.mock.calls[2][1]?.method).toBe('DELETE');
  });

  it('rejects upload locations outside Drive before sending data', async () => {
    await auth.connect();
    request.mockResolvedValueOnce(
      new Response(null, { headers: { Location: 'https://example.invalid/' } }),
    );
    await expect(drive.save(backup)).rejects.toThrow('dirección');
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('does not confirm a corrupted upload or accept malformed backups', async () => {
    await auth.connect();
    request
      .mockResolvedValueOnce(new Response(null, { headers: { Location: upload } }))
      .mockResolvedValueOnce(Response.json(file))
      .mockResolvedValueOnce(new Response('invalid'))
      .mockResolvedValueOnce(new Response('invalid'));
    await expect(drive.save(backup)).rejects.toThrow('verificar');
    await expect(drive.read(file)).rejects.toThrow('JSON válido');
  });

  it('rejects invalid file references and expires rejected sessions', async () => {
    await auth.connect();
    await expect(drive.read({ ...file, id: '../about' })).rejects.toThrow('referencia');
    expect(request).not.toHaveBeenCalled();
    request.mockResolvedValueOnce(new Response(null, { status: 401 }));
    await expect(drive.list()).rejects.toThrow('caducado');
    expect(auth.connected()).toBe(false);
  });
});
