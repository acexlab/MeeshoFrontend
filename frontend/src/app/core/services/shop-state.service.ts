import { Injectable, computed, signal } from '@angular/core';
import { CATEGORIES, PRODUCTS } from '../data/products.data';
import { CartItem, Product, SortKey, View } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ShopStateService {
  readonly categories = CATEGORIES;
  readonly products = PRODUCTS;

  readonly searchTerm = signal('');
  readonly selectedCategory = signal('All');
  readonly sortKey = signal<SortKey>('popular');
  readonly activeView = signal<View>('shop');
  readonly selectedProduct = signal<Product | null>(this.products[0]);
  readonly cart = signal<CartItem[]>([]);
  readonly loginMode = signal<'login' | 'signup'>('login');

  readonly filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();

    const filtered = this.products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.supplier.toLowerCase().includes(term);

      return matchesCategory && matchesTerm;
    });

    return [...filtered].sort((a, b) => {
      switch (this.sortKey()) {
        case 'low':
          return a.price - b.price;
        case 'high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        default:
          return b.orders - a.orders;
      }
    });
  });

  readonly cartCount = computed(() =>
    this.cart().reduce((total, item) => total + item.quantity, 0),
  );

  readonly cartTotal = computed(() =>
    this.cart().reduce((total, item) => total + item.price * item.quantity, 0),
  );

  readonly savings = computed(() =>
    this.cart().reduce(
      (total, item) => total + (item.originalPrice - item.price) * item.quantity,
      0,
    ),
  );

  setCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  setView(view: View): void {
    this.activeView.set(view);
  }

  selectProduct(product: Product): void {
    this.selectedProduct.set(product);
  }

  addToCart(product: Product): void {
    this.cart.update((items) => {
      const existing = items.find((item) => item.id === product.id);

      if (existing) {
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...items, { ...product, quantity: 1 }];
    });
  }

  changeQuantity(productId: number, delta: number): void {
    this.cart.update((items) =>
      items
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  removeFromCart(productId: number): void {
    this.cart.update((items) => items.filter((item) => item.id !== productId));
  }
}
