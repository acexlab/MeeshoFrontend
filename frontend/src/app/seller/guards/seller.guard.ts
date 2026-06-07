import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

export const sellerGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.isSeller()) {
    // Check if seller account is approved or pending.
    // We allow access but the dashboard can display restrictions if status is not 'Approved'.
    return true;
  }

  // Redirect to seller login
  router.navigate(['/seller/login']);
  return false;
};
