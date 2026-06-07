import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent {
  searchQuery = '';
  statusFilter = 'All';
  sortKey = 'name';

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  get myProducts(): Product[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getProducts().filter(p => p.supplier?.toLowerCase() === seller.shopName.toLowerCase() || p.sku?.startsWith(`MSH-${seller.id}`));
  }

  get filteredProducts(): Product[] {
    let list = [...this.myProducts];

    // Search filter
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(p => p.name.toLowerCase().includes(search) || p.sku?.toLowerCase().includes(search));
    }

    // Status filter
    if (this.statusFilter !== 'All') {
      list = list.filter(p => p.approvalStatus === this.statusFilter);
    }

    // Sort
    list.sort((a, b) => {
      if (this.sortKey === 'price-low') return a.price - b.price;
      if (this.sortKey === 'price-high') return b.price - a.price;
      if (this.sortKey === 'stock') return (a.stock || 0) - (b.stock || 0);
      return a.name.localeCompare(b.name);
    });

    return list;
  }

  duplicateProduct(product: Product): void {
    const copy: Product = {
      ...product,
      id: Date.now(),
      sku: `MSH-${Date.now().toString().slice(-6)}`,
      name: `${product.name} (Copy)`,
      approvalStatus: 'Draft',
      orders: 0
    };
    this.db.saveProduct(copy);
    alert('Product duplicated as Draft. You can now edit and submit it.');
  }

  deleteProduct(id: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.db.deleteProduct(id);
    }
  }

  changeStatus(product: Product, status: Product['approvalStatus']): void {
    product.approvalStatus = status;
    this.db.saveProduct(product);
  }
}
