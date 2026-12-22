export const DRIVE_COPY_LIMIT = 10;

export interface DriveCopy {
  readonly id: string;
  readonly createdTime: string;
}

export interface DrivePage {
  readonly files: DriveCopy[];
  readonly nextPageToken?: string;
}

export interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number | string;
  scope?: string;
  error?: string;
}

export interface GoogleOAuth {
  initTokenClient(options: {
    client_id: string;
    scope: string;
    include_granted_scopes: false;
    prompt: 'select_account' | '';
    login_hint?: string;
    callback: (response: GoogleTokenResponse) => void;
    error_callback: (error: { type: string }) => void;
  }): { requestAccessToken(): void };
}
