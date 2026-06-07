import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DatabaseService } from '../../../core/services/database.service';
import { Product, Warehouse } from '../../../core/models/product.model';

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

  constructor(
    readonly auth: AuthService,
    private readonly db: DatabaseService
  ) {}

  ngOnInit(): void {
    this.seedInventoryHistory();
  }

  get myProducts(): Product[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getProducts().filter(p => p.supplier?.toLowerCase() === seller.shopName.toLowerCase());
  }

  get myWarehouses(): Warehouse[] {
    const seller = this.auth.currentSeller();
    if (!seller) return [];
    return this.db.getWarehouses().filter(w => w.sellerId === seller.id);
  }

  get filteredProducts(): Product[] {
    let list = [...this.myProducts];
    const search = this.searchQuery.trim().toLowerCase();
    if (search) {
      list = list.filter(p => p.name.toLowerCase().includes(search) || p.sku?.toLowerCase().includes(search));
    }
    return list;
  }

  get lowStockProducts(): Product[] {
    return this.myProducts.filter(p => (p.stock || 0) < 10);
  }

  updateStock(product: Product, amount: number): void {
    const newStock = Math.max(0, (product.stock || 0) + amount);
    product.stock = newStock;
    this.db.saveProduct(product);

    // Append to logs
    this.inventoryHistory.unshift({
      date: new Date().toISOString(),
      sku: product.sku || '',
      name: product.name,
      type: amount > 0 ? 'Stock In' : 'Stock Out',
      quantity: Math.abs(amount),
      remaining: newStock
    });
  }

  quickSetStock(product: Product, event: any): void {
    const targetVal = Number(event.target.value);
    if (targetVal >= 0) {
      const prev = product.stock || 0;
      product.stock = targetVal;
      this.db.saveProduct(product);

      this.inventoryHistory.unshift({
        date: new Date().toISOString(),
        sku: product.sku || '',
        name: product.name,
        type: 'Audit',
        quantity: targetVal - prev,
        remaining: targetVal
      });
    }
  }

  addWarehouse(): void {
    const name = this.newWarehouseName.trim();
    const loc = this.newWarehouseLoc.trim();
    const seller = this.auth.currentSeller();
    
    if (!name || !loc || !seller) {
      this.warehouseError = 'Warehouse name and location are required.';
      return;
    }

    const warehouse: Warehouse = {
      id: `wh_${Date.now()}`,
      sellerId: seller.id,
      name: name,
      location: loc,
      createdAt: new Date().toISOString()
    };

    this.db.saveWarehouse(warehouse);
    this.newWarehouseName = '';
    this.newWarehouseLoc = '';
    this.warehouseError = '';
    alert('Warehouse successfully registered.');
  }

  private seedInventoryHistory(): void {
    this.inventoryHistory = [
      { date: new Date(Date.now() - 3600000 * 12).toISOString(), sku: 'MSH-1001', name: 'Printed Rayon Kurti Set', type: 'Stock In', quantity: 20, remaining: 50 },
      { date: new Date(Date.now() - 3600000 * 36).toISOString(), sku: 'MSH-1002', name: 'Soft Silk Festive Saree', type: 'Stock Out', quantity: 1, remaining: 49 },
      { date: new Date(Date.now() - 3600000 * 48).toISOString(), sku: 'MSH-1003', name: 'Oxidised Silver Necklace', type: 'Audit', quantity: 5, remaining: 30 }
    ];
  }
}
