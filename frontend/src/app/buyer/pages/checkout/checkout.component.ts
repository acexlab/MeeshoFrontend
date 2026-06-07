import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuyerService } from '../../services/buyer.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-buyer-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent implements OnInit {
  constructor(
    public buyerService: BuyerService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.buyerService.loadAddresses();
  }
}
