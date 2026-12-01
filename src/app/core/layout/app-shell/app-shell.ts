import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideClock,
  LucideDynamicIcon,
  LucideGauge,
  LucideLayers,
  LucideLayoutDashboard,
  LucidePalette,
  LucideSlidersHorizontal,
} from '@lucide/angular';

import { NavItem } from '../../models/navigation.model';
import { THEME_OPTIONS } from '../../models/theme.model';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, LucideGauge, LucidePalette],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShell {
  private readonly themeService = inject(ThemeService);

  protected readonly navItems: readonly NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: LucideLayoutDashboard },
    { label: 'Categorías', route: '/categories', icon: LucideLayers },
    { label: 'Historial', route: '/history', icon: LucideClock },
    { label: 'Ajustes', route: '/settings', icon: LucideSlidersHorizontal },
  ];

  protected readonly activeThemeLabel = computed(() => {
    const currentId = this.themeService.theme();
    return THEME_OPTIONS.find((item) => item.id === currentId)?.label ?? 'Graphite';
  });
}
