import { Routes } from '@angular/router';
export const FAULTS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./faults-page/faults-page').then((m) => m.FaultsPage) },
  {
    path: 'create',
    loadComponent: () => import('./create-fault/create-fault').then((m) => m.CreateFault),
  },
  {
    path: ':id',
    loadComponent: () => import('./faults-detail/faults-detail').then((m) => m.FaultsDetail),
  },
];
