import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuyerService } from '../../services/buyer.service';

@Component({
  selector: 'app-buyer-mega-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mega-menu.component.html'
})
export class MegaMenuComponent {
  constructor(public buyerService: BuyerService) {}
}
