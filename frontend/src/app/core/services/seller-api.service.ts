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

  private getHeaders() {
    const token = localStorage.getItem('meesho_auth_token');
    return { headers: { Authorization: `Bearer ${token}` } };
  }

  getStore(): Observable<any> {
    return this.http.get(`${this.baseUrl}/store`, this.getHeaders());
  }

  updateStore(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/store`, payload, this.getHeaders());
  }

  getProducts(): Observable<any> {
    return this.http.get(`${this.baseUrl}/products`, this.getHeaders());
  }

  addProduct(request: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/products`, request, this.getHeaders());
  }

  updateProduct(id: string, request: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/products/${id}`, request, this.getHeaders());
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/products/${id}`, this.getHeaders());
  }

  updateStock(variantId: string, stock: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/inventory/${variantId}`, stock, { ...this.getHeaders(), headers: { ...this.getHeaders().headers, 'Content-Type': 'application/json' } });
  }

  getAnalytics(): Observable<any> {
    return this.http.get(`${this.baseUrl}/analytics`, this.getHeaders());
  }

  getOrders(): Observable<any> {
    return this.http.get(`${this.baseUrl}/orders`, this.getHeaders());
  }
}
