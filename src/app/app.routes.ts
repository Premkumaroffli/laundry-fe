import { Routes } from '@angular/router';
import { AuthGuard } from '@fabsolution-fe/app/core/guards/auth.guard';
import { menuRightGuard } from './guards/menu-right.guard';
import { MainLayoutComponent } from '@fabsolution-fe/app/layout/main-layout/main-layout.component';

export const routes: Routes = [
    { path: '', redirectTo: 'laundry', pathMatch: 'full' },
    {
        path: 'laundry',
        component: MainLayoutComponent,
        canActivate: [AuthGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard),
                canActivate: [menuRightGuard]
            },
            {
                path: 'services',
                loadComponent: () => import('./pages/services/services').then(m => m.ServicesPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'items',
                loadComponent: () => import('./pages/items/items').then(m => m.ItemsPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'categories',
                loadComponent: () => import('./pages/categories/categories').then(m => m.CategoriesPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'item-types',
                loadComponent: () => import('./pages/item-types/item-types').then(m => m.ItemTypesPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'customers',
                loadComponent: () => import('./pages/customers/customers').then(m => m.CustomersPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'orders',
                loadComponent: () => import('./pages/orders/orders').then(m => m.OrdersPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'orders/new',
                loadComponent: () => import('./pages/orders/order-entry/order-entry').then(m => m.OrderEntryPage)
            },
            {
                path: 'orders/edit/:id',
                loadComponent: () => import('./pages/orders/order-entry/order-entry').then(m => m.OrderEntryPage)
            },
            {
                path: 'reports',
                loadComponent: () => import('./pages/reports/reports').then(m => m.ReportsPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'invoices',
                loadComponent: () => import('./pages/invoices/invoices').then(m => m.InvoicesPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'settings',
                loadComponent: () => import('./pages/settings/settings').then(m => m.SettingsPage),
                canActivate: [menuRightGuard]
            },
            {
                path: 'unauthorized',
                loadComponent: () => import('./pages/unauthorized/unauthorized').then(m => m.UnauthorizedPage)
            },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: '**', redirectTo: 'unauthorized' }
        ]
    },
    {
        path: 'print-invoice/:id',
        loadComponent: () => import('./pages/invoices/invoice-print/invoice-print').then(m => m.InvoicePrintComponent)
    },
    {
        path: 'print-tags/:id',
        loadComponent: () => import('./pages/orders/tag-print/tag-print').then(m => m.TagPrintComponent)
    },
    {
        // Auth routes — delegate to the parent fabsolution-fe auth module
        path: 'auth',
        loadChildren: () => import('@fabsolution-fe/app/auth/auth-routing.module').then(m => m.authRoutes)
    }
];
