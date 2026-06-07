import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product, Order } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  // Get current seller's products
  get myProducts(): Product[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getProducts().filter(p => p.supplier?.toLowerCase() === seller.shopName.toLowerCase() || p.sku?.startsWith(`MSH-${seller.id}`));
  }

  // Get current seller's orders
  get myOrders(): Order[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getOrders().filter(o => o.sellerId === seller.id || o.items.some(i => i.sku?.startsWith(`MSH-${seller.id}`)));
  }

  // WIDGET GETTERS
  get totalProducts(): number {
    return this.myProducts.length;
  }

  get activeProducts(): number {
    return this.myProducts.filter(p => p.approvalStatus === 'Approved').length;
  }

  get outOfStockProducts(): number {
    return this.myProducts.filter(p => p.stock === 0).length;
  }

  get revenue(): number {
    return this.myOrders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.finalAmount, 0);
  }

  get settlementBalance(): number {
    // 87% of revenue goes to seller (8% Meesho commission, 5% tax deducted)
    return Math.round(this.revenue * 0.87);
  }

  get todayOrders(): number {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return this.myOrders.filter(o => new Date(o.createdAt).getTime() > oneDayAgo).length;
  }

  get pendingOrders(): number {
    return this.myOrders.filter(o => o.status === 'Pending').length;
  }

  get deliveredOrders(): number {
    return this.myOrders.filter(o => o.status === 'Delivered').length;
  }

  get cancelledOrders(): number {
    return this.myOrders.filter(o => o.status === 'Cancelled').length;
  }

  // CHART DATA SIMULATIONS (SVG mappings)
  get revenueTrendPoints(): string {
    // We map 6 months of data: Jan -> Jun
    const data = [2500, 4800, 3100, 7800, 6200, this.revenue || 4500];
    const maxVal = Math.max(...data, 10000);
    // SVG width: 500, height: 120
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 480 + 10;
      const y = 110 - (val / maxVal) * 90;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get orderTrendPoints(): string {
    const data = [12, 24, 18, 45, 30, this.myOrders.length || 15];
    const maxVal = Math.max(...data, 50);
    // SVG width: 500, height: 120
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 480 + 10;
      const y = 110 - (val / maxVal) * 90;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get topProducts(): { name: string; sales: number; revenue: number }[] {
    return this.myProducts
      .map(p => ({
        name: p.name,
        sales: p.orders || 0,
        revenue: (p.orders || 0) * p.price
      }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 4);
  }

  get onboardingTasks() {
    const seller = this.auth.currentSeller();
    return [
      { id: 'reg', title: 'Seller Account Setup', status: 'Completed', detail: 'Primary register details filled.' },
      { id: 'kyc', title: 'KYC Document Submission', status: seller?.gstNumber ? 'Completed' : 'Pending', detail: 'GSTIN/PAN information verified.' },
      { id: 'bank', title: 'Bank Account Addition', status: seller?.bankAccount ? 'Completed' : 'Action Needed', detail: 'Needed for payout settlements.' },
      { id: 'prod', title: 'List Your First Product', status: this.totalProducts > 0 ? 'Completed' : 'Pending', detail: 'Add catalog to start sales.' }
    ];
  }
}
