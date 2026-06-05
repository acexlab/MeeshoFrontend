import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  categories,
  ethnicMenu,
  filterGroups,
  footerLinks,
  menMenu,
  navItems,
  popularMenu,
  products,
  westernMenu,
} from './core/data/meesho-ui.data';
import type { ProductTile } from './core/data/meesho-ui.data';

interface SellerSession {
  email: string;
  shopName: string;
  ownerName: string;
  loggedInAt: string;
}

interface RegisteredSeller {
  email: string;
  phone: string;
  password: string;
  ownerName: string;
  shopName: string;
  gstNumber: string;
  panNumber: string;
  bankAccount: string;
  address: string;
  documentsUploaded: boolean;
  registeredAt: string;
}

interface SellerTask {
  title: string;
  status: 'Pending' | 'Verified' | 'Action needed';
}

interface SellerProduct extends ProductTile {
  sku: string;
  stock: number;
  orders: number;
  approval: 'Approved' | 'In Review' | 'Rejected';
  category: string;
  variants: string[];
  images: string[];
  videos: string[];
  warehouse: string;
}

interface SellerOrder {
  id: string;
  productSku: string;
  productName: string;
  customer: string;
  quantity: number;
  amount: number;
  status: 'New' | 'Accepted' | 'Rejected' | 'Dispatched';
  labelPrinted: boolean;
}

interface SellerWarehouse {
  id: string;
  name: string;
  location: string;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly navItems = navItems;
  readonly categories = categories;
  readonly products = products;
  readonly filterGroups = filterGroups;
  readonly footerLinks = footerLinks;
  readonly popularMenu = popularMenu;
  readonly ethnicMenu = ethnicMenu;
  readonly westernMenu = westernMenu;
  readonly menMenu = menMenu;

  readonly sellerStorageKey = 'meeshoSellerSession';
  readonly registeredSellersStorageKey = 'meeshoRegisteredSellers';
  readonly sellerProductsStorageKey = 'meeshoSellerProducts';
  readonly sellerOrdersStorageKey = 'meeshoSellerOrders';
  readonly sellerWarehousesStorageKey = 'meeshoSellerWarehouses';
  sellerAuthMode: 'login' | 'register' = 'register';
  sellerEmail = '';
  sellerPassword = '';
  sellerPhone = '';
  sellerOwnerName = '';
  sellerShopName = '';
  sellerGstNumber = '';
  sellerPanNumber = '';
  sellerBankAccount = '';
  sellerAddress = '';
  sellerDocumentsUploaded = false;
  sellerLoginError = '';
  sellerSession: SellerSession | null = this.loadSellerSession();
  sellerProducts: SellerProduct[] = this.loadSellerProducts();
  newProductName = '';
  newProductPrice = '';
  newProductStock = 10;
  newProductImage = '';
  newProductCategory = 'General';
  newProductVariants = '';
  newProductVideos = '';
  bulkProductText = '';
  productFormError = '';
  sellerOrders: SellerOrder[] = this.loadSellerOrders();
  sellerWarehouses: SellerWarehouse[] = this.loadSellerWarehouses();
  warehouseName = '';
  warehouseLocation = '';
  warehouseFormError = '';

  readonly sellerModules = [
    {
      title: 'Seller Dashboard',
      items: [
        'Revenue Dashboard',
        'Product Dashboard',
        'Inventory Dashboard',
        'Order Dashboard',
        'Performance Dashboard',
      ],
    },
    {
      title: 'Product Management',
      items: [
        'Add Product',
        'Bulk Product Upload',
        'Product Approval Workflow',
        'Product Variants',
        'Product Images',
        'Product Videos',
      ],
    },
    {
      title: 'Inventory Management',
      items: ['Stock Tracking', 'Inventory Alerts', 'Warehouse Management'],
    },
    {
      title: 'Order Management',
      items: [
        'View Orders',
        'Accept Orders',
        'Reject Orders',
        'Dispatch Orders',
        'Print Shipping Labels',
      ],
    },
    {
      title: 'Financials',
      items: ['Earnings Report', 'Settlement Report', 'Commission Report', 'Tax Report'],
    },
  ];

  get sellerRevenue(): number {
    return this.sellerProducts.reduce(
      (total, product) => total + this.getPriceValue(product.price) * product.orders,
      0,
    );
  }

  get totalSellerOrders(): number {
    return this.sellerProducts.reduce((total, product) => total + product.orders, 0);
  }

  get lowStockCount(): number {
    return this.sellerProducts.filter((product) => product.stock <= 10).length;
  }

  get pendingOrderCount(): number {
    return this.sellerOrders.filter((order) => order.status === 'New').length;
  }

