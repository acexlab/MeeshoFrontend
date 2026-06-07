import { Routes } from '@angular/router';
import { SellerLayoutComponent } from './components/seller-layout/seller-layout.component';
import { sellerGuard } from './guards/seller.guard';

export const SELLER_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(c => c.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then(c => c.RegisterComponent)
  },
  {
    path: '',
    component: SellerLayoutComponent,
    canActivate: [sellerGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(c => c.DashboardComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./pages/products/products.component').then(c => c.ProductsComponent)
      },
      {
        path: 'products/create',
        loadComponent: () => import('./pages/product-create/product-create.component').then(c => c.ProductCreateComponent)
      },
      {
        path: 'products/edit/:id',
        loadComponent: () => import('./pages/product-edit/product-edit.component').then(c => c.ProductEditComponent)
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
        path: 'inventory',
        loadComponent: () => import('./pages/inventory/inventory.component').then(c => c.InventoryComponent)
      },
      {
        path: 'returns',
        loadComponent: () => import('./pages/returns/returns.component').then(c => c.ReturnsComponent)
      },
      {
        path: 'payments',
        loadComponent: () => import('./pages/payments/payments.component').then(c => c.PaymentsComponent)
      },
      {
        path: 'analytics',
        loadComponent: () => import('./pages/analytics/analytics.component').then(c => c.AnalyticsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.component').then(c => c.ProfileComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./pages/notifications/notifications.component').then(c => c.NotificationsComponent)
      }
    ]
  }
];
