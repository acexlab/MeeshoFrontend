import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Seller, Product, Order } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-seller-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './seller-detail.component.html',
  styleUrl: './seller-detail.component.css'
})
export class SellerDetailComponent implements OnInit {
  sellerId!: string;
  seller!: Seller;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.sellerId = idParam;
      this.loadSeller();
    }
  }

  private loadSeller(): void {
    const sel = this.db.getSellers().find(s => s.id === this.sellerId);
    if (!sel) {
      this.errorMessage = 'Seller profile not found.';
      return;
    }
    this.seller = sel;
  }

  get sellerProducts(): Product[] {
    return this.db.getProducts().filter(p => p.supplier?.toLowerCase() === this.seller.shopName.toLowerCase());
  }

  get sellerOrders(): Order[] {
    return this.db.getOrders().filter(o => o.sellerId === this.sellerId);
  }

  get sellerRevenue(): number {
    return this.sellerOrders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.finalAmount, 0);
  }

  get commissionAmount(): number {
    return Math.round(this.sellerRevenue * 0.08);
  }

  changeStatus(status: Seller['status']): void {
    this.seller.status = status;
    this.db.saveSeller(this.seller);

    this.db.saveNotification({
      id: `not_${Date.now()}`,
      recipientId: this.seller.id,
      type: 'Approval',
      title: `Seller Verification Status: ${status}`,
      message: `Your merchant store status is updated to ${status} by the console admin.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    const user = this.db.getUsers().find(u => u.email === this.seller.email && u.role === 'Seller');
    if (user) {
      user.status = status === 'Suspended' ? 'Inactive' : 'Active';
      this.db.saveUser(user);
    }

    alert(`Seller verification changed to ${status}`);
  }
}
