import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Order } from '../../../core/models/product.model';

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

  constructor(private readonly db: DatabaseService) {}

  get orders(): Order[] {
    return this.db.getOrders();
  }

  get filteredOrders(): Order[] {
    let list = [...this.orders];

    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(o => o.id.toLowerCase().includes(search) || o.customerName.toLowerCase().includes(search) || o.sellerId.toLowerCase().includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(o => o.status === this.statusFilter);
    }

    // Sort by date descending
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return list;
  }

  forceCancel(order: Order): void {
    if (confirm(`FORCE CANCEL Order ${order.id}? This will cancel the shipping and trigger payment revert.`)) {
      order.status = 'Cancelled';
      this.db.saveOrder(order);

      // Notify buyer and seller
      this.db.saveNotification({
        id: `not_${Date.now()}_buyer`,
        recipientId: order.userId,
        type: 'Order',
        title: 'Order Cancelled by Admin',
        message: `Your order ${order.id} was cancelled by platform admin. Revert payment has been initiated.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      this.db.saveNotification({
        id: `not_${Date.now()}_seller`,
        recipientId: order.sellerId,
        type: 'Order',
        title: 'Order Cancelled by Admin',
        message: `Order ${order.id} has been force cancelled by the platform administrator.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      alert('Order successfully cancelled.');
    }
  }

  refundOrder(order: Order): void {
    if (confirm(`REFUND Order ${order.id}? This releases the settlement amount back to the customer bank.`)) {
      order.status = 'Refunded';
      order.refundStatus = 'Processed';
      this.db.saveOrder(order);

      this.db.saveNotification({
        id: `not_${Date.now()}_buyer`,
        recipientId: order.userId,
        type: 'Order',
        title: 'Refund Disbursed',
        message: `A refund of Rs ${order.finalAmount} for Order ${order.id} has been processed back to your original payment method.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      alert('Refund processed.');
    }
  }
}
