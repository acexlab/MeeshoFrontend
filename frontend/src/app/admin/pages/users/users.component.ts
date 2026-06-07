import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { User } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent {
  searchQuery = '';
  statusFilter = 'All';

  constructor(private readonly db: DatabaseService) {}

  get users(): User[] {
    // Only display Customers / Buyers in user list, or all non-admin users
    return this.db.getUsers().filter(u => u.role === 'Customer');
  }

  get filteredUsers(): User[] {
    let list = [...this.users];
    
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(u => u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search) || u.phone.includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(u => u.status === this.statusFilter);
    }

    return list;
  }

  toggleStatus(user: User): void {
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    user.status = nextStatus;
    this.db.saveUser(user);
    alert(`User status changed to ${nextStatus}.`);
  }

  banUser(user: User): void {
    if (confirm(`Are you sure you want to ban ${user.name}? This will prevent them from logging in.`)) {
      user.status = 'Banned';
      this.db.saveUser(user);
      alert('User has been banned.');
    }
  }

  unbanUser(user: User): void {
    user.status = 'Active';
    this.db.saveUser(user);
    alert('User has been unbanned.');
  }
}
