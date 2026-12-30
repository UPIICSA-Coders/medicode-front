import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import type { UserRole } from '../models/user.model';
import { Auth } from './auth';

export function roleGuard(allowedRoles: readonly UserRole[]): CanActivateFn {
  return () => {
    const auth = inject(Auth);
    const router = inject(Router);

    const role = auth.userRole();
    if (role !== null && allowedRoles.includes(role)) {
      return true;
    }

    return router.createUrlTree([auth.isAuthenticated() ? '/home' : '/login']);
  };
}
