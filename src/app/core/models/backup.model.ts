import { Category } from './category-data.model';
import { Entry } from './entry.model';
import { ThemePreferences } from './theme.model';

export const BACKUP_FORMAT = 'margen-backup';
export const BACKUP_VERSION = 1;

export interface MargenBackup {
  readonly format: typeof BACKUP_FORMAT;
  readonly version: typeof BACKUP_VERSION;
  readonly exportedAt: string;
  readonly categories: readonly Category[];
  readonly entries: readonly Entry[];
  readonly preferences: ThemePreferences;
}
