import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product, Order } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.css'
})
export class AnalyticsComponent {
  dateRange = '30';

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  get myProducts(): Product[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getProducts().filter(p => p.supplier?.toLowerCase() === seller.shopName.toLowerCase());
  }

  get myOrders(): Order[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getOrders().filter(o => o.sellerId === seller.id);
  }

  // Analytics helper metrics
  get totalSales(): number {
    return this.myOrders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.finalAmount, 0);
  }

  get totalOrdersCount(): number {
    return this.myOrders.filter(o => o.status !== 'Cancelled').length;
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
    // Count distinct buyers
    const buyers = new Set(this.myOrders.map(o => o.userId));
    return buyers.size;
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

  get topProductsList(): { name: string; category: string; sales: number; growth: string }[] {
    return this.myProducts
      .map(p => ({
        name: p.name,
        category: p.category,
        sales: p.orders || 0,
        growth: '+12.4%'
      }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }
}
