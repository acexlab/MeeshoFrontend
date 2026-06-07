import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./buyer/routes').then(m => m.BUYER_ROUTES)
  },
  {
    path: 'seller',
    loadChildren: () => import('./seller/routes').then(m => m.SELLER_ROUTES)
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/routes').then(m => m.ADMIN_ROUTES)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
