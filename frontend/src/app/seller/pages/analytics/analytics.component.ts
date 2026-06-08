import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { SellerApiService } from '../../../core/services/seller-api.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-seller-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.css'
})
export class AnalyticsComponent {
  dateRange = '30';

  analytics: any = {
    totalSales: 0,
    totalOrders: 0,
    activeProducts: 0,
    lowStockItems: 0
  };

  topProductsList: any[] = [];

  constructor(
    readonly auth: AuthService,
    private readonly sellerApi: SellerApiService
  ) {
    this.loadData();
  }

  async loadData() {
    try {
      const res = await lastValueFrom(this.sellerApi.getAnalytics());
      this.analytics = {
        totalSales: res.data?.totalSales || 0,
        totalOrders: res.data?.totalOrders || 0,
        activeProducts: res.data?.activeProducts || 0,
        lowStockItems: res.data?.lowStockItems || 0
      };

      const productsRes = await lastValueFrom(this.sellerApi.getProducts());
      this.topProductsList = (productsRes.data || [])
        .map((p: any) => ({
          name: p.name,
          category: p.categoryName || 'General',
          sales: p.totalReviews || 0, // Mock sales count with reviews for now
          growth: '+12.4%'
        }))
        .sort((a: any, b: any) => b.sales - a.sales)
        .slice(0, 5);

    } catch (e) {
      console.error('Failed to load seller analytics', e);
    }
  }

  get totalSales(): number {
    return this.analytics.totalSales;
  }

  get totalOrdersCount(): number {
    return this.analytics.totalOrders;
  }

  get avgOrderValue(): number {
    if (this.totalOrdersCount === 0) return 0;
    return Math.round(this.totalSales / this.totalOrdersCount);
  }

  get conversionRate(): number {
    // Mock conversions based on orders: e.g. 3.2%
    if (this.totalOrdersCount === 0) return 0;
    return 3.4;
  }

  get totalCustomers(): number {
    // Mock total customers
    return Math.max(1, Math.round(this.totalOrdersCount * 0.8));
  }

  // Renders beautiful SVGs depending on dateRange filter
  get graphPoints(): string {
    let data = [1200, 2400, 1800, 4500, 3000, this.totalSales || 2100];
    
    if (this.dateRange === '7') {
      data = [300, 500, 420, 800, 600, 950, this.totalSales ? Math.round(this.totalSales / 10) : 400];
    } else if (this.dateRange === '180') {
      data = [5000, 12000, 8400, 18500, 15000, this.totalSales || 14000];
    }

    const maxVal = Math.max(...data, 2000);
    // SVG width: 550, height: 160
    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * 520 + 15;
      const y = 145 - (val / maxVal) * 120;
      return `${x},${y}`;
    }).join(' ');
    return points;
  }

  get graphLabels(): string[] {
    if (this.dateRange === '7') {
      return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    }
    if (this.dateRange === '180') {
      return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    }
    return ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];
  }


}
