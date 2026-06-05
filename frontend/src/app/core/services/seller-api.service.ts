import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface SellerRegistrationRequest {
  email: string;
  phone: string;
  password: string;
  ownerName: string;
  shopName: string;
  gstNumber?: string;
  panNumber?: string;
  bankAccount?: string;
  address?: string;
  documentsUploaded?: boolean;
}

export interface SellerLoginRequest {
  email: string;
  password: string;
}

export interface SellerProductRequest {
  name: string;
  category: string;
  price: number;
  stock: number;
  variants: string[];
  images: string[];
  videos: string[];
  warehouse: string;
}

@Injectable({ providedIn: 'root' })
export class SellerApiService {
  private readonly baseUrl = '/api/seller';

  constructor(private readonly http: HttpClient) {}

  registerSeller(request: SellerRegistrationRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/register`, request);
  }

  loginSeller(request: SellerLoginRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/login`, request);
  }

  getDashboard(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/dashboard`);
  }

  updateVerification(type: 'kyc' | 'gst' | 'pan' | 'bank' | 'documents', payload: unknown): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/verification/${type}`, payload);
  }

  addProduct(request: SellerProductRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/products`, request);
  }

  bulkUploadProducts(requests: SellerProductRequest[]): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/products/bulk`, requests);
  }

  updateProductApproval(productSku: string, status: 'Approved' | 'In Review' | 'Rejected'): Observable<unknown> {
    return this.http.patch(`${this.baseUrl}/products/${productSku}/approval`, { status });
  }

  updateStock(productSku: string, stock: number): Observable<unknown> {
    return this.http.patch(`${this.baseUrl}/inventory/${productSku}/stock`, { stock });
  }

  addWarehouse(payload: { name: string; location: string }): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/warehouses`, payload);
  }

  updateOrderStatus(orderId: string, status: 'Accepted' | 'Rejected' | 'Dispatched'): Observable<unknown> {
    return this.http.patch(`${this.baseUrl}/orders/${orderId}/status`, { status });
  }

  printShippingLabel(orderId: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/orders/${orderId}/shipping-label`, {});
  }

  getFinancialReports(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/financials`);
  }
}
