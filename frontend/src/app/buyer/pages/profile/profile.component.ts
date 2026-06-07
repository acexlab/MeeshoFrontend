import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BuyerService } from '../../services/buyer.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-buyer-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  constructor(
    public buyerService: BuyerService,
    public auth: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/auth']);
      return;
    }
    this.buyerService.loadBuyerOrders();
    this.buyerService.loadAddresses();
    this.buyerService.loadWishlist();
  }
}
