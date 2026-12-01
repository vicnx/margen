import { LucideIcon } from '@lucide/angular';

export interface NavItem {
  readonly label: string;
  readonly route: string;
  readonly icon: LucideIcon;
}

