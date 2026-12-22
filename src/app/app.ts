import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppShell } from './core/layout/app-shell/app-shell';
import { startDatabase } from './core/services/database-startup';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppShell],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly startup = startDatabase();
}
