import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { SellerApiService } from '../../../core/services/seller-api.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-seller-product-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-edit.component.html',
  styleUrl: './product-edit.component.css'
})
export class ProductEditComponent implements OnInit {
  productId!: string | number;
  product!: any;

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
    private readonly sellerApi: SellerApiService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    // Categories should come from API, hardcoded for now
    this.categoriesList = ['Sarees', 'Kurtis', 'Jewellery', 'Dresses', 'Menswear', 'Electronics', 'Home'];
    
    // Get product ID from route params
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.productId = idParam;
      this.loadProduct();
    } else {
      this.errorMessage = 'Invalid product link.';
    }
  }

  private async loadProduct(): Promise<void> {
    try {
      // Find the product among seller products
      const res = await lastValueFrom(this.sellerApi.getProducts());
      const prod = res.data?.find((p: any) => p.id === this.productId);

      if (!prod) {
        this.errorMessage = 'Product not found in database.';
        return;
      }
      
      this.product = prod;
      this.name = prod.name;
      this.description = prod.description || '';
      this.category = prod.categoryName;
      this.brand = prod.brand || '';
      
      const mainVariant = prod.variants?.[0];
      if (mainVariant) {
        this.price = mainVariant.price;
        this.originalPrice = mainVariant.mrp;
        this.stock = mainVariant.stock || 0;
        this.sku = mainVariant.sku || '';
      }
      
      // Variants array and tags not fully supported on backend create request yet, skip mapped inputs
      this.variantsInput = '';
      this.tagsInput = '';
      this.images = prod.images ? [...prod.images] : [];
    } catch (e) {
      this.errorMessage = 'Failed to load product from API.';
    }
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

  async handleSubmit(status: 'Draft' | 'Pending Approval' | 'Approved'): Promise<void> {
    if (!this.name || !this.price) {
      this.errorMessage = 'Product name and price are required fields.';
      return;
    }

    this.loading = true;
    try {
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
        isApproved: false // Always reset to false to trigger review if edited? Backend logic will handle.
      };

      await lastValueFrom(this.sellerApi.updateProduct(this.productId as string, request as any));

      alert('Product changes saved successfully.');
      this.router.navigate(['/seller/products']);
    } catch (e: any) {
      this.errorMessage = e.message || 'Failed to update product.';
    } finally {
      this.loading = false;
    }
  }
}
