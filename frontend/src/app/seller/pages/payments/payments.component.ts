import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Order } from '../../../core/models/product.model';

interface SettlementTransaction {
  id: string;
  date: string;
  amount: number;
  bankAccount: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

@Component({
  selector: 'app-seller-payments',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css'
})
export class PaymentsComponent {
  // Mock Completed Settlements logs
  transactionsList: SettlementTransaction[] = [
    { id: 'TXN-9081', date: new Date(Date.now() - 3600000 * 24 * 7).toISOString(), amount: 325, bankAccount: '******1234', status: 'Completed' },
    { id: 'TXN-8761', date: new Date(Date.now() - 3600000 * 24 * 14).toISOString(), amount: 1420, bankAccount: '******1234', status: 'Completed' }
  ];

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  get myOrders(): Order[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getOrders().filter(o => o.sellerId === seller.id);
  }

  // Orders that are dispatched / shipped / delivered (Revenue released to seller balance)
  get releasedRevenueOrders(): Order[] {
    return this.myOrders.filter(o => o.status === 'Shipped' || o.status === 'Delivered');
  }

  // Orders that are pending dispatch (Pending Release)
  get pendingReleaseOrders(): Order[] {
    return this.myOrders.filter(o => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Packed');
  }

  // Gross amounts
  get grossReleased(): number {
    return this.releasedRevenueOrders.reduce((sum, o) => sum + o.finalAmount, 0);
  }

  get grossPending(): number {
    return this.pendingReleaseOrders.reduce((sum, o) => sum + o.finalAmount, 0);
  }

  // Net earnings after 8% commission + 5% tax (13% total deduction)
  get netReleasedPayout(): number {
    return Math.round(this.grossReleased * 0.87);
  }

  get netPendingPayout(): number {
    return Math.round(this.grossPending * 0.87);
  }

  get totalCommissionDeducted(): number {
    return Math.round((this.grossReleased + this.grossPending) * 0.08);
  }

  get totalTaxDeducted(): number {
    return Math.round((this.grossReleased + this.grossPending) * 0.05);
  }
}
