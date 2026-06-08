import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { AdminApiService, DashboardStats } from '../../../core/services/admin-api.service';
import { Product, Order, Seller, User } from '../../../core/models/product.model';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  stats: DashboardStats | null = null;
  sellers: Seller[] = [];
  products: any[] = [];

  constructor(
    readonly auth: AuthService,
    private readonly adminApi: AdminApiService
  ) {
    this.loadData();
  }

  async loadData() {
    try {
      const statsRes = await lastValueFrom(this.adminApi.getDashboardStats());
      this.stats = statsRes.data;

      const sellersRes = await lastValueFrom(this.adminApi.getSellers());
      this.sellers = sellersRes.data;

      const productsRes = await lastValueFrom(this.adminApi.getProducts());
      this.products = productsRes.data;
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    }
  }

  get totalUsers(): number { return this.stats?.totalUsers || 0; }
  get totalSellers(): number { return this.stats?.totalSellers || 0; }
  get totalProducts(): number { return this.stats?.totalProducts || 0; }
  get totalOrders(): number { return this.stats?.totalOrders || 0; }
  get platformRevenue(): number { return this.stats?.totalRevenue || 0; }

  get pendingSellerApprovals(): number {
    return this.sellers.filter(s => s.status === 'Pending').length;
  }

  get pendingProductApprovals(): number {
    return this.products.filter(p => !p.isApproved).length; // adjusted based on backend model
  }

  // CHARTS MATH
  get revenueTrendPoints(): string {
    const data = [12000, 24000, 18500, 48000, 31000, this.platformRevenue || 38000];
    const maxVal = Math.max(...data, 50000);
    // SVG width: 500, height: 120
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 480 + 10;
      const y = 110 - (val / maxVal) * 90;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get dailyOrdersPoints(): string {
    const data = [15, 30, 25, 60, 42, this.totalOrders || 35];
    const maxVal = Math.max(...data, 100);
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 480 + 10;
      const y = 110 - (val / maxVal) * 90;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get sellerGrowthPoints(): string {
    const data = [1, 2, 2, 4, 4, this.totalSellers || 5];
    const maxVal = Math.max(...data, 10);
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 480 + 10;
      const y = 110 - (val / maxVal) * 90;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get userGrowthPoints(): string {
    const data = [10, 25, 45, 80, 120, this.totalUsers || 150];
    const maxVal = Math.max(...data, 200);
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 480 + 10;
      const y = 110 - (val / maxVal) * 90;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get pendingApprovalSellers(): Seller[] {
    return this.sellers.filter(s => s.status === 'Pending').slice(0, 5);
  }

  get pendingApprovalProducts(): any[] {
    return this.products.filter(p => !p.isApproved).slice(0, 5);
  }
}
