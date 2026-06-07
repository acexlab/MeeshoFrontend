import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { BuyerService } from './services/buyer.service';
import { HeaderComponent } from './components/header/header.component';
import { MegaMenuComponent } from './components/mega-menu/mega-menu.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'app-buyer',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, MegaMenuComponent, FooterComponent],
  templateUrl: './buyer.component.html',
  styleUrl: './buyer.component.css'
})
export class BuyerComponent implements OnInit {
  constructor(public buyerService: BuyerService) {}

  ngOnInit(): void {
    this.buyerService.init();
  }
}
