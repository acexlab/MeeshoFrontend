import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BuyerService } from '../../services/buyer.service';

@Component({
  selector: 'app-buyer-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html'
})
export class CartComponent {
  constructor(public buyerService: BuyerService) {}
}
