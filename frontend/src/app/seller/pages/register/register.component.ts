import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-seller-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <span class="meesho-logo" routerLink="/">meesho</span>
          <h2>Register as a Meesho Supplier</h2>
          <p>Sell to 10 crore+ customers across India at 0% Commission!</p>
        </div>
        
        <form (submit)="$event.preventDefault(); handleRegister()">
          <div class="form-group">
            <label for="ownerName">Owner Full Name</label>
            <input type="text" id="ownerName" name="ownerName" [(ngModel)]="ownerName" placeholder="e.g. John Doe" required />
          </div>
          
          <div class="form-group">
            <label for="shopName">Shop / Company Name</label>
            <input type="text" id="shopName" name="shopName" [(ngModel)]="shopName" placeholder="e.g. Naira Styles" required />
          </div>

          <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" name="email" [(ngModel)]="email" placeholder="owner@store.com" required />
          </div>
          
          <div class="form-group">
            <label for="phone">Phone Number</label>
            <input type="tel" id="phone" name="phone" [(ngModel)]="phone" placeholder="9876543210" required />
          </div>
          
          <div class="form-group">
            <label for="password">Create Password</label>
            <input type="password" id="password" name="password" [(ngModel)]="password" placeholder="Create login password" required />
          </div>
          
          @if (errorMessage) {
            <div class="error-banner">{{ errorMessage }}</div>
          }
          
          <button type="submit" class="submit-btn" [disabled]="loading">
            {{ loading ? 'Creating store account...' : 'Start Selling on Meesho' }}
          </button>
        </form>
        
        <div class="auth-footer">
          <p>Already registered? <a routerLink="/seller/login">Login to Store</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background-color: #f6f5fa;
      padding: 24px;
      font-family: sans-serif;
    }
    .auth-card {
      width: 100%;
      max-width: 460px;
      background-color: #fff;
      border: 1px solid #e1dfeb;
      border-radius: 8px;
      padding: 36px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.03);
    }
    .auth-header {
      text-align: center;
      margin-bottom: 24px;
    }
    .meesho-logo {
      color: #a7198d;
      font-size: 32px;
      font-weight: 800;
      letter-spacing: -1.5px;
      cursor: pointer;
      display: block;
      margin-bottom: 8px;
    }
    .auth-header h2 {
      margin: 0 0 8px;
      font-size: 20px;
      color: #1f2435;
    }
    .auth-header p {
      margin: 0;
      font-size: 13px;
      color: #6f6b82;
      line-height: 1.5;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
    }
    .form-group label {
      font-size: 13px;
      font-weight: 700;
      color: #514d66;
    }
    .form-group input {
      height: 42px;
      padding: 0 12px;
      border: 1px solid #cfcadd;
      border-radius: 6px;
      font-size: 14px;
      outline: 0;
    }
    .form-group input:focus {
      border-color: #a7198d;
    }
    .error-banner {
      background-color: #fee4e2;
      border: 1px solid #fec3be;
      color: #b42318;
      padding: 10px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 16px;
    }
    .submit-btn {
      width: 100%;
      height: 44px;
      background-color: #a7198d;
      color: #fff;
      font-weight: 700;
      border: 0;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 0.2s;
    }
    .submit-btn:hover {
      background-color: #8c1275;
    }
    .submit-btn:disabled {
      background-color: #dfdae8;
      cursor: not-allowed;
    }
    .auth-footer {
      margin-top: 24px;
      text-align: center;
      font-size: 13px;
    }
    .auth-footer a {
      color: #a7198d;
      text-decoration: none;
      font-weight: 700;
    }
  `]
})
export class RegisterComponent {
  ownerName = '';
  shopName = '';
  email = '';
  phone = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  async handleRegister() {
    if (!this.ownerName || !this.shopName || !this.email || !this.phone || !this.password) {
      this.errorMessage = 'Please fill out all required fields.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    try {
      await this.auth.registerSeller({
        email: this.email,
        phone: this.phone,
        ownerName: this.ownerName,
        shopName: this.shopName,
        password: this.password
      });
      // Redirect to onboarding/dashboard
      this.router.navigate(['/seller/dashboard']);
    } catch (e: any) {
      this.errorMessage = e.message || 'Registration failed.';
    } finally {
      this.loading = false;
    }
  }
}
