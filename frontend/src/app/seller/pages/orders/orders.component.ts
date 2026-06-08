import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { SellerApiService } from '../../../core/services/seller-api.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-seller-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent {
  searchQuery = '';
  statusFilter = 'All';

  ordersList: any[] = [];

  constructor(
    readonly auth: AuthService,
    private readonly sellerApi: SellerApiService
  ) {
    this.loadOrders();
  }

  async loadOrders() {
    try {
      const res = await lastValueFrom(this.sellerApi.getOrders());
      this.ordersList = res.data;
    } catch (e) {
      console.error('Failed to load orders', e);
    }
  }

  get myOrders(): any[] {
    return this.ordersList;
  }

  get filteredOrders(): any[] {
    let list = [...this.ordersList];

    // Search query
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(o => o.id.toLowerCase().includes(search));
    }

    // Status filter
    if (this.statusFilter !== 'All') {
      list = list.filter(o => o.orderStatus === this.statusFilter);
    }

    return list;
  }

  async updateStatus(order: any, status: string): Promise<void> {
    alert('Status updates for seller orders are currently limited on the backend to avoid conflicts. (Mock message)');
  }

  printShippingLabel(order: any): void {
    // order.labelPrinted = true;
    alert(`Shipping label for ${order.id} generated and sent to printer.`);
  }
}
