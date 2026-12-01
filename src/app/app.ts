import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppShell } from './core/layout/app-shell/app-shell';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppShell],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Inicializa la sincronización del tema y acento al arrancar la aplicación.
  protected readonly themeService = inject(ThemeService);
}
