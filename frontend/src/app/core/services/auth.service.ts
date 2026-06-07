import { Injectable, signal, computed } from '@angular/core';
import { DatabaseService } from './database.service';
import { User, Seller } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Current user signal
  readonly currentUser = signal<User | null>(null);
  // Current seller signal (for seller role only)
  readonly currentSeller = signal<Seller | null>(null);
  
  // Computed helpers
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isCustomer = computed(() => this.currentUser()?.role === 'Customer');
  readonly isSeller = computed(() => this.currentUser()?.role === 'Seller');
  readonly isAdmin = computed(() => this.currentUser()?.role === 'Admin');

  constructor(private readonly db: DatabaseService) {
    this.autoRestoreSession();
  }

  private autoRestoreSession(): void {
    const token = localStorage.getItem('meesho_auth_token');
    const role = localStorage.getItem('meesho_auth_role') as User['role'];
    const email = localStorage.getItem('meesho_auth_email');

    if (token && role && email) {
      const user = this.db.getUsers().find(u => u.email === email && u.role === role);
      if (user) {
        if (user.status === 'Banned' || user.status === 'Inactive') {
          this.logout();
          return;
        }
        this.currentUser.set(user);
        if (role === 'Seller') {
          const seller = this.db.getSellers().find(s => s.email === email);
          if (seller) {
            this.currentSeller.set(seller);
          }
        }
      }
    }
  }

  login(email: string, password: string, role?: User['role']): Promise<User> {
    return new Promise((resolve, reject) => {
      // For testing/mocking purposes:
      // We check our database users
      const emailLower = email.trim().toLowerCase();
      let user = this.db.getUsers().find(u => u.email === emailLower && (!role || u.role === role));
      if (!user) {
        user = this.db.getUsers().find(u => u.email === emailLower);
      }

      if (!user) {
        reject(new Error('Account not found for the provided email.'));
        return;
      }

      if (user.status === 'Banned') {
        reject(new Error('This account has been banned by the administrator.'));
        return;
      }

      if (user.status === 'Inactive') {
        reject(new Error('This account is inactive. Please contact support.'));
        return;
      }

      // Simple password check (seller password matches input)
      // Since it's a frontend mock, we allow 'password' or any match if password check passes.
      // If the email is admin@meesho.com, password must be admin123
      if (emailLower === 'admin@meesho.com' && password !== 'admin123') {
        reject(new Error('Invalid password for administrator.'));
        return;
      }

      if (emailLower === 'seller@meesho.com' && password !== 'seller123') {
        reject(new Error('Invalid password for seller.'));
        return;
      }

      const userRole = user.role;

      // Session save
      const mockToken = `mock-jwt-token-${user.id}-${Date.now()}`;
      localStorage.setItem('meesho_auth_token', mockToken);
      localStorage.setItem('meesho_auth_role', userRole);
      localStorage.setItem('meesho_auth_email', user.email);
      localStorage.setItem('meesho_auth_userId', user.id);
      localStorage.setItem('meesho_auth_refreshToken', `mock-refresh-${user.id}`);

      this.currentUser.set(user);

      if (userRole === 'Seller') {
        const seller = this.db.getSellers().find(s => s.email === emailLower);
        if (seller) {
          this.currentSeller.set(seller);
        } else {
          // If seller object doesn't exist, create a shell
          const newSeller: Seller = {
            id: `sel_${user.id}`,
            email: user.email,
            phone: user.phone,
            ownerName: user.name,
            shopName: 'My Store',
            status: 'Pending',
            documentsUploaded: false,
            registeredAt: new Date().toISOString()
          };
          this.db.saveSeller(newSeller);
          this.currentSeller.set(newSeller);
        }
      }

      resolve(user);
    });
  }

  registerSeller(payload: {
    email: string;
    phone: string;
    ownerName: string;
    shopName: string;
    password?: string;
  }): Promise<User> {
    return new Promise((resolve, reject) => {
      const emailLower = payload.email.trim().toLowerCase();
      const users = this.db.getUsers();

      if (users.some(u => u.email === emailLower && u.role === 'Seller')) {
        reject(new Error('A seller with this email is already registered.'));
        return;
      }

      const userId = `user_${Date.now()}`;
      const newUser: User = {
        id: userId,
        email: emailLower,
        phone: payload.phone,
        role: 'Seller',
        name: payload.ownerName,
        status: 'Active',
        registeredAt: new Date().toISOString()
      };
      
      const newSeller: Seller = {
        id: `sel_${userId}`,
        email: emailLower,
        phone: payload.phone,
        ownerName: payload.ownerName,
        shopName: payload.shopName,
        status: 'Pending', // Pending approval by Admin
        documentsUploaded: false,
        registeredAt: new Date().toISOString()
      };

      this.db.saveUser(newUser);
      this.db.saveSeller(newSeller);

      // Save admin notification about new seller registration
      this.db.saveNotification({
        id: `not_${Date.now()}`,
        recipientId: 'admin',
        type: 'Approval',
        title: 'New Seller Registration',
        message: `${payload.shopName} (Owner: ${payload.ownerName}) registered. Requires approval.`,
        read: false,
        createdAt: new Date().toISOString()
      });

      // Automatically log them in
      const mockToken = `mock-jwt-token-${userId}-${Date.now()}`;
      localStorage.setItem('meesho_auth_token', mockToken);
      localStorage.setItem('meesho_auth_role', 'Seller');
      localStorage.setItem('meesho_auth_email', emailLower);
      localStorage.setItem('meesho_auth_userId', userId);
      localStorage.setItem('meesho_auth_refreshToken', `mock-refresh-${userId}`);

      this.currentUser.set(newUser);
      this.currentSeller.set(newSeller);

      resolve(newUser);
    });
  }

  logout(): void {
    localStorage.removeItem('meesho_auth_token');
    localStorage.removeItem('meesho_auth_role');
    localStorage.removeItem('meesho_auth_email');
    localStorage.removeItem('meesho_auth_userId');
    localStorage.removeItem('meesho_auth_refreshToken');

    this.currentUser.set(null);
    this.currentSeller.set(null);
  }

  updateSellerDetails(seller: Seller): void {
    this.db.saveSeller(seller);
    this.currentSeller.set(seller);
  }

  refreshToken(): Promise<string> {
    return new Promise((resolve) => {
      const userId = localStorage.getItem('meesho_auth_userId') || 'guest';
      const mockToken = `mock-jwt-token-${userId}-${Date.now()}`;
      localStorage.setItem('meesho_auth_token', mockToken);
      resolve(mockToken);
    });
  }
}
