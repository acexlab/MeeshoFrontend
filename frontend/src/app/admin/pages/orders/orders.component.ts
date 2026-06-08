import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../../core/services/admin-api.service';
import { Order } from '../../../core/models/product.model';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent {
  searchQuery = '';
  statusFilter = 'All';

  ordersList: any[] = [];

  constructor(private readonly adminApi: AdminApiService) {
    this.loadOrders();
  }

  async loadOrders() {
    try {
      const res = await lastValueFrom(this.adminApi.getOrders());
      this.ordersList = res.data || [];
    } catch (e) {
      console.error('Failed to load orders', e);
    }
  }

  get orders(): any[] {
    return this.ordersList;
  }

  get filteredOrders(): any[] {
    let list = [...this.ordersList];

    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(o => o.id.toLowerCase().includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(o => o.orderStatus === this.statusFilter);
    }

    return list;
  }

  async forceCancel(order: any): Promise<void> {
    if (confirm(`FORCE CANCEL Order ${order.id}? This will cancel the shipping and trigger payment revert.`)) {
      try {
        await lastValueFrom(this.adminApi.updateOrderStatus(order.id, 'Cancelled'));
        order.orderStatus = 'Cancelled';
        alert('Order successfully cancelled.');
      } catch (e) {
        alert('Failed to cancel order.');
      }
    }
  }

  async refundOrder(order: any): Promise<void> {
    if (confirm(`REFUND Order ${order.id}? This releases the settlement amount back to the customer bank.`)) {
      try {
        await lastValueFrom(this.adminApi.updateOrderStatus(order.id, 'Refunded'));
        order.orderStatus = 'Refunded';
        alert('Refund processed.');
      } catch (e) {
        alert('Failed to process refund.');
      }
    }
  }
}
