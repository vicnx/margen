import { ViewportScroller } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { icons } from '../../models/icons';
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
    { label: 'Inicio', route: '/dashboard', icon: icons.layoutDashboard },
    { label: 'Categorías', route: '/categories', icon: icons.layers },
    { label: 'Actividad', route: '/activity', icon: icons.clock },
    { label: 'Ajustes', route: '/settings', icon: icons.slidersHorizontal },
  ];

  protected returnToTop(route: string): void {
    if (this.router.url === route) this.scroller.scrollToPosition([0, 0]);
  }
}
