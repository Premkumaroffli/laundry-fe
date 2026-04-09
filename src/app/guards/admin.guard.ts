import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const adminGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);

    // Get user from localStorage or AuthService
    const userStr = localStorage.getItem('fab_user');
    const user = userStr ? JSON.parse(userStr) : null;

    // Check if user is ID 1 (System Admin) or has is_admin flag
    if (user && user.is_admin === 1 || user.is_admin === true) {
        return true;
    }

    // Redirect to unauthorized page
    router.navigate(['/unauthorized']);
    return false;
};
