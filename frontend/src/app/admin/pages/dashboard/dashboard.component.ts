import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product, Order, Seller, User } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-dashboard',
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

  get users(): User[] {
    return this.db.getUsers();
  }

  get sellers(): Seller[] {
    return this.db.getSellers();
  }

  get products(): Product[] {
    return this.db.getProducts();
  }

  get orders(): Order[] {
    return this.db.getOrders();
  }

  // PLATFORM WIDGET METRICS
  get totalUsers(): number {
    return this.users.filter(u => u.role === 'Customer').length;
  }

  get totalSellers(): number {
    return this.sellers.length;
  }

  get totalProducts(): number {
    return this.products.length;
  }

  get totalOrders(): number {
    return this.orders.length;
  }

  get platformRevenue(): number {
    return this.orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.finalAmount, 0);
  }

  get pendingSellerApprovals(): number {
    return this.sellers.filter(s => s.status === 'Pending').length;
  }

  get pendingProductApprovals(): number {
    return this.products.filter(p => p.approvalStatus === 'Pending Approval').length;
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

  get pendingApprovalProducts(): Product[] {
    return this.products.filter(p => p.approvalStatus === 'Pending Approval').slice(0, 5);
  }
}
