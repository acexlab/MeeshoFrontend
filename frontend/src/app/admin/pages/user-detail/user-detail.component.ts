import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { User, Order } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-user-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.css'
})
export class UserDetailComponent implements OnInit {
  userId!: string;
  user!: User;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.userId = idParam;
      this.loadUser();
    }
  }

  private loadUser(): void {
    const usr = this.db.getUsers().find(u => u.id === this.userId);
    if (!usr) {
      this.errorMessage = 'User not found.';
      return;
    }
    this.user = usr;
  }

  get userOrders(): Order[] {
    return this.db.getOrders().filter(o => o.userId === this.userId);
  }

  get totalSpent(): number {
    return this.userOrders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.finalAmount, 0);
  }

  toggleStatus(): void {
    const nextStatus = this.user.status === 'Active' ? 'Inactive' : 'Active';
    this.user.status = nextStatus;
    this.db.saveUser(this.user);
    alert(`User status successfully changed to ${nextStatus}`);
  }

  banUser(): void {
    if (confirm(`Ban ${this.user.name}? This disables their account access.`)) {
      this.user.status = 'Banned';
      this.db.saveUser(this.user);
      alert('User banned.');
    }
  }

  unbanUser(): void {
    this.user.status = 'Active';
    this.db.saveUser(this.user);
    alert('User unbanned.');
  }
}
