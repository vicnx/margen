import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppShell } from './core/layout/app-shell/app-shell';
import { AppUpdateNotice } from './core/layout/app-update-notice/app-update-notice';
import { startDatabase } from './core/services/database-startup';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppShell, AppUpdateNotice],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly startup = startDatabase();
}
