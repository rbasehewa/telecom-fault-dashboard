import { Routes } from '@angular/router';
export const SITES_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./sites-page/sites-page').then(m => m.SitesPage) }
];
