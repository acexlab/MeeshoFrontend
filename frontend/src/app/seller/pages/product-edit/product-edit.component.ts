import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-product-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-edit.component.html',
  styleUrl: './product-edit.component.css'
})
export class ProductEditComponent implements OnInit {
  productId!: number;
  product!: Product;

  // Form fields
  name = '';
  description = '';
  category = '';
  brand = '';
  price: number | null = null;
  originalPrice: number | null = null;
  stock = 0;
  sku = '';
  variantsInput = '';
  tagsInput = '';
  
  // Image list
  images: string[] = [];
  imageUrlInput = '';

  categoriesList: string[] = [];

  errorMessage = '';
  loading = false;
  dragOver = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly auth: AuthService,
    private readonly db: DatabaseService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.categoriesList = this.db.getCategories().map(c => c.name);
    
    // Get product ID from route params
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.productId = Number(idParam);
      this.loadProduct();
    } else {
      this.errorMessage = 'Invalid product link.';
    }
  }

  private loadProduct(): void {
    const prod = this.db.getProducts().find(p => p.id === this.productId);
    if (!prod) {
      this.errorMessage = 'Product not found in database.';
      return;
    }
    
    this.product = prod;
    this.name = prod.name;
    this.description = prod.description || '';
    this.category = prod.category;
    this.brand = prod.brand || '';
    this.price = prod.price;
    this.originalPrice = prod.originalPrice;
    this.stock = prod.stock || 0;
    this.sku = prod.sku || '';
    this.variantsInput = prod.variants ? prod.variants.join(', ') : '';
    this.tagsInput = prod.tags ? prod.tags.join(', ') : '';
    this.images = prod.images ? [...prod.images] : [prod.image];
  }

  // File drop/upload handlers
  onFileSelected(event: any): void {
    const files = event.target.files;
    this.processFiles(files);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
    const files = event.dataTransfer?.files;
    if (files) {
      this.processFiles(files);
    }
  }

  private processFiles(files: FileList): void {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.images.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  addImageUrl(): void {
    const url = this.imageUrlInput.trim();
    if (url) {
      this.images.push(url);
      this.imageUrlInput = '';
    }
  }

  removeImage(index: number): void {
    this.images.splice(index, 1);
  }

  moveImageLeft(index: number, event: MouseEvent): void {
    event.stopPropagation();
    if (index > 0) {
      const temp = this.images[index];
      this.images[index] = this.images[index - 1];
      this.images[index - 1] = temp;
    }
  }

  moveImageRight(index: number, event: MouseEvent): void {
    event.stopPropagation();
    if (index < this.images.length - 1) {
      const temp = this.images[index];
      this.images[index] = this.images[index + 1];
      this.images[index + 1] = temp;
    }
  }

  handleSubmit(status: 'Draft' | 'Pending Approval' | 'Approved'): void {
    if (!this.name || !this.price) {
      this.errorMessage = 'Product name and price are required fields.';
      return;
    }

    const seller = this.auth.currentSeller();
    if (!seller) {
      this.errorMessage = 'No active seller session found.';
      return;
    }

    this.loading = true;
    try {
      const updatedProduct: Product = {
        ...this.product,
        name: this.name,
        category: this.category,
        price: Number(this.price),
        originalPrice: Number(this.originalPrice || (this.price * 1.5)),
        image: this.images[0] || this.product.image,
        supplier: seller.shopName,
        sku: this.sku || this.product.sku,
        stock: Number(this.stock),
        approvalStatus: status,
        variants: this.variantsInput ? this.variantsInput.split(',').map(v => v.trim()).filter(Boolean) : ['Free Size'],
        images: this.images.length > 0 ? this.images : [this.product.image],
        description: this.description,
        brand: this.brand || seller.shopName,
        tags: this.tagsInput ? this.tagsInput.split(',').map(t => t.trim()).filter(Boolean) : [this.category.toLowerCase()]
      };

      this.db.saveProduct(updatedProduct);

      // Create admin notification if submitting review
      if (status === 'Pending Approval' && this.product.approvalStatus !== 'Pending Approval') {
        this.db.saveNotification({
          id: `not_${Date.now()}`,
          recipientId: 'admin',
          type: 'Product',
          title: 'Product Review Required',
          message: `${seller.shopName} edited product: ${this.name}. Requires approval.`,
          read: false,
          createdAt: new Date().toISOString()
        });
      }

      alert('Product changes saved successfully.');
      this.router.navigate(['/seller/products']);
    } catch (e: any) {
      this.errorMessage = e.message || 'Failed to update product.';
    } finally {
      this.loading = false;
    }
  }
}
