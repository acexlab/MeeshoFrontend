import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Notification } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent {
  constructor(private readonly db: DatabaseService) {}

  get adminNotifications(): Notification[] {
    return this.db.getNotifications()
      .filter(n => n.recipientId === 'admin')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  get unreadCount(): number {
    return this.adminNotifications.filter(n => !n.read).length;
  }

  markAllAsRead(): void {
    const list = this.db.getNotifications();
    list.forEach(n => {
      if (n.recipientId === 'admin') {
        n.read = true;
      }
    });
    localStorage.setItem('meesho_notifications', JSON.stringify(list));
  }

  markAsRead(not: Notification): void {
    not.read = true;
    this.db.saveNotification(not);
  }

  deleteNotification(id: string): void {
    this.db.deleteNotification(id);
  }
}
