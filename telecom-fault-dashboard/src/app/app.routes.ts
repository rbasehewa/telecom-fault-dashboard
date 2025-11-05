// src/app/app.routes.ts
//
// App routing (Angular 21, standalone + lazy routes)
// --------------------------------------------------
// - We want /login to be public.
// - All feature areas are LAZY-LOADED.
// - Protected areas use an auth guard.
// - Prefer `canMatch` for lazy routes so we block download of
//   the lazy chunk when the user is not authenticated.

import { Routes } from '@angular/router';

export const routes: Routes = [
  // Start on /login
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  // Public, lazy standalone component
  { path: 'login', loadComponent: () => import('./auth/login/login').then(m => m.LoginComponent) },

  // Protected, LAZY feature: Sites
  // `canMatch` runs BEFORE Angular resolves the route (and before it downloads the lazy bundle).
  // If the guard says "no", the chunk is not fetched → better perf and information hygiene.
  {
    path: 'sites',
    canMatch: [() => import('./auth/auth.guard').then(m => m.authGuard)],
    loadChildren: () => import('./features/sites/sites.routes').then(m => m.SITES_ROUTES),
  },

  // Protected, LAZY feature: Faults
  // Use canMatch (preferred for lazy) rather than canActivate.
  {
    path: 'faults',
    canMatch: [() => import('./auth/auth.guard').then(m => m.authGuard)],
    loadChildren: () => import('./features/faults/faults.route').then(m => m.FAULTS_ROUTES),
  },

  // Protected, LAZY feature: Reports
  {
    path: 'reports',
    canMatch: [() => import('./auth/auth.guard').then(m => m.authGuard)],
    loadChildren: () => import('./features/reports/reports.routes').then(m => m.REPORTS_ROUTES),
  },

  // Fallback
  { path: '**', redirectTo: 'login' },
];
