import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BuyerService } from '../../services/buyer.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-buyer-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.component.html'
})
export class FooterComponent {
  constructor(
    public buyerService: BuyerService,
    public auth: AuthService
  ) {}
}
