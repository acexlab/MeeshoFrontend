import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Product } from '../../../core/models/product.model';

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

  constructor(private readonly db: DatabaseService) {}

  get products(): Product[] {
    return this.db.getProducts();
  }

  get filteredProducts(): Product[] {
    let list = [...this.products];

    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(p => p.name.toLowerCase().includes(search) || p.sku?.toLowerCase().includes(search) || p.supplier.toLowerCase().includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(p => p.approvalStatus === this.statusFilter);
    }

    return list;
  }

  approveProduct(product: Product): void {
    product.approvalStatus = 'Approved';
    this.db.saveProduct(product);

    // Notify seller
    this.db.saveNotification({
      id: `not_${Date.now()}`,
      recipientId: this.getSellerId(product.supplier),
      type: 'Approval',
      title: 'Product Listing Approved!',
      message: `Your product "${product.name}" has been approved and is now live on the marketplace.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    alert('Product approved and listed.');
  }

  rejectProduct(product: Product): void {
    const reason = prompt('Please enter a rejection reason:', 'Image resolution is too low.');
    if (reason !== null) {
      product.approvalStatus = 'Rejected';
      this.db.saveProduct(product);

      // Notify seller
      this.db.saveNotification({
        id: `not_${Date.now()}`,
        recipientId: this.getSellerId(product.supplier),
        type: 'Approval',
        title: 'Product Listing Rejected',
        message: `Your product "${product.name}" was rejected. Reason: ${reason}`,
        read: false,
        createdAt: new Date().toISOString()
      });

      alert('Product listing rejected.');
    }
  }

  featureProduct(product: Product): void {
    product.badge = 'Trending';
    this.db.saveProduct(product);
    alert('Product badge updated to Trending.');
  }

  hideProduct(product: Product): void {
    product.approvalStatus = 'Inactive';
    this.db.saveProduct(product);
    alert('Product hidden from buyer storefront.');
  }

  removeProduct(id: number): void {
    if (confirm('Delete this product listing from the database?')) {
      this.db.deleteProduct(id);
      alert('Product deleted.');
    }
  }

  private getSellerId(supplierName: string): string {
    const seller = this.db.getSellers().find(s => s.shopName.toLowerCase() === supplierName.toLowerCase());
    return seller ? seller.id : 'sel_naira';
  }
}
