import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../../core/services/admin-api.service';
import { User } from '../../../core/models/product.model';
import { lastValueFrom } from 'rxjs';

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

  usersList: User[] = [];

  constructor(private readonly adminApi: AdminApiService) {
    this.loadUsers();
  }

  async loadUsers() {
    try {
      const res = await lastValueFrom(this.adminApi.getUsers());
      // Only display Customers / Buyers in user list, or all non-admin users
      this.usersList = (res.data || []).filter((u: any) => u.roleName === 'Customer' || !u.roleName);
    } catch (e) {
      console.error('Failed to load users', e);
    }
  }

  get users(): User[] {
    return this.usersList;
  }

  get filteredUsers(): User[] {
    let list = [...this.usersList];
    
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(u => (u.name || '').toLowerCase().includes(search) || (u.email || '').toLowerCase().includes(search) || (u.phone || '').includes(search));
    }

    if (this.statusFilter !== 'All') {
      list = list.filter(u => u.status === this.statusFilter);
    }

    return list;
  }

  async toggleStatus(user: User): Promise<void> {
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await lastValueFrom(this.adminApi.updateUserStatus(user.id as string, nextStatus));
      user.status = nextStatus;
      alert(`User status changed to ${nextStatus}.`);
    } catch (e) {
      alert(`Failed to update user status.`);
    }
  }

  async banUser(user: User): Promise<void> {
    if (confirm(`Are you sure you want to ban ${user.name}? This will prevent them from logging in.`)) {
      try {
        await lastValueFrom(this.adminApi.updateUserStatus(user.id as string, 'Banned'));
        user.status = 'Banned';
        alert('User has been banned.');
      } catch (e) {
        alert('Failed to ban user.');
      }
    }
  }

  async unbanUser(user: User): Promise<void> {
    try {
      await lastValueFrom(this.adminApi.updateUserStatus(user.id as string, 'Active'));
      user.status = 'Active';
      alert('User has been unbanned.');
    } catch (e) {
      alert('Failed to unban user.');
    }
  }
}
