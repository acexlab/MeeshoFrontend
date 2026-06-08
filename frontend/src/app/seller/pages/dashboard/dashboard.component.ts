import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { SellerApiService } from '../../../core/services/seller-api.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  analytics: any = null;
  store: any = null;

  constructor(
    readonly auth: AuthService,
    private readonly sellerApi: SellerApiService
  ) {
    this.loadDashboardData();
  }

  async loadDashboardData() {
    try {
      const analyticsRes = await lastValueFrom(this.sellerApi.getAnalytics());
      this.analytics = analyticsRes.data;

      const storeRes = await lastValueFrom(this.sellerApi.getStore());
      this.store = storeRes.data;
    } catch (e) {
      console.error('Failed to load seller dashboard data', e);
    }
  }

  // WIDGET GETTERS
  get totalProducts(): number {
    return this.analytics?.totalProducts || 0;
  }

  get outOfStockProducts(): number {
    return this.analytics?.outOfStockProducts || 0;
  }

  get revenue(): number {
    return this.analytics?.totalRevenue || 0;
  }

  get settlementBalance(): number {
    // 87% of revenue goes to seller (8% Meesho commission, 5% tax deducted)
    return Math.round(this.revenue * 0.87);
  }

  get totalOrders(): number {
    return this.analytics?.totalOrders || 0;
  }

  get pendingOrders(): number {
    return this.analytics?.pendingOrders || 0;
  }

  get deliveredOrders(): number {
    return this.analytics?.deliveredOrders || 0;
  }

  get activeProducts(): number {
    return this.analytics?.activeProducts || 0;
  }

  get todayOrders(): number {
    return Math.round((this.totalOrders || 0) / 30);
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
    const data = [12, 24, 18, 45, 30, this.totalOrders || 15];
    const maxVal = Math.max(...data, 50);
    // SVG width: 500, height: 120
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 480 + 10;
      const y = 110 - (val / maxVal) * 90;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get topProducts(): { productName: string; salesCount: number; revenue: number }[] {
    return this.analytics?.topProducts || [];
  }

  get onboardingTasks() {
    const seller = this.auth.currentSeller();
    return [
      { id: 'reg', title: 'Seller Account Setup', status: 'Completed', detail: 'Primary register details filled.' },
      { id: 'kyc', title: 'KYC Document Submission', status: this.store?.gstin ? 'Completed' : 'Action Needed', detail: 'GSTIN/PAN information verified.' },
      { id: 'bank', title: 'Bank Account Addition', status: this.store?.bankAccountNumber ? 'Completed' : 'Action Needed', detail: 'Needed for payout settlements.' },
      { id: 'prod', title: 'List Your First Product', status: this.totalProducts > 0 ? 'Completed' : 'Pending', detail: 'Add catalog to start sales.' }
    ];
  }
}
