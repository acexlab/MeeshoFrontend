import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Seller } from '../../../core/models/product.model';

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

  constructor(private readonly db: DatabaseService) {}

  get sellers(): Seller[] {
    return this.db.getSellers();
  }

  get filteredSellers(): Seller[] {
    let list = [...this.sellers];

    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(s => s.shopName.toLowerCase().includes(search) || s.ownerName.toLowerCase().includes(search) || s.email.toLowerCase().includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(s => s.status === this.statusFilter);
    }

    return list;
  }

  changeStatus(seller: Seller, status: Seller['status']): void {
    seller.status = status;
    this.db.saveSeller(seller);

    // Notify seller
    this.db.saveNotification({
      id: `not_${Date.now()}`,
      recipientId: seller.id,
      type: 'Approval',
      title: `Seller Account Status: ${status}`,
      message: `Your seller account status has been updated to ${status} by the platform administrator.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    // If approved, verify matching User record status is active
    const user = this.db.getUsers().find(u => u.email === seller.email && u.role === 'Seller');
    if (user) {
      user.status = status === 'Suspended' ? 'Inactive' : 'Active';
      this.db.saveUser(user);
    }

    alert(`Seller account status updated to: ${status}`);
  }
}
