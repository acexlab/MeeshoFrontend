import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Notification } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent {
  typeFilter = 'All';

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  get myNotifications(): Notification[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    
    return this.db.getNotifications()
      .filter(n => n.recipientId === seller.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  get filteredNotifications(): Notification[] {
    if (this.typeFilter === 'All') {
      return this.myNotifications;
    }
    return this.myNotifications.filter(n => n.type === this.typeFilter);
  }

  get unreadCount(): number {
    return this.myNotifications.filter(n => !n.read).length;
  }

  markAllAsRead(): void {
    const seller = this.auth.currentSeller();
    if (seller) {
      const list = this.db.getNotifications();
      list.forEach(n => {
        if (n.recipientId === seller.id) {
          n.read = true;
        }
      });
      localStorage.setItem('meesho_notifications', JSON.stringify(list));
    }
  }

  markAsRead(not: Notification): void {
    not.read = true;
    this.db.saveNotification(not);
  }

  deleteNotification(id: string): void {
    this.db.deleteNotification(id);
  }
}
