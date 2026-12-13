import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth';

export const AuthGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
debugger;
  if (authService.isAuthenticated()) {
    return true;
  }
  console.log('AuthGuard: Redirecting to login');
  return router.navigate(['/login']);
};