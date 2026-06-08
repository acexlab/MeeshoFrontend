import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { SellerApiService } from '../../../core/services/seller-api.service';
import { lastValueFrom } from 'rxjs';

interface InventoryHistoryEntry {
  date: string;
  sku: string;
  name: string;
  type: 'Stock In' | 'Stock Out' | 'Audit';
  quantity: number;
  remaining: number;
}

@Component({
  selector: 'app-seller-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.css'
})
export class InventoryComponent implements OnInit {
  searchQuery = '';
  warehouseFilter = 'All';
  newWarehouseName = '';
  newWarehouseLoc = '';
  warehouseError = '';

  // Mock inventory logs
  inventoryHistory: InventoryHistoryEntry[] = [];

  productsList: any[] = [];
  warehousesList: any[] = []; // Currently no backend support for warehouses

  constructor(
    readonly auth: AuthService,
    private readonly sellerApi: SellerApiService
  ) {}

  async ngOnInit(): Promise<void> {
    this.seedInventoryHistory();
    await this.loadProducts();
  }

  async loadProducts() {
    try {
      const res = await lastValueFrom(this.sellerApi.getProducts());
      this.productsList = res.data;
    } catch (e) {
      console.error('Failed to load products for inventory', e);
    }
  }

  get myProducts(): any[] {
    return this.productsList;
  }

  get myWarehouses(): any[] {
    return this.warehousesList;
  }

  get filteredProducts(): any[] {
    let list = [...this.myProducts];
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(p => p.name?.toLowerCase().includes(search) || p.variants?.[0]?.sku?.toLowerCase().includes(search));
    }
    return list;
  }

  get lowStockProducts(): any[] {
    return this.myProducts.filter(p => (p.variants?.[0]?.stock || 0) < 10);
  }

  async updateStock(product: any, amount: number): Promise<void> {
    const mainVariant = product.variants?.[0];
    if (!mainVariant) {
      alert('Product has no variants to update stock for.');
      return;
    }

    const newStock = Math.max(0, (mainVariant.stock || 0) + amount);
    
    try {
      await lastValueFrom(this.sellerApi.updateStock(mainVariant.id, newStock));
      mainVariant.stock = newStock;

      // Append to logs
      this.inventoryHistory.unshift({
        date: new Date().toISOString(),
        sku: mainVariant.sku || '',
        name: product.name,
        type: amount > 0 ? 'Stock In' : 'Stock Out',
        quantity: Math.abs(amount),
        remaining: newStock
      });
    } catch (e) {
      alert('Failed to update stock via API.');
    }
  }

  async quickSetStock(product: any, event: any): Promise<void> {
    const targetVal = Number(event.target.value);
    if (targetVal >= 0) {
      const mainVariant = product.variants?.[0];
      if (!mainVariant) return;

      const prev = mainVariant.stock || 0;
      try {
        await lastValueFrom(this.sellerApi.updateStock(mainVariant.id, targetVal));
        mainVariant.stock = targetVal;

        this.inventoryHistory.unshift({
          date: new Date().toISOString(),
          sku: mainVariant.sku || '',
          name: product.name,
          type: 'Audit',
          quantity: Math.abs(targetVal - prev),
          remaining: targetVal
        });
      } catch (e) {
        alert('Failed to update stock.');
      }
    }
  }

  addWarehouse(): void {
    const name = this.newWarehouseName.trim();
    const loc = this.newWarehouseLoc.trim();
    
    if (!name || !loc) {
      this.warehouseError = 'Warehouse name and location are required.';
      return;
    }

    this.warehousesList.push({
      id: `wh_${Date.now()}`,
      name: name,
      location: loc,
      createdAt: new Date().toISOString()
    });

    this.newWarehouseName = '';
    this.newWarehouseLoc = '';
    this.warehouseError = '';
    alert('Warehouse successfully registered. (Mock implementation, backend unsupported).');
  }

  private seedInventoryHistory(): void {
    this.inventoryHistory = [
      { date: new Date(Date.now() - 3600000 * 12).toISOString(), sku: 'MSH-1001', name: 'Printed Rayon Kurti Set', type: 'Stock In', quantity: 20, remaining: 50 },
      { date: new Date(Date.now() - 3600000 * 36).toISOString(), sku: 'MSH-1002', name: 'Soft Silk Festive Saree', type: 'Stock Out', quantity: 1, remaining: 49 },
      { date: new Date(Date.now() - 3600000 * 48).toISOString(), sku: 'MSH-1003', name: 'Oxidised Silver Necklace', type: 'Audit', quantity: 5, remaining: 30 }
    ];
  }
}
