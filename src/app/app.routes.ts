import { Routes } from '@angular/router';

import { Categories } from './features/categories/categories';
import { Dashboard } from './features/dashboard/dashboard';
import { History } from './features/history/history';
import { Settings } from './features/settings/settings';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard, title: 'MARGEN — Dashboard' },
  { path: 'categories', component: Categories, title: 'MARGEN — Categorías' },
  { path: 'history', component: History, title: 'MARGEN — Historial' },
  { path: 'settings', component: Settings, title: 'MARGEN — Ajustes' },
  { path: '**', redirectTo: 'dashboard' },
];
