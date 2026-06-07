import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Order } from '../../../core/models/product.model';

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

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  get myOrders(): Order[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getOrders().filter(o => o.sellerId === seller.id);
  }

  get filteredOrders(): Order[] {
    let list = [...this.myOrders];

    // Search query
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(o => o.id.toLowerCase().includes(search) || o.customerName.toLowerCase().includes(search));
    }

    // Status filter
    if (this.statusFilter !== 'All') {
      list = list.filter(o => o.status === this.statusFilter);
    }

    // Sort by date descending
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return list;
  }

  updateStatus(order: Order, status: Order['status']): void {
    order.status = status;
    
    // Add tracking number if shipped
    if (status === 'Shipped' && !order.trackingNumber) {
      order.trackingNumber = `TRK-${Date.now().toString().slice(-8).toUpperCase()}`;
    }

    this.db.saveOrder(order);

    // Create buyer notification
    this.db.saveNotification({
      id: `not_${Date.now()}`,
      recipientId: order.userId,
      type: 'Order',
      title: `Order Status Updated: ${status}`,
      message: `Your order ${order.id} status has been updated to ${status}.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    alert(`Order status updated to: ${status}`);
  }

  printShippingLabel(order: Order): void {
    order.labelPrinted = true;
    this.db.saveOrder(order);
    alert(`Shipping label for ${order.id} generated and sent to printer.`);
  }
}
