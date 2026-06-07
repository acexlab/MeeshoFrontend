import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Order } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.css'
})
export class OrderDetailComponent implements OnInit {
  orderId!: string;
  order!: Order;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.orderId = idParam;
      this.loadOrder();
    }
  }

  private loadOrder(): void {
    const ord = this.db.getOrders().find(o => o.id === this.orderId);
    if (!ord) {
      this.errorMessage = 'Order record not found.';
      return;
    }
    this.order = ord;
  }

  forceCancel(): void {
    if (confirm('Force cancel this order?')) {
      this.order.status = 'Cancelled';
      this.db.saveOrder(this.order);

      this.db.saveNotification({
        id: `not_${Date.now()}_buyer`,
        recipientId: this.order.userId,
        type: 'Order',
        title: 'Order Cancelled',
        message: `Your order ${this.order.id} has been cancelled by platform admin.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      this.db.saveNotification({
        id: `not_${Date.now()}_seller`,
        recipientId: this.order.sellerId,
        type: 'Order',
        title: 'Order Cancelled',
        message: `Order ${this.order.id} has been force cancelled by platform administrator.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      alert('Order force cancelled.');
    }
  }

  refundOrder(): void {
    if (confirm('Refund this transaction?')) {
      this.order.status = 'Refunded';
      this.order.refundStatus = 'Processed';
      this.db.saveOrder(this.order);

      this.db.saveNotification({
        id: `not_${Date.now()}_buyer`,
        recipientId: this.order.userId,
        type: 'Order',
        title: 'Refund Approved',
        message: `Your refund for order ${this.order.id} has been processed.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      alert('Refund approved.');
    }
  }
}