  get dispatchedOrderCount(): number {
    return this.sellerOrders.filter((order) => order.status === 'Dispatched').length;
  }

  get acceptedOrderAmount(): number {
    return this.sellerOrders
      .filter((order) => order.status === 'Accepted' || order.status === 'Dispatched')
      .reduce((total, order) => total + order.amount, 0);
  }

  get commissionAmount(): number {
    return Math.round(this.acceptedOrderAmount * 0.08);
  }

  get taxAmount(): number {
    return Math.round(this.acceptedOrderAmount * 0.05);
  }

  get settlementAmount(): number {
    return this.acceptedOrderAmount - this.commissionAmount - this.taxAmount;
  }

  get currentSeller(): RegisteredSeller | null {
    if (!this.sellerSession) {
      return null;
    }

    return (
      this.getRegisteredSellers().find((seller) => seller.email === this.sellerSession?.email) ??
      null
    );
  }

  get sellerOnboarding(): SellerTask[] {
    const seller = this.currentSeller;

    return [
      { title: 'Seller Registration', status: seller ? 'Verified' : 'Pending' },
      { title: 'KYC Verification', status: seller?.address ? 'Verified' : 'Pending' },
      { title: 'GST Verification', status: seller?.gstNumber ? 'Verified' : 'Pending' },
      { title: 'PAN Verification', status: seller?.panNumber ? 'Verified' : 'Pending' },
      {
        title: 'Bank Verification',
        status: seller?.bankAccount ? 'Verified' : 'Action needed',
      },
      {
        title: 'Document Upload',
        status: seller?.documentsUploaded ? 'Verified' : 'Pending',
      },
    ];
  }

  setSellerAuthMode(mode: 'login' | 'register'): void {
    this.sellerAuthMode = mode;
    this.sellerLoginError = '';
  }

  sellerRegister(): void {
    const seller: RegisteredSeller = {
      email: this.sellerEmail.trim().toLowerCase(),
      phone: this.sellerPhone.trim(),
      password: this.sellerPassword.trim(),
      ownerName: this.sellerOwnerName.trim(),
      shopName: this.sellerShopName.trim(),
      gstNumber: this.sellerGstNumber.trim().toUpperCase(),
      panNumber: this.sellerPanNumber.trim().toUpperCase(),
      bankAccount: this.sellerBankAccount.trim(),
      address: this.sellerAddress.trim(),
      documentsUploaded: this.sellerDocumentsUploaded,
      registeredAt: new Date().toISOString(),
    };

    if (!seller.email || !seller.phone || !seller.password || !seller.ownerName || !seller.shopName) {
      this.sellerLoginError = 'Enter owner name, shop name, email, phone, and password.';
      return;
    }

    const registeredSellers = this.getRegisteredSellers();
    if (registeredSellers.some((savedSeller) => savedSeller.email === seller.email)) {
      this.sellerLoginError = 'This seller email is already registered. Please login.';
      this.sellerAuthMode = 'login';
      return;
    }

    localStorage.setItem(
      this.registeredSellersStorageKey,
      JSON.stringify([...registeredSellers, seller]),
    );

    this.startSellerSession(seller);
    this.sellerLoginError = '';
    this.sellerProducts = this.loadSellerProducts();
    this.sellerOrders = this.loadSellerOrders();
    this.sellerWarehouses = this.loadSellerWarehouses();
  }

  sellerLogin(): void {
    const email = this.sellerEmail.trim().toLowerCase();
    const password = this.sellerPassword.trim();

    if (!email || !password) {
      this.sellerLoginError = 'Enter registered seller email and password.';
      return;
    }

    const seller = this.getRegisteredSellers().find(
      (registeredSeller) => registeredSeller.email === email && registeredSeller.password === password,
    );

    if (!seller) {
      this.sellerLoginError = 'Seller not found. Register first or check your password.';
      return;
    }

    this.startSellerSession(seller);
    this.sellerLoginError = '';
    this.sellerProducts = this.loadSellerProducts();
    this.sellerOrders = this.loadSellerOrders();
    this.sellerWarehouses = this.loadSellerWarehouses();
  }

  sellerLogout(): void {
    this.sellerSession = null;
    localStorage.removeItem(this.sellerStorageKey);
    this.sellerPassword = '';
    this.sellerAuthMode = 'login';
  }

