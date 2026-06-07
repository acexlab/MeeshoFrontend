import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Order } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-order-detail',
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
      this.errorMessage = 'Order not found.';
      return;
    }
    this.order = ord;
  }

  updateStatus(status: Order['status']): void {
    this.order.status = status;
    
    if (status === 'Shipped' && !this.order.trackingNumber) {
      this.order.trackingNumber = `TRK-${Date.now().toString().slice(-8).toUpperCase()}`;
    }

    this.db.saveOrder(this.order);

    // Notification to buyer
    this.db.saveNotification({
      id: `not_${Date.now()}`,
      recipientId: this.order.userId,
      type: 'Order',
      title: `Order Status: ${status}`,
      message: `Your order ${this.order.id} status has been updated to ${status}.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    alert(`Order updated to ${status}`);
  }

  printShippingLabel(): void {
    this.order.labelPrinted = true;
    this.db.saveOrder(this.order);
    alert('Shipping label generated.');
  }
}
