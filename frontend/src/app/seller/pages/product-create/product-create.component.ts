import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { SellerApiService } from '../../../core/services/seller-api.service';
import { lastValueFrom } from 'rxjs';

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
    private readonly sellerApi: SellerApiService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    // Categories should theoretically come from an API, but for now we hardcode or keep generic
    this.categoriesList = ['Sarees', 'Kurtis', 'Jewellery', 'Dresses', 'Menswear', 'Electronics', 'Home'];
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

  async handleSubmit(status: 'Draft' | 'Pending Approval'): Promise<void> {
    if (!this.name || !this.price) {
      this.errorMessage = 'Product name and price are required fields.';
      window.scrollTo(0, 0);
      return;
    }

    this.loading = true;
    try {
      const isApproved = status === 'Pending Approval' ? false : false; // Backend controls approval, but seller requests it

      const request = {
        name: this.name,
        description: this.description || this.name,
        brand: this.brand || 'No Brand',
        categoryName: this.category,
        sku: this.sku || `MSH-${Date.now().toString().slice(-6)}`,
        price: Number(this.price),
        mrp: Number(this.originalPrice || (this.price * 1.5)),
        stock: Number(this.stock),
        images: this.images.length > 0 ? this.images : ['https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=500&q=80'],
        isApproved: false // Always false initially when created by seller
      };

      await lastValueFrom(this.sellerApi.addProduct(request as any));

      alert(status === 'Draft' ? 'Product saved as Draft.' : 'Product submitted for admin approval.');
      this.router.navigate(['/seller/products']);
    } catch (e: any) {
      this.errorMessage = e.message || 'Failed to list product.';
    } finally {
      this.loading = false;
    }
  }
}