  addSellerProduct(): void {
    const name = this.newProductName.trim();
    const price = Number(this.newProductPrice.replace(/\D/g, ''));
    const stock = Number(this.newProductStock);

    if (!name || !price || stock < 0) {
      this.productFormError = 'Enter product name, price, and valid stock.';
      return;
    }

    const nextProduct: SellerProduct = {
      name,
      price: `Rs ${price}`,
      rating: 'New',
      reviews: '0 Reviews',
      image:
        this.newProductImage.trim() ||
        'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=500&q=80',
      note: 'Seller Added',
      sku: `MSH-${Date.now().toString().slice(-6)}`,
      stock,
      orders: 0,
      approval: 'In Review',
      category: this.newProductCategory.trim() || 'General',
      variants: this.toList(this.newProductVariants),
      images: this.toList(this.newProductImage),
      videos: this.toList(this.newProductVideos),
      warehouse: this.sellerWarehouses[0]?.name ?? 'Default Warehouse',
    };

    this.sellerProducts = [nextProduct, ...this.sellerProducts];
    this.saveSellerProducts();
    this.productFormError = '';
    this.newProductName = '';
    this.newProductPrice = '';
    this.newProductStock = 10;
    this.newProductImage = '';
    this.newProductCategory = 'General';
    this.newProductVariants = '';
    this.newProductVideos = '';
  }

  addBulkProducts(): void {
    const rows = this.bulkProductText
      .split('\n')
      .map((row) => row.trim())
      .filter(Boolean);

    if (!rows.length) {
      this.productFormError = 'Paste one product per line: name, price, stock.';
      return;
    }

    const bulkProducts = rows.map((row, index) => {
      const [name = '', priceValue = '', stockValue = '0'] = row.split(',').map((item) => item.trim());
      const price = Number(priceValue.replace(/\D/g, ''));
      const stock = Number(stockValue);

      return {
        name: name || `Bulk Product ${index + 1}`,
        price: `Rs ${price || 1}`,
        rating: 'New',
        reviews: '0 Reviews',
        image: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=500&q=80',
        note: 'Bulk Upload',
        sku: `BLK-${Date.now().toString().slice(-5)}-${index + 1}`,
        stock: Number.isFinite(stock) ? Math.max(0, stock) : 0,
        orders: 0,
        approval: 'In Review' as const,
        category: 'Bulk',
        variants: [],
        images: [],
        videos: [],
        warehouse: this.sellerWarehouses[0]?.name ?? 'Default Warehouse',
      };
    });

    this.sellerProducts = [...bulkProducts, ...this.sellerProducts];
    this.saveSellerProducts();
    this.bulkProductText = '';
    this.productFormError = '';
  }

  changeProductStock(productSku: string, delta: number): void {
    this.sellerProducts = this.sellerProducts.map((product) =>
      product.sku === productSku
        ? { ...product, stock: Math.max(0, product.stock + delta) }
        : product,
    );
    this.saveSellerProducts();
  }

  setProductApproval(productSku: string, approval: SellerProduct['approval']): void {
    this.sellerProducts = this.sellerProducts.map((product) =>
      product.sku === productSku ? { ...product, approval } : product,
    );
    this.saveSellerProducts();
  }

  addWarehouse(): void {
    const name = this.warehouseName.trim();
    const location = this.warehouseLocation.trim();

    if (!name || !location) {
      this.warehouseFormError = 'Enter warehouse name and location.';
      return;
    }

    this.sellerWarehouses = [
      ...this.sellerWarehouses,
      { id: `WH-${Date.now().toString().slice(-6)}`, name, location },
    ];
    this.saveSellerWarehouses();
    this.warehouseName = '';
    this.warehouseLocation = '';
    this.warehouseFormError = '';
  }

  updateOrderStatus(orderId: string, status: SellerOrder['status']): void {
    this.sellerOrders = this.sellerOrders.map((order) =>
      order.id === orderId ? { ...order, status } : order,
    );
    this.saveSellerOrders();
  }

  printShippingLabel(orderId: string): void {
    this.sellerOrders = this.sellerOrders.map((order) =>
      order.id === orderId ? { ...order, labelPrinted: true } : order,
    );
    this.saveSellerOrders();
  }

  private loadSellerSession(): SellerSession | null {
    try {
      const savedSession = localStorage.getItem(this.sellerStorageKey);
      return savedSession ? (JSON.parse(savedSession) as SellerSession) : null;
    } catch {
      localStorage.removeItem(this.sellerStorageKey);
      return null;
    }
  }

  private getRegisteredSellers(): RegisteredSeller[] {
    try {
      const savedSellers = localStorage.getItem(this.registeredSellersStorageKey);
      return savedSellers ? (JSON.parse(savedSellers) as RegisteredSeller[]) : [];
    } catch {
      localStorage.removeItem(this.registeredSellersStorageKey);
      return [];
    }
  }

