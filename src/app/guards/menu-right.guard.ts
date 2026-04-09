import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AdminService } from '../services/admin.service';

export const menuRightGuard: CanActivateFn = (route, state) => {
    const adminService = inject(AdminService);
    const router = inject(Router);

    // Pass the full URL (without query params) to the access check
    const url = state.url.split('?')[0];

    if (adminService.hasRouteAccess(url)) {
        return true;
    }

    // Redirect to unauthorized page if access denied
    router.navigate(['/laundry/unauthorized']);
    return false;
};
