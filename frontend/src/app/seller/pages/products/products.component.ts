import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { SellerApiService } from '../../../core/services/seller-api.service';
import { lastValueFrom } from 'rxjs';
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

  productsList: any[] = [];

  constructor(
    readonly auth: AuthService,
    private readonly sellerApi: SellerApiService
  ) {
    this.loadProducts();
  }

  async loadProducts() {
    try {
      const res = await lastValueFrom(this.sellerApi.getProducts());
      this.productsList = res.data;
    } catch (e) {
      console.error('Failed to load seller products', e);
    }
  }

  get myProducts(): any[] {
    return this.productsList;
  }

  get filteredProducts(): any[] {
    let list = [...this.productsList];

    // Search filter
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(p => p.name?.toLowerCase().includes(search) || p.sku?.toLowerCase().includes(search));
    }

    // Status filter
    if (this.statusFilter !== 'All') {
      const isApprovedFilter = this.statusFilter === 'Approved';
      const isPendingFilter = this.statusFilter === 'Pending Approval';
      if (isApprovedFilter) list = list.filter(p => p.isApproved && p.isActive);
      if (isPendingFilter) list = list.filter(p => !p.isApproved);
      if (this.statusFilter === 'Inactive') list = list.filter(p => !p.isActive);
    }

    // Sort
    list.sort((a, b) => {
      if (this.sortKey === 'price-low') return (a.basePrice || 0) - (b.basePrice || 0);
      if (this.sortKey === 'price-high') return (b.basePrice || 0) - (a.basePrice || 0);
      return (a.name || '').localeCompare(b.name || '');
    });

    return list;
  }

  duplicateProduct(product: any): void {
    alert('Duplicate feature relies on backend support. Coming soon.');
  }

  async deleteProduct(productId: number | string): Promise<void> {
    const confirmDelete = confirm('Are you sure you want to delete this product?');
    if (confirmDelete) {
      try {
        await lastValueFrom(this.sellerApi.deleteProduct(productId as string));
        this.loadProducts();
        alert('Product deleted successfully.');
      } catch (e) {
        alert('Failed to delete product.');
      }
    }
  }

  changeStatus(product: any, status: string): void {
    alert('Updating status directly is restricted. Use the edit form to request approval or toggle active status.');
  }
}
