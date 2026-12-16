import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, InjectionToken, inject, signal } from '@angular/core';
import { GoogleOAuth, GoogleTokenResponse } from '../models/drive.model';

// Identificador público del cliente web. Consulta docs/GOOGLE_DRIVE.md.
export const DRIVE_CLIENT_ID = new InjectionToken<string>('Google Drive client ID', {
  providedIn: 'root',
  factory: () => '144864585058-500f3383ed79lbhb6n4lk0eg81smgn47.apps.googleusercontent.com',
});

const scope = 'https://www.googleapis.com/auth/drive.appdata';

@Injectable()
export class DriveAuthService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly clientId = inject(DRIVE_CLIENT_ID);
  private token = '';
  private expiresAt = 0;
  private expiryTimer?: ReturnType<typeof setTimeout>;
  private readonly active = signal(false);
  readonly connected = this.active.asReadonly();
  readonly ready = signal(!!this.oauth);
  readonly configured = /^[\w-]+\.apps\.googleusercontent\.com$/.test(this.clientId);
  readonly secure = this.document.defaultView?.isSecureContext === true;

  constructor() {
    this.destroyRef.onDestroy(() => this.disconnect());
  }

  private get oauth(): GoogleOAuth | undefined {
    const browser = this.document.defaultView as
      | (Window & {
          google?: { accounts?: { oauth2?: GoogleOAuth } };
        })
      | null;
    return browser?.google?.accounts?.oauth2;
  }

  // Separar la carga del SDK mantiene la apertura de la ventana en el gesto del usuario.
  async prepare(): Promise<void> {
    if (!this.configured || !this.secure)
      throw new Error('Revisa la configuración de Google Drive.');
    if (!this.oauth) {
      const script = this.document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      await new Promise<void>((resolve, reject) => {
        const finish = () => {
          clearTimeout(timer);
          script.onload = script.onerror = null;
          if (this.oauth) resolve();
          else {
            script.remove();
            reject(
              new Error('No se pudo cargar Google. Comprueba tu conexión y vuelve a intentarlo.'),
            );
          }
        };
        const timer = setTimeout(finish, 15000);
        script.onload = script.onerror = finish;
        this.document.head.append(script);
      });
    }
    this.ready.set(true);
  }

  async connect(): Promise<void> {
    const oauth = this.oauth;
    if (!oauth || !this.ready()) throw new Error('Primero prepara la conexión con Google.');
    const response = await new Promise<GoogleTokenResponse>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error('La autorización ha caducado. Vuelve a intentarlo.')),
        120000,
      );
      try {
        oauth
          .initTokenClient({
            client_id: this.clientId,
            scope,
            include_granted_scopes: false,
            prompt: 'select_account',
            callback: (result) => {
              clearTimeout(timer);
              resolve(result);
            },
            error_callback: (error) => {
              clearTimeout(timer);
              reject(
                new Error(
                  error.type === 'popup_closed'
                    ? 'Has cerrado la ventana de Google.'
                    : 'Permite las ventanas emergentes para conectar con Google.',
                ),
              );
            },
          })
          .requestAccessToken();
      } catch {
        clearTimeout(timer);
        reject(new Error('No se pudo iniciar la autorización de Google.'));
      }
    });
    if (this.destroyRef.destroyed) throw new Error('Se cerró la pantalla de Ajustes.');
    const duration = Number(response.expires_in) * 1000 - 30000;
    if (
      response.error ||
      !response.access_token ||
      !response.scope?.split(' ').includes(scope) ||
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      throw new Error('Google no concedió acceso a las copias de MARGEN. Vuelve a conectar.');
    }
    this.disconnect();
    this.token = response.access_token;
    this.expiresAt = Date.now() + duration;
    this.active.set(true);
    this.expiryTimer = setTimeout(() => this.disconnect(), duration);
  }

  authorization(): string {
    if (!this.token || Date.now() >= this.expiresAt) {
      this.disconnect();
      throw new Error('La sesión de Google ha caducado. Vuelve a conectar.');
    }
    return 'Bearer ' + this.token;
  }

  disconnect(): void {
    clearTimeout(this.expiryTimer);
    this.token = '';
    this.expiresAt = 0;
    this.active.set(false);
  }
}
