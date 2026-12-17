import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, InjectionToken, inject, signal } from '@angular/core';
import { GoogleOAuth, GoogleTokenResponse } from '../models/drive.model';

// Identificador público del cliente web. Consulta docs/GOOGLE_DRIVE.md.
export const DRIVE_CLIENT_ID = new InjectionToken<string>('Google Drive client ID', {
  providedIn: 'root',
  factory: () => '144864585058-500f3383ed79lbhb6n4lk0eg81smgn47.apps.googleusercontent.com',
});

const scope = 'https://www.googleapis.com/auth/drive.appdata';

const accountKey = 'margen.drive.account';

@Injectable({ providedIn: 'root' })
export class DriveAuthService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly clientId = inject(DRIVE_CLIENT_ID);
  private token = '';
  private expiresAt = 0;
  private expiryTimer?: ReturnType<typeof setTimeout>;
  private readonly active = signal(false);
  readonly connected = this.active.asReadonly();
  readonly remembered = signal(this.readAccount());
  readonly configured = /^[\w-]+\.apps\.googleusercontent\.com$/.test(this.clientId);
  readonly secure = this.document.defaultView?.isSecureContext === true;

  constructor() {
    this.destroyRef.onDestroy(() => this.expire());
  }

  private get oauth(): GoogleOAuth | undefined {
    const browser = this.document.defaultView as
      | (Window & {
          google?: { accounts?: { oauth2?: GoogleOAuth } };
        })
      | null;
    return browser?.google?.accounts?.oauth2;
  }

  private async prepare(): Promise<void> {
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
  }

  async connect(changeAccount = false): Promise<void> {
    if (!this.oauth) await this.prepare();
    const hint = changeAccount ? '' : this.remembered();
    const oauth = this.oauth;
    if (!oauth) throw new Error('No se pudo cargar Google. Vuelve a intentarlo.');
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
            prompt: hint ? '' : 'select_account',
            login_hint: hint || undefined,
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
                    : 'Pulsa de nuevo para abrir Google. Si sigue bloqueado, permite las ventanas emergentes.',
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
    if (this.destroyRef.destroyed) throw new Error('Se cerró la aplicación.');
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
    this.expire();
    this.token = response.access_token;
    this.expiresAt = Date.now() + duration;
    this.active.set(true);
    this.expiryTimer = setTimeout(() => this.expire(), duration);
  }

  authorization(): string {
    if (!this.token || Date.now() >= this.expiresAt) {
      this.expire();
      throw new Error('La sesión de Google ha caducado. Vuelve a conectar.');
    }
    return 'Bearer ' + this.token;
  }

  private readAccount(): string {
    try {
      const email = this.document.defaultView?.localStorage.getItem(accountKey) ?? '';
      return email.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(email) ? email : '';
    } catch {
      return '';
    }
  }

  rememberAccount(email: string): void {
    this.remembered.set(email);
    try {
      const storage = this.document.defaultView?.localStorage;
      if (email) storage?.setItem(accountKey, email);
      else storage?.removeItem(accountKey);
    } catch {
      // Si el navegador bloquea el almacenamiento, solo se recuerda durante esta sesión.
    }
  }

  disconnect(): void {
    this.expire();
    this.rememberAccount('');
  }

  expire(): void {
    clearTimeout(this.expiryTimer);
    this.token = '';
    this.expiresAt = 0;
    this.active.set(false);
  }
}
