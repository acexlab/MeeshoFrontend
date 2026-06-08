import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminApiService, CouponData } from '../../../core/services/admin-api.service';
import { Coupon } from '../../../core/models/product.model';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-coupons',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './coupons.component.html',
  styleUrl: './coupons.component.css'
})
export class CouponsComponent {
  code = '';
  type: Coupon['type'] = 'Percentage';
  value: number | null = null;
  minOrderAmount = 0;
  expiryDate = '2027-12-31';

  errorMessage = '';

  couponsList: CouponData[] = [];

  constructor(private readonly adminApi: AdminApiService) {
    this.loadCoupons();
  }

  async loadCoupons() {
    try {
      const res = await lastValueFrom(this.adminApi.getCoupons());
      this.couponsList = res.data;
    } catch (e) {
      console.error('Failed to load coupons', e);
    }
  }

  get coupons(): CouponData[] {
    return this.couponsList;
  }

  async saveCoupon(): Promise<void> {
    const codeUpper = this.code.trim().toUpperCase();
    if (!codeUpper || this.value === null) {
      this.errorMessage = 'Coupon code and value are required.';
      return;
    }

    const coupon: CouponData = {
      code: codeUpper,
      discountPercent: this.type === 'Percentage' ? Number(this.value) : undefined,
      discountAmount: this.type === 'Flat' ? Number(this.value) : undefined,
      minOrderValue: Number(this.minOrderAmount),
      expiryDate: new Date(this.expiryDate).toISOString(),
      isActive: true
    };

    try {
      await lastValueFrom(this.adminApi.createCoupon(coupon));
      this.code = '';
      this.value = null;
      this.minOrderAmount = 0;
      this.expiryDate = '2027-12-31';
      this.errorMessage = '';
      alert('Coupon policy registered successfully.');
      this.loadCoupons();
    } catch (e) {
      this.errorMessage = 'Failed to create coupon.';
    }
  }

  toggleActive(coupon: CouponData): void {
    // Note: To fully support this, backend should have a toggle API.
    // Assuming we could re-post it or create a new endpoint, for now we will alert:
    alert('Updating existing coupon active status is not fully supported by backend yet. You can delete and recreate it.');
  }

  async deleteCoupon(code: string): Promise<void> {
    if (confirm(`Delete coupon policy: ${code}?`)) {
      try {
        await lastValueFrom(this.adminApi.deleteCoupon(code));
        alert('Coupon deleted.');
        this.loadCoupons();
      } catch (e) {
        alert('Failed to delete coupon.');
      }
    }
  }
}
