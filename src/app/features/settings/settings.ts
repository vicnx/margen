import { Component, inject } from '@angular/core';
import { LucideCheck, LucidePalette, LucideRotateCcw, LucideSparkles } from '@lucide/angular';

import { StatusPreview } from '../../core/models/category.model';
import {
  ACCENT_OPTIONS,
  AccentId,
  THEME_OPTIONS,
  ThemeId,
} from '../../core/models/theme.model';
import { ThemeService } from '../../core/services/theme.service';
import { Button } from '../../shared/ui/button/button';
import { Card } from '../../shared/ui/card/card';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ProgressBar } from '../../shared/ui/progress-bar/progress-bar';
import { SettingsCredits } from './settings-credits';

@Component({
  selector: 'app-settings',
  imports: [PageHeader, Card, ProgressBar, Button, SettingsCredits, LucidePalette, LucideSparkles, LucideCheck, LucideRotateCcw],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  protected readonly themeService = inject(ThemeService);

  protected readonly themes = THEME_OPTIONS;
  protected readonly accents = ACCENT_OPTIONS;

  protected readonly statusPreviews: readonly StatusPreview[] = [
    { label: 'En margen', range: '< 80 %', percentage: 52, status: 'normal' },
    { label: 'Aviso', range: '80 % – 99,9 %', percentage: 87, status: 'warning' },
    { label: 'Límite excedido', range: '>= 100 %', percentage: 112, status: 'exceeded' },
  ];

  protected selectTheme(theme: ThemeId): void {
    this.themeService.setTheme(theme);
  }

  protected selectAccent(accent: AccentId): void {
    this.themeService.setAccent(accent);
  }

  protected resetPreferences(): void {
    this.themeService.resetDefaults();
  }
}
