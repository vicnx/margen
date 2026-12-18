import { Routes } from '@angular/router';

import { Dashboard } from './features/dashboard/dashboard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard, title: 'MARGEN — Inicio' },
  {
    path: 'categories',
    loadComponent: () =>
      import('./features/categories/categories').then((module) => module.Categories),
    title: 'MARGEN — Categorías',
  },
  {
    path: 'categories/:id',
    loadComponent: () =>
      import('./features/categories/category-detail').then((module) => module.CategoryDetail),
    title: 'MARGEN — Detalle de categoría',
  },
  {
    path: 'history',
    loadComponent: () => import('./features/history/history').then((module) => module.History),
    title: 'MARGEN — Historial',
  },
  {
    path: 'me-deben',
    loadComponent: () =>
      import('./features/receivables/receivables').then((module) => module.Receivables),
    title: 'MARGEN — Me deben',
  },
  {
    path: 'settings',
    loadComponent: () => import('./features/settings/settings').then((module) => module.Settings),
    title: 'MARGEN — Ajustes',
  },
  { path: '**', redirectTo: 'dashboard' },
];
