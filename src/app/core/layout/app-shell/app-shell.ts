import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideClock,
  LucideDynamicIcon,
  LucideGauge,
  LucideLayers,
  LucideLayoutDashboard,
  LucideSlidersHorizontal,
} from '@lucide/angular';

import { NavItem } from '../../models/navigation.model';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, LucideGauge],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShell {
  protected readonly navItems: readonly NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: LucideLayoutDashboard },
    { label: 'Categorías', route: '/categories', icon: LucideLayers },
    { label: 'Historial', route: '/history', icon: LucideClock },
    { label: 'Ajustes', route: '/settings', icon: LucideSlidersHorizontal },
  ];
}
