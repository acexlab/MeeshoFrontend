import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface DashboardStats {
  totalUsers: number;
  totalSellers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  recentOrders: any[];
}

export interface CouponData {
  id?: string;
  code: string;
  discountAmount?: number;
  discountPercent?: number;
  minOrderValue?: number;
  isActive: boolean;
  expiryDate: string;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly baseUrl = '/api/admin';

  constructor(private readonly http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('meesho_auth_token');
    return { headers: { Authorization: `Bearer ${token}` } };
  }

  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.baseUrl}/dashboard-stats`, this.getHeaders());
  }

  getUsers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/users`, this.getHeaders());
  }

  updateUserStatus(id: string, status: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/${id}/status`, `"${status}"`, { ...this.getHeaders(), headers: { ...this.getHeaders().headers, 'Content-Type': 'application/json' } });
  }

  getSellers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/sellers`, this.getHeaders());
  }

  updateSellerStatus(id: string, status: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/sellers/${id}/status`, `"${status}"`, { ...this.getHeaders(), headers: { ...this.getHeaders().headers, 'Content-Type': 'application/json' } });
  }

  getProducts(): Observable<any> {
    return this.http.get(`${this.baseUrl}/products`, this.getHeaders());
  }

  updateProductApproval(id: string, isApproved: boolean): Observable<any> {
    return this.http.put(`${this.baseUrl}/products/${id}/approval`, { isApproved }, { ...this.getHeaders(), headers: { ...this.getHeaders().headers, 'Content-Type': 'application/json' } });
  }

  getOrders(): Observable<any> {
    return this.http.get(`${this.baseUrl}/orders`, this.getHeaders());
  }

  updateOrderStatus(id: string, status: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/orders/${id}/status`, `"${status}"`, { ...this.getHeaders(), headers: { ...this.getHeaders().headers, 'Content-Type': 'application/json' } });
  }

  getCoupons(): Observable<any> {
    return this.http.get(`${this.baseUrl}/coupons`, this.getHeaders());
  }

  createCoupon(coupon: CouponData): Observable<any> {
    return this.http.post(`${this.baseUrl}/coupons`, coupon, this.getHeaders());
  }

  deleteCoupon(code: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/coupons/${code}`, this.getHeaders());
  }

  getReports(): Observable<any> {
    return this.http.get(`${this.baseUrl}/reports`, this.getHeaders());
  }
}
