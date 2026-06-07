import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Order } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-returns',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './returns.component.html',
  styleUrl: './returns.component.css'
})
export class ReturnsComponent implements OnInit {
  searchQuery = '';
  statusFilter = 'All';

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    this.seedReturnRequests();
  }

  // Get orders that have returns / refunded status
  get returnOrders(): Order[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    
    // Filters orders with status Returned/Refunded or having returnReason
    return this.db.getOrders().filter(o => 
      o.sellerId === seller.id && 
      (o.status === 'Returned' || o.status === 'Refunded' || o.returnReason !== undefined)
    );
  }

  get filteredReturns(): Order[] {
    let list = [...this.returnOrders];
    
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(o => o.id.toLowerCase().includes(search) || o.customerName.toLowerCase().includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(o => o.status === this.statusFilter);
    }

    return list;
  }

  approveRefund(order: Order): void {
    order.status = 'Refunded';
    order.refundStatus = 'Processed';
    this.db.saveOrder(order);

    // Alert admin for refund payout
    this.db.saveNotification({
      id: `not_${Date.now()}`,
      recipientId: 'admin',
      type: 'Settlement',
      title: 'Refund Payout Processing',
      message: `Refund of Rs ${order.finalAmount} approved by seller for Order ${order.id}.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    // Alert buyer
    this.db.saveNotification({
      id: `not_${Date.now()}_buyer`,
      recipientId: order.userId,
      type: 'Order',
      title: 'Refund Approved',
      message: `Your return request for Order ${order.id} has been approved. Refund of Rs ${order.finalAmount} processed to origin.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    alert(`Refund approved for Order ${order.id}. Payout status updated.`);
  }

  rejectReturn(order: Order): void {
    order.status = 'Delivered'; // Reverts to delivered
    order.refundStatus = 'Declined';
    this.db.saveOrder(order);

    this.db.saveNotification({
      id: `not_${Date.now()}_buyer`,
      recipientId: order.userId,
      type: 'Order',
      title: 'Return Request Declined',
      message: `Your return request for Order ${order.id} was reviewed and declined by the seller.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    alert(`Return request declined for Order ${order.id}.`);
  }

  private seedReturnRequests(): void {
    // Check if there are any orders with returnReason. If not, seed one.
    const orders = this.db.getOrders();
    const hasReturn = orders.some(o => o.returnReason !== undefined);
    if (!hasReturn && orders.length > 0) {
      const target = orders[0];
      target.returnReason = 'Fabric quality did not match the product image.';
      target.status = 'Returned';
      target.refundStatus = 'Pending';
      target.evidenceImages = [
        'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=500&q=80'
      ];
      this.db.saveOrder(target);
    }
  }
}
