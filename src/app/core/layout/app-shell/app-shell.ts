import { ViewportScroller } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideClock,
  LucideDynamicIcon,
  LucideLayers,
  LucideLayoutDashboard,
  LucideSlidersHorizontal,
} from '@lucide/angular';

import { NavItem } from '../../models/navigation.model';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShell {
  private readonly router = inject(Router);
  private readonly scroller = inject(ViewportScroller);

  protected readonly navItems: readonly NavItem[] = [
    { label: 'Inicio', route: '/dashboard', icon: LucideLayoutDashboard },
    { label: 'Categorías', route: '/categories', icon: LucideLayers },
    { label: 'Historial', route: '/history', icon: LucideClock },
    { label: 'Ajustes', route: '/settings', icon: LucideSlidersHorizontal },
  ];

  protected returnToTop(route: string): void {
    if (this.router.url === route) this.scroller.scrollToPosition([0, 0]);
  }
}
