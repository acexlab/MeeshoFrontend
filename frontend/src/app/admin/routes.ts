import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './components/admin-layout/admin-layout.component';
import { adminGuard } from './guards/admin.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(c => c.LoginComponent)
  },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(c => c.DashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/users/users.component').then(c => c.UsersComponent)
      },
      {
        path: 'users/:id',
        loadComponent: () => import('./pages/user-detail/user-detail.component').then(c => c.UserDetailComponent)
      },
      {
        path: 'sellers',
        loadComponent: () => import('./pages/sellers/sellers.component').then(c => c.SellersComponent)
      },
      {
        path: 'sellers/:id',
        loadComponent: () => import('./pages/seller-detail/seller-detail.component').then(c => c.SellerDetailComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./pages/product-moderation/product-moderation.component').then(c => c.ProductModerationComponent)
      },
      {
        path: 'categories',
        loadComponent: () => import('./pages/category-management/category-management.component').then(c => c.CategoryManagementComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./pages/orders/orders.component').then(c => c.OrdersComponent)
      },
      {
        path: 'orders/:id',
        loadComponent: () => import('./pages/order-detail/order-detail.component').then(c => c.OrderDetailComponent)
      },
      {
        path: 'coupons',
        loadComponent: () => import('./pages/coupons/coupons.component').then(c => c.CouponsComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./pages/reports/reports.component').then(c => c.ReportsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings.component').then(c => c.SettingsComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./pages/notifications/notifications.component').then(c => c.NotificationsComponent)
      }
    ]
  }
];
