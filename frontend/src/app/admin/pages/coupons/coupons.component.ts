import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Coupon } from '../../../core/models/product.model';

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

  constructor(private readonly db: DatabaseService) {}

  get coupons(): Coupon[] {
    return this.db.getCoupons();
  }

  saveCoupon(): void {
    const codeUpper = this.code.trim().toUpperCase();
    if (!codeUpper || this.value === null) {
      this.errorMessage = 'Coupon code and value are required.';
      return;
    }

    const coupon: Coupon = {
      code: codeUpper,
      type: this.type,
      value: Number(this.value),
      minOrderAmount: Number(this.minOrderAmount),
      expiryDate: this.expiryDate,
      active: true
    };

    this.db.saveCoupon(coupon);
    this.code = '';
    this.value = null;
    this.minOrderAmount = 0;
    this.expiryDate = '2027-12-31';
    this.errorMessage = '';
    alert('Coupon policy registered successfully.');
  }

  toggleActive(coupon: Coupon): void {
    coupon.active = !coupon.active;
    this.db.saveCoupon(coupon);
  }

  deleteCoupon(code: string): void {
    if (confirm(`Delete coupon policy: ${code}?`)) {
      this.db.deleteCoupon(code);
      alert('Coupon deleted.');
    }
  }
}
