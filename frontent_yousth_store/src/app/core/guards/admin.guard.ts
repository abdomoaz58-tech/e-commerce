import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  
  // Logic: In a real app, you would check a user role from your AuthService
  const isAdmin = localStorage.getItem('userRole') === 'admin';

  if (isAdmin) {
    return true;
  }

  // Redirect non-admins back home
  return router.createUrlTree(['/home']);
};
