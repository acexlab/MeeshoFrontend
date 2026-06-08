import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../../core/services/admin-api.service';
import { Seller } from '../../../core/models/product.model';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-sellers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sellers.component.html',
  styleUrl: './sellers.component.css'
})
export class SellersComponent {
  searchQuery = '';
  statusFilter = 'All';

  sellersList: Seller[] = [];

  constructor(private readonly adminApi: AdminApiService) {
    this.loadSellers();
  }

  async loadSellers() {
    try {
      const res = await lastValueFrom(this.adminApi.getSellers());
      this.sellersList = res.data;
    } catch (e) {
      console.error('Failed to load sellers', e);
    }
  }

  get sellers(): Seller[] {
    return this.sellersList;
  }

  get filteredSellers(): Seller[] {
    let list = [...this.sellersList];

    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(s => s.shopName?.toLowerCase().includes(search) || s.ownerName?.toLowerCase().includes(search) || s.email?.toLowerCase().includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(s => s.status === this.statusFilter);
    }

    return list;
  }

  async changeStatus(seller: Seller, status: Seller['status']): Promise<void> {
    try {
      await lastValueFrom(this.adminApi.updateSellerStatus(seller.id as string, status));
      seller.status = status;
      alert(`Seller account status updated to: ${status}`);
    } catch (e) {
      alert(`Failed to update seller status.`);
    }
  }
}
