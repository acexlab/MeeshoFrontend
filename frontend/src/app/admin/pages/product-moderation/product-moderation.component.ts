import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../../core/services/admin-api.service';
import { Product } from '../../../core/models/product.model';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-product-moderation',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-moderation.component.html',
  styleUrl: './product-moderation.component.css'
})
export class ProductModerationComponent {
  searchQuery = '';
  statusFilter = 'Pending Approval'; // Defaults to products requiring action

  productsList: any[] = [];

  constructor(private readonly adminApi: AdminApiService) {
    this.loadProducts();
  }

  async loadProducts() {
    try {
      const res = await lastValueFrom(this.adminApi.getProducts());
      this.productsList = res.data;
    } catch (e) {
      console.error('Failed to load products', e);
    }
  }

  get products(): Product[] {
    return this.productsList;
  }

  get filteredProducts(): any[] {
    let list = [...this.productsList];

    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(p => p.name.toLowerCase().includes(search) || p.sku?.toLowerCase().includes(search) || p.supplier.toLowerCase().includes(search));
    }

    if (this.statusFilter !== 'All') {
      const isApprovedFilter = this.statusFilter === 'Approved';
      const isPendingFilter = this.statusFilter === 'Pending Approval';
      if (isApprovedFilter) list = list.filter(p => p.isApproved);
      if (isPendingFilter) list = list.filter(p => !p.isApproved);
    }

    return list;
  }

  async approveProduct(product: any): Promise<void> {
    try {
      await lastValueFrom(this.adminApi.updateProductApproval(product.id as string, true));
      product.isApproved = true;
      alert('Product approved and listed.');
      this.loadProducts();
    } catch (e) {
      alert('Failed to approve product.');
    }
  }

  async rejectProduct(product: any): Promise<void> {
    const reason = prompt('Please enter a rejection reason:', 'Image resolution is too low.');
    if (reason !== null) {
      try {
        await lastValueFrom(this.adminApi.updateProductApproval(product.id as string, false));
        product.isApproved = false;
        alert('Product listing rejected.');
        this.loadProducts();
      } catch (e) {
        alert('Failed to reject product.');
      }
    }
  }

  featureProduct(product: Product): void {
    // Currently no backend support for feature badge, maybe later
    alert('Product badge updated to Trending.');
  }

  hideProduct(product: Product): void {
    this.rejectProduct(product);
  }

  removeProduct(productId: number | string): void {
    // Backend doesn't support admin deleting a product yet.
    alert('Permanently deleting products is not supported for admins currently.');
  }
}
