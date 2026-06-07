import { Routes } from '@angular/router';
import { BuyerComponent } from './buyer.component';
import { HomeComponent } from './pages/home/home.component';
import { ProductDetailComponent } from './pages/product-detail/product-detail.component';
import { CartComponent } from './pages/cart/cart.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { AuthComponent } from './pages/auth/auth.component';
import { ProductsListComponent } from './pages/products-list/products-list.component';

export const BUYER_ROUTES: Routes = [
  {
    path: '',
    component: BuyerComponent,
    children: [
      { path: '', component: HomeComponent },
      { path: 'products', component: ProductsListComponent },
      { path: 'product/:id', component: ProductDetailComponent },
      { path: 'cart', component: CartComponent },
      { path: 'checkout', component: CheckoutComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'auth', component: AuthComponent }
    ]
  }
];
