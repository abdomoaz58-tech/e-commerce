import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const isAdmin = localStorage.getItem('userRole') === 'admin';
  if (isAdmin) {
    return true;
  }
  return router.createUrlTree(['/home']);
};