  private startSellerSession(seller: RegisteredSeller): void {
    this.sellerSession = {
      email: seller.email,
      shopName: seller.shopName,
      ownerName: seller.ownerName,
      loggedInAt: new Date().toISOString(),
    };
    localStorage.setItem(this.sellerStorageKey, JSON.stringify(this.sellerSession));
  }

  private loadSellerProducts(): SellerProduct[] {
    const sellerEmail = this.sellerSession?.email || 'default';

    try {
      const savedProducts = localStorage.getItem(`${this.sellerProductsStorageKey}:${sellerEmail}`);
      return savedProducts ? (JSON.parse(savedProducts) as SellerProduct[]) : this.getSeedSellerProducts();
    } catch {
      localStorage.removeItem(`${this.sellerProductsStorageKey}:${sellerEmail}`);
      return this.getSeedSellerProducts();
    }
  }

  private saveSellerProducts(): void {
    const sellerEmail = this.sellerSession?.email || 'default';
    localStorage.setItem(
      `${this.sellerProductsStorageKey}:${sellerEmail}`,
      JSON.stringify(this.sellerProducts),
    );
  }

  private loadSellerOrders(): SellerOrder[] {
    const sellerEmail = this.sellerSession?.email || 'default';

    try {
      const savedOrders = localStorage.getItem(`${this.sellerOrdersStorageKey}:${sellerEmail}`);
      return savedOrders ? (JSON.parse(savedOrders) as SellerOrder[]) : this.getSeedSellerOrders();
    } catch {
      localStorage.removeItem(`${this.sellerOrdersStorageKey}:${sellerEmail}`);
      return this.getSeedSellerOrders();
    }
  }

  private saveSellerOrders(): void {
    const sellerEmail = this.sellerSession?.email || 'default';
    localStorage.setItem(`${this.sellerOrdersStorageKey}:${sellerEmail}`, JSON.stringify(this.sellerOrders));
  }

  private loadSellerWarehouses(): SellerWarehouse[] {
    const sellerEmail = this.sellerSession?.email || 'default';

    try {
      const savedWarehouses = localStorage.getItem(`${this.sellerWarehousesStorageKey}:${sellerEmail}`);
      return savedWarehouses
        ? (JSON.parse(savedWarehouses) as SellerWarehouse[])
        : this.getSeedSellerWarehouses();
    } catch {
      localStorage.removeItem(`${this.sellerWarehousesStorageKey}:${sellerEmail}`);
      return this.getSeedSellerWarehouses();
    }
  }

  private saveSellerWarehouses(): void {
    const sellerEmail = this.sellerSession?.email || 'default';
    localStorage.setItem(
      `${this.sellerWarehousesStorageKey}:${sellerEmail}`,
      JSON.stringify(this.sellerWarehouses),
    );
  }

  private getSeedSellerProducts(): SellerProduct[] {
    return products.slice(0, 8).map((product, index) => ({
      ...product,
      sku: `MSH-${1000 + index}`,
      stock: [42, 18, 0, 64, 27, 9, 73, 15][index] ?? 20,
      orders: [126, 84, 19, 56, 102, 41, 78, 33][index] ?? 10,
      approval: (['Approved', 'In Review', 'Approved', 'Rejected'] as SellerProduct['approval'][])[
        index % 4
      ],
      category: 'Catalog',
      variants: index % 2 === 0 ? ['S', 'M', 'L'] : ['Free Size'],
      images: [product.image],
      videos: [],
      warehouse: index % 2 === 0 ? 'Bangalore FC' : 'Kochi Hub',
    }));
  }

  private getSeedSellerOrders(): SellerOrder[] {
    return this.getSeedSellerProducts().slice(0, 4).map((product, index) => ({
      id: `ORD-${2001 + index}`,
      productSku: product.sku,
      productName: product.name,
      customer: ['Ananya', 'Rahul', 'Neha', 'Vivek'][index] ?? 'Customer',
      quantity: [1, 2, 1, 3][index] ?? 1,
      amount: this.getPriceValue(product.price) * ([1, 2, 1, 3][index] ?? 1),
      status: (['New', 'Accepted', 'Dispatched', 'New'] as SellerOrder['status'][])[index] ?? 'New',
      labelPrinted: index === 2,
    }));
  }

  private getSeedSellerWarehouses(): SellerWarehouse[] {
    return [
      { id: 'WH-1001', name: 'Bangalore FC', location: 'Bangalore, Karnataka' },
      { id: 'WH-1002', name: 'Kochi Hub', location: 'Kochi, Kerala' },
    ];
  }

  private getPriceValue(price: string): number {
    return Number(price.replace(/\D/g, '')) || 0;
  }

  private toList(value: string): string[] {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
}
