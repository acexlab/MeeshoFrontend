import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BuyerService } from '../../services/buyer.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-buyer-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-detail.component.html'
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;

  constructor(
    public buyerService: BuyerService,
    private readonly route: ActivatedRoute,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const idStr = params.get('id');
      if (idStr) {
        const id = parseInt(idStr, 10);
        const allProds = this.db.getProducts();
        const found = allProds.find(p => p.id === id);
        if (found) {
          this.product = found;
          this.buyerService.selectedProduct = found;
          this.buyerService.loadReviews(id);
        }
      }
    });
  }
}
