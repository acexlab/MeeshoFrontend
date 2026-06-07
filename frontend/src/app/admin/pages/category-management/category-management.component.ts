import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../../core/services/database.service';
import { Category } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-category-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './category-management.component.html',
  styleUrl: './category-management.component.css'
})
export class CategoryManagementComponent {
  name = '';
  description = '';
  displayOrder = 1;
  parentCategoryId = '';
  status: Category['status'] = 'Active';

  errorMessage = '';

  constructor(private readonly db: DatabaseService) {}

  get categories(): Category[] {
    return this.db.getCategories();
  }

  getProductsCount(categoryName: string): number {
    return this.db.getProducts().filter(p => p.category.toLowerCase() === categoryName.toLowerCase()).length;
  }

  saveCategory(): void {
    if (!this.name) {
      this.errorMessage = 'Category name is required.';
      return;
    }

    const category: Category = {
      id: `cat_${Date.now()}`,
      name: this.name.trim(),
      description: this.description.trim(),
      displayOrder: Number(this.displayOrder),
      status: this.status,
      parentCategoryId: this.parentCategoryId || undefined
    };

    this.db.saveCategory(category);
    this.name = '';
    this.description = '';
    this.displayOrder = this.categories.length + 1;
    this.parentCategoryId = '';
    this.status = 'Active';
    this.errorMessage = '';
    alert('Category saved successfully.');
  }

  deleteCategory(id: string, name: string): void {
    if (this.getProductsCount(name) > 0) {
      alert('Cannot delete category because it contains active product listings. Reallocate products first.');
      return;
    }
    if (confirm(`Are you sure you want to delete the category: ${name}?`)) {
      this.db.deleteCategory(id);
      alert('Category deleted.');
    }
  }
}
