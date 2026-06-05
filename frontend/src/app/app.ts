import { CurrencyPipe, NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product, View } from './core/models/product.model';
import { ShopStateService } from './core/services/shop-state.service';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, FormsModule, NgClass],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly shop = inject(ShopStateService);

  readonly categories = this.shop.categories;
  readonly searchTerm = this.shop.searchTerm;
  readonly selectedCategory = this.shop.selectedCategory;
  readonly sortKey = this.shop.sortKey;
  readonly activeView = this.shop.activeView;
  readonly selectedProduct = this.shop.selectedProduct;
  readonly cart = this.shop.cart;
  readonly loginMode = this.shop.loginMode;
  readonly filteredProducts = this.shop.filteredProducts;
  readonly cartCount = this.shop.cartCount;
  readonly cartTotal = this.shop.cartTotal;
  readonly savings = this.shop.savings;

  setCategory(category: string): void {
    this.shop.setCategory(category);
  }

  setView(view: View): void {
    this.shop.setView(view);
  }

  selectProduct(product: Product): void {
    this.shop.selectProduct(product);
  }

  addToCart(product: Product): void {
    this.shop.addToCart(product);
  }

  changeQuantity(productId: number, delta: number): void {
    this.shop.changeQuantity(productId, delta);
  }

  removeFromCart(productId: number): void {
    this.shop.removeFromCart(productId);
  }
}
