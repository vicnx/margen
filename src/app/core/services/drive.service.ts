import { Injectable, inject } from '@angular/core';
import { CurrentBackup, MargenBackup } from '../models/backup.model';
import { DriveCopy, DrivePage } from '../models/drive.model';
import { parseBackup } from '../utils/backup';
import { DriveAuthService } from './drive-auth.service';

const api = 'https://www.googleapis.com/drive/v3';
const upload = 'https://www.googleapis.com/upload/drive/v3/files';
const filename = 'margen-backup.json';

@Injectable({ providedIn: 'root' })
export class DriveService {
  private readonly auth = inject(DriveAuthService);

  async account(): Promise<string> {
    const response = await this.request(api + '/about?fields=user(emailAddress)');
    const { user } = await response.json();
    if (typeof user?.emailAddress !== 'string' || !user.emailAddress) {
      throw new Error('No se pudo identificar la cuenta de Drive.');
    }
    return user.emailAddress;
  }

  async list(pageToken?: string, pageSize = 5): Promise<DrivePage> {
    const params = new URLSearchParams({
      spaces: 'appDataFolder',
      q: "trashed = false and mimeType = 'application/json' and name = '" + filename + "'",
      orderBy: 'createdTime desc',
      fields: 'nextPageToken,files(id,createdTime)',
      pageSize: String(pageSize),
    });
    if (pageToken) params.set('pageToken', pageToken);
    const response = await this.request(api + '/files?' + params);
    const page: DrivePage = await response.json();
    if (
      !Array.isArray(page.files) ||
      !page.files.every(validCopy) ||
      (page.nextPageToken !== undefined && typeof page.nextPageToken !== 'string')
    ) {
      throw new Error('No se pudo leer la lista de copias de Drive.');
    }
    return page;
  }

  async listAll(): Promise<DriveCopy[]> {
    const copies = new Map<string, DriveCopy>();
    const seenTokens = new Set<string>();
    let token: string | undefined;
    do {
      const page = await this.list(token, 100);
      for (const copy of page.files) copies.set(copy.id, copy);
      token = page.nextPageToken;
      if (token) {
        if (seenTokens.has(token)) throw new Error('No se pudo completar la lista de Drive.');
        seenTokens.add(token);
      }
    } while (token);
    return [...copies.values()];
  }

  async save(backup: CurrentBackup): Promise<string> {
    const content = JSON.stringify(backup);
    parseBackup(content);
    const session = await this.request(upload + '?uploadType=resumable&fields=id,createdTime', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Upload-Content-Type': 'application/json' },
      body: JSON.stringify({
        name: filename,
        parents: ['appDataFolder'],
        mimeType: 'application/json',
      }),
    });
    const location = session.headers.get('Location');
    if (!location?.startsWith(upload + '?')) {
      throw new Error('Drive no devolvió una dirección de subida válida.');
    }
    const result = await this.request(location, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: content,
    });
    const file: Pick<DriveCopy, 'id'> = await result.json();
    if ((await this.content(file.id)) !== content) {
      throw new Error('No se pudo verificar la nueva copia. Actualiza la lista antes de repetir.');
    }
    return file.id;
  }

  async read(file: DriveCopy): Promise<MargenBackup> {
    return parseBackup(await this.content(file.id));
  }

  async remove(copy: DriveCopy): Promise<void> {
    if (!validId(copy.id)) throw new Error('La referencia de la copia no es válida.');
    await this.request(api + '/files/' + copy.id, { method: 'DELETE' });
  }

  private async content(id: string): Promise<string> {
    if (!validId(id)) throw new Error('La referencia de la copia no es válida.');
    const response = await this.request(api + '/files/' + id + '?alt=media');
    return response.text();
  }

  private async request(url: string, init: RequestInit = {}): Promise<Response> {
    const authorization = this.auth.authorization();
    let response: Response;
    try {
      response = await fetch(url, {
        ...init,
        headers: { ...init.headers, Authorization: authorization },
        signal: AbortSignal.timeout(60000),
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'error',
      });
    } catch {
      throw new Error(
        'No se pudo contactar con Drive. Comprueba tu conexión e inténtalo de nuevo.',
      );
    }
    if (response.status === 401) {
      this.auth.expire();
      throw new Error('La sesión de Google ha caducado. Vuelve a conectar.');
    }
    if (response.status === 403)
      throw new Error(
        'Drive rechazó la operación. Revisa los permisos, la API y el espacio disponible.',
      );
    if (response.status === 404)
      throw new Error('La copia ya no está disponible. Actualiza la lista.');
    if (!response.ok) throw new Error('Drive no pudo completar la operación. Inténtalo más tarde.');
    return response;
  }
}

function validId(id: string): boolean {
  return typeof id === 'string' && /^[\w-]+$/.test(id);
}

function validCopy(file: DriveCopy): boolean {
  return (
    validId(file?.id) &&
    typeof file.createdTime === 'string' &&
    Number.isFinite(Date.parse(file.createdTime))
  );
}
