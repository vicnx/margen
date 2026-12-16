import { Category } from './category-data.model';
import { Entry } from './entry.model';
import { MascotId } from './mascot.model';
import { Receivable } from './receivable.model';
import { ThemePreferences } from './theme.model';

export const BACKUP_FORMAT = 'margen-backup';
export const LEGACY_BACKUP_VERSION = 1;
export const BACKUP_VERSION = 2;

interface BackupContent {
  readonly format: typeof BACKUP_FORMAT;
  readonly exportedAt: string;
  readonly categories: readonly Category[];
  readonly entries: readonly Entry[];
  readonly preferences: ThemePreferences & { readonly mascot?: MascotId };
}

export type CurrentBackup = BackupContent & {
  readonly version: typeof BACKUP_VERSION;
  readonly receivables: readonly Receivable[];
};

export type MargenBackup =
  CurrentBackup | (BackupContent & { readonly version: typeof LEGACY_BACKUP_VERSION });
