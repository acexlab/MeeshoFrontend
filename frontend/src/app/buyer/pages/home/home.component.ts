import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuyerService } from '../../services/buyer.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';

@Component({
  selector: 'app-buyer-home',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './home.component.html'
})
export class HomeComponent {
  constructor(public buyerService: BuyerService) {}
}
