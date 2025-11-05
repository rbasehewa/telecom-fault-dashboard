// Functional guard that pings /auth/me to confirm session cookie is valid.
// If 200 => allow; if 401 => navigate to /login
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Api } from '../shared/api';
import { catchError, map, of } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const api = inject(Api);
  const router = inject(Router);
  return api.me().pipe(
    map(() => true),
    catchError(() => {
      router.navigateByUrl('/login');
      return of(false);
    })
  );
};
