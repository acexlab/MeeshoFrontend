import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-seller-product-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-create.component.html',
  styleUrl: './product-create.component.css'
})
export class ProductCreateComponent implements OnInit {
  // Form fields
  name = '';
  description = '';
  category = 'Kurtis';
  brand = '';
  price: number | null = null;
  originalPrice: number | null = null;
  stock = 10;
  sku = '';
  variantsInput = '';
  specificationsInput = '';
  tagsInput = '';
  
  // Image list
  images: string[] = [];
  imageUrlInput = '';

  categoriesList: string[] = [];

  errorMessage = '';
  loading = false;
  dragOver = false;

  constructor(
    private readonly auth: AuthService,
    private readonly db: DatabaseService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.categoriesList = this.db.getCategories().map(c => c.name);
    // Generate mock SKU
    this.sku = `MSH-${Date.now().toString().slice(-6)}`;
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

  handleSubmit(status: 'Draft' | 'Pending Approval'): void {
    if (!this.name || !this.price) {
      this.errorMessage = 'Product name and price are required fields.';
      window.scrollTo(0, 0);
      return;
    }

    const seller = this.auth.currentSeller();
    if (!seller) {
      this.errorMessage = 'No active seller session found.';
      return;
    }

    this.loading = true;
    try {
      const newProduct: Product = {
        id: Date.now(),
        name: this.name,
        category: this.category,
        price: Number(this.price),
        originalPrice: Number(this.originalPrice || (this.price * 1.5)),
        rating: 0,
        reviews: 0,
        orders: 0,
        image: this.images[0] || 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=500&q=80',
        badge: 'New Item',
        color: '#a7198d',
        supplier: seller.shopName,
        sku: this.sku || `MSH-${Date.now().toString().slice(-6)}`,
        stock: Number(this.stock),
        approvalStatus: status,
        variants: this.variantsInput ? this.variantsInput.split(',').map(v => v.trim()).filter(Boolean) : ['Free Size'],
        images: this.images.length > 0 ? this.images : ['https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=500&q=80'],
        videos: [],
        warehouse: seller.address ? 'Pickup Location' : 'Bengaluru FC',
        description: this.description,
        brand: this.brand || seller.shopName,
        tags: this.tagsInput ? this.tagsInput.split(',').map(t => t.trim()).filter(Boolean) : [this.category.toLowerCase()]
      };

      this.db.saveProduct(newProduct);

      // Create system/admin notification
      if (status === 'Pending Approval') {
        this.db.saveNotification({
          id: `not_${Date.now()}`,
          recipientId: 'admin',
          type: 'Product',
          title: 'Product Review Required',
          message: `${seller.shopName} added a new product: ${this.name}. Requires approval.`,
          read: false,
          createdAt: new Date().toISOString()
        });
      }

      alert(status === 'Draft' ? 'Product saved as Draft.' : 'Product submitted for admin approval.');
      this.router.navigate(['/seller/products']);
    } catch (e: any) {
      this.errorMessage = e.message || 'Failed to list product.';
    } finally {
      this.loading = false;
    }
  }
}
