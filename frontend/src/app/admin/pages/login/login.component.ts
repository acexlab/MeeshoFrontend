import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <span class="meesho-logo" routerLink="/">meesho</span>
          <h2>Platform Control Panel</h2>
          <p>Please enter administrative credentials to access moderation pipelines, directories, and sales reports.</p>
        </div>
        
        <form (submit)="$event.preventDefault(); handleLogin()">
          <div class="form-group">
            <label for="email">Admin Email Address</label>
            <input type="email" id="email" name="email" [(ngModel)]="email" placeholder="admin@meesho.com" required />
          </div>
          
          <div class="form-group">
            <label for="password">Security Password</label>
            <input type="password" id="password" name="password" [(ngModel)]="password" placeholder="••••••••" required />
          </div>
          
          @if (errorMessage) {
            <div class="error-banner">{{ errorMessage }}</div>
          }
          
          <button type="submit" class="submit-btn" [disabled]="loading">
            {{ loading ? 'Securing session...' : 'Authenticate Console' }}
          </button>
        </form>
        
        <div class="auth-footer">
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
      max-width: 420px;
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
      margin-bottom: 16px;
      text-align: left;
    }
    .form-group label {
      font-size: 13px;
      font-weight: 700;
      color: #514d66;
    }
    .form-group input {
      height: 44px;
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
    .demo-tip {
      background-color: #f3f2f8;
      padding: 8px;
      border-radius: 4px;
      font-size: 12px;
      margin: 0;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  async handleLogin() {
    this.loading = true;
    this.errorMessage = '';
    try {
      await this.auth.login(this.email, this.password);
      this.router.navigate(['/admin/dashboard']);
    } catch (e: any) {
      this.errorMessage = e.message || 'Authentication failed.';
    } finally {
      this.loading = false;
    }
  }
}
