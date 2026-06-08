import { Injectable, signal, computed } from '@angular/core';
import { DatabaseService } from './database.service';
import { User, Seller } from '../models/product.model';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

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
  readonly isAdmin = computed(() => this.currentUser()?.role === 'Admin' || this.currentUser()?.role === 'SuperAdmin');

  constructor(
    private readonly db: DatabaseService,
    private readonly http: HttpClient
  ) {
    this.autoRestoreSession();
  }

  private autoRestoreSession(): void {
    const token = localStorage.getItem('meesho_auth_token');
    const role = localStorage.getItem('meesho_auth_role') as User['role'];
    const email = localStorage.getItem('meesho_auth_email');
    const userId = localStorage.getItem('meesho_auth_userId');

    if (token && role && email && userId) {
      const user: User = {
        id: userId,
        email: email,
        phone: '',
        role: role,
        name: (role === 'Admin' || role === 'SuperAdmin') ? 'Platform Administrator' : 'Meesho User',
        status: 'Active',
        isEmailVerified: localStorage.getItem('meesho_auth_isEmailVerified') === 'true',
        registeredAt: new Date().toISOString()
      };
      this.currentUser.set(user);

      if (role === 'Seller') {
        const seller: Seller = {
          id: userId,
          email: email,
          phone: '',
          ownerName: 'Meesho Seller',
          shopName: 'My Store',
          status: 'Approved',
          documentsUploaded: true,
          registeredAt: new Date().toISOString()
        };
        this.currentSeller.set(seller);
      }
      setTimeout(() => this.db.syncWithBackend(), 100);
    }
  }

  async login(email: string, password: string, role?: User['role']): Promise<User> {
    try {
      const response = await lastValueFrom(
        this.http.post<any>('/api/auth/login', { email, password })
      );

      const authData = response.data;
      const user: User = {
        id: authData.userId,
        email: authData.email,
        phone: '',
        role: authData.role,
        name: `${authData.firstName} ${authData.lastName}`,
        status: 'Active',
        isEmailVerified: authData.isEmailVerified,
        registeredAt: new Date().toISOString()
      };

      localStorage.setItem('meesho_auth_token', authData.accessToken);
      localStorage.setItem('meesho_auth_role', authData.role);
      localStorage.setItem('meesho_auth_email', authData.email);
      localStorage.setItem('meesho_auth_userId', authData.userId);
      localStorage.setItem('meesho_auth_refreshToken', authData.refreshToken);
      localStorage.setItem('meesho_auth_isEmailVerified', authData.isEmailVerified ? 'true' : 'false');

      this.currentUser.set(user);

      if (authData.role === 'Seller') {
        try {
          const storeRes = await lastValueFrom(
            this.http.get<any>('/api/seller/store', {
              headers: { Authorization: `Bearer ${authData.accessToken}` }
            })
          );
          const storeData = storeRes.data;
          const seller: Seller = {
            id: authData.userId,
            email: authData.email,
            phone: '',
            ownerName: `${authData.firstName} ${authData.lastName}`,
            shopName: storeData?.storeName || 'My Store',
            gstNumber: storeData?.gstNumber || '',
            status: 'Approved',
            documentsUploaded: true,
            registeredAt: new Date().toISOString()
          };
          this.currentSeller.set(seller);
          this.db.saveSeller(seller);
        } catch (err) {
          const seller: Seller = {
            id: authData.userId,
            email: authData.email,
            phone: '',
            ownerName: `${authData.firstName} ${authData.lastName}`,
            shopName: 'My Store',
            status: 'Approved',
            documentsUploaded: false,
            registeredAt: new Date().toISOString()
          };
          this.currentSeller.set(seller);
          this.db.saveSeller(seller);
        }
      }

      this.db.syncWithBackend();
      return user;
    } catch (e: any) {
      const errMsg = e.error?.message || e.message || 'Login failed';
      throw new Error(errMsg);
    }
  }


  async registerSeller(payload: any): Promise<void> {
    try {
      const response = await lastValueFrom(
        this.http.post<any>('/api/auth/register', {
          firstName: payload.ownerName.split(' ')[0] || 'Seller',
          lastName: payload.ownerName.split(' ').slice(1).join(' ') || 'User',
          email: payload.email,
          password: payload.password,
          roleName: 'Seller'
        })
      );

      const authData = response.data;
      const user: User = {
        id: authData.userId,
        email: authData.email,
        phone: payload.phone,
        role: 'Seller',
        name: payload.ownerName,
        status: 'Active',
        isEmailVerified: authData.isEmailVerified,
        registeredAt: new Date().toISOString()
      };

      localStorage.setItem('meesho_auth_token', authData.accessToken);
      localStorage.setItem('meesho_auth_role', 'Seller');
      localStorage.setItem('meesho_auth_email', authData.email);
      localStorage.setItem('meesho_auth_userId', authData.userId);
      localStorage.setItem('meesho_auth_refreshToken', authData.refreshToken);
      localStorage.setItem('meesho_auth_isEmailVerified', authData.isEmailVerified ? 'true' : 'false');

      this.currentUser.set(user);

      const headers = { headers: { Authorization: `Bearer ${authData.accessToken}` } };
      await lastValueFrom(
        this.http.put<any>('/api/seller/store', {
          storeName: payload.shopName,
          gstNumber: payload.gstNumber,
          pickupAddress: payload.address
        }, headers)
      );

      const seller: Seller = {
        id: authData.userId,
        email: authData.email,
        phone: payload.phone,
        ownerName: payload.ownerName,
        shopName: payload.shopName,
        gstNumber: payload.gstNumber,
        panNumber: payload.panNumber,
        bankAccount: payload.bankAccount,
        address: payload.address,
        status: 'Pending',
        documentsUploaded: true,
        registeredAt: new Date().toISOString()
      };
      this.currentSeller.set(seller);
      
    } catch (e) {
      console.error('Failed to register seller via API:', e);
      throw e;
    }
  }

  async registerCustomer(firstName: string, lastName: string, email: string, password: string): Promise<User> {
    const response = await lastValueFrom(
      this.http.post<any>('/api/auth/register', {
        firstName,
        lastName,
        email,
        password,
        roleName: 'Customer'
      })
    );
    const authData = response.data;
    const user: User = {
      id: authData.userId,
      email: authData.email,
      phone: '',
      role: authData.role,
      name: `${authData.firstName} ${authData.lastName}`,
      status: 'Active',
      isEmailVerified: authData.isEmailVerified,
      registeredAt: new Date().toISOString()
    };
    localStorage.setItem('meesho_auth_token', authData.accessToken);
    localStorage.setItem('meesho_auth_role', authData.role);
    localStorage.setItem('meesho_auth_email', authData.email);
    localStorage.setItem('meesho_auth_userId', authData.userId);
    localStorage.setItem('meesho_auth_refreshToken', authData.refreshToken);
    localStorage.setItem('meesho_auth_isEmailVerified', authData.isEmailVerified ? 'true' : 'false');
    this.currentUser.set(user);
    return user;
  }

  async verifyEmail(email: string, otpCode: string): Promise<User> {
    const response = await lastValueFrom(
      this.http.post<any>('/api/auth/verify-email', { emailOrPhone: email, otpCode })
    );
    const authData = response.data;
    const user: User = {
      id: authData.userId,
      email: authData.email,
      phone: '',
      role: authData.role,
      name: `${authData.firstName} ${authData.lastName}`,
      status: 'Active',
      isEmailVerified: authData.isEmailVerified,
      registeredAt: new Date().toISOString()
    };
    localStorage.setItem('meesho_auth_token', authData.accessToken);
    localStorage.setItem('meesho_auth_role', authData.role);
    localStorage.setItem('meesho_auth_email', authData.email);
    localStorage.setItem('meesho_auth_userId', authData.userId);
    localStorage.setItem('meesho_auth_refreshToken', authData.refreshToken);
    localStorage.setItem('meesho_auth_isEmailVerified', authData.isEmailVerified ? 'true' : 'false');
    this.currentUser.set(user);
    return user;
  }

  async resendOtp(email: string): Promise<void> {
    await lastValueFrom(
      this.http.post<any>('/api/auth/send-otp', { emailOrPhone: email })
    );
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

  async refreshToken(): Promise<string> {
    try {
      const accessToken = localStorage.getItem('meesho_auth_token') || '';
      const refreshToken = localStorage.getItem('meesho_auth_refreshToken') || '';
      const response = await lastValueFrom(
        this.http.post<any>('/api/auth/refresh-token', { accessToken, refreshToken })
      );
      const authData = response.data;
      localStorage.setItem('meesho_auth_token', authData.accessToken);
      localStorage.setItem('meesho_auth_refreshToken', authData.refreshToken);
      return authData.accessToken;
    } catch (e) {
      this.logout();
      return '';
    }
  }

  async forgotPassword(email: string): Promise<any> {
    return lastValueFrom(
      this.http.post<any>('/api/auth/forgot-password', { email })
    );
  }

  async resetPassword(payload: any): Promise<any> {
    return lastValueFrom(
      this.http.post<any>('/api/auth/reset-password', payload)
    );
  }
}
