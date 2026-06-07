import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuyerService } from '../../services/buyer.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-buyer-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './header.component.html'
})
export class HeaderComponent {
  constructor(
    public buyerService: BuyerService,
    public auth: AuthService
  ) {}
}
