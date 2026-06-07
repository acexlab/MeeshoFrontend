import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Notification } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './seller-layout.component.html',
  styleUrl: './seller-layout.component.css'
})
export class SellerLayoutComponent {
  profileOpen = false;
  notificationsOpen = false;

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService,
    private readonly router: Router
  ) {}

  get sellerNotifications(): Notification[] {
    const sellerId = this.auth.currentSeller()?.id || '';
    return this.db.getNotifications()
      .filter(n => n.recipientId === sellerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  get unreadCount(): number {
    return this.sellerNotifications.filter(n => !n.read).length;
  }

  markAllAsRead(): void {
    const sellerId = this.auth.currentSeller()?.id || '';
    const list = this.db.getNotifications();
    list.forEach(n => {
      if (n.recipientId === sellerId) {
        n.read = true;
      }
    });
    localStorage.setItem('meesho_notifications', JSON.stringify(list));
  }

  deleteNotification(id: string, event: MouseEvent): void {
    event.stopPropagation();
    this.db.deleteNotification(id);
  }

  toggleNotifications(): void {
    this.notificationsOpen = !this.notificationsOpen;
    if (this.notificationsOpen) {
      this.markAllAsRead();
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/seller/login']);
  }
}

