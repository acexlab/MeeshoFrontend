import { Injectable } from '@angular/core';
import { Product, User, Seller, Order, Coupon, Category, Notification, Warehouse, UserAddress, ProductReview } from '../models/product.model';
import { PRODUCTS, CATEGORIES } from '../data/products.data';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private readonly USERS_KEY = 'meesho_users';
  private readonly SELLERS_KEY = 'meesho_sellers';
  private readonly PRODUCTS_KEY = 'meesho_products';
  private readonly ORDERS_KEY = 'meesho_orders';
  private readonly COUPONS_KEY = 'meesho_coupons';
  private readonly CATEGORIES_KEY = 'meesho_categories';
  private readonly NOTIFICATIONS_KEY = 'meesho_notifications';
  private readonly WAREHOUSES_KEY = 'meesho_warehouses';
  private readonly WISHLIST_KEY = 'meesho_wishlist';
  private readonly ADDRESSES_KEY = 'meesho_addresses';
  private readonly REVIEWS_KEY = 'meesho_reviews';

  constructor(private readonly http: HttpClient) {
    this.initializeDatabase();
    setTimeout(() => this.syncWithBackend(), 100);
  }

  private initializeDatabase(): void {
    // 1. Seed Categories
    if (!localStorage.getItem(this.CATEGORIES_KEY)) {
      const initialCategories: Category[] = CATEGORIES.filter(c => c !== 'All').map((catName, index) => ({
        id: `cat_${index + 1}`,
        name: catName,
        description: `${catName} collections and products`,
        status: 'Active',
        displayOrder: index + 1
      }));
      localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(initialCategories));
    }

    // 2. Seed Default Users & Admin
    if (!localStorage.getItem(this.USERS_KEY)) {
      const defaultUsers: User[] = [
        {
          id: 'admin_1',
          email: 'admin@meesho.com',
          phone: '9999999999',
          role: 'Admin',
          name: 'Platform Administrator',
          status: 'Active',
          isEmailVerified: true,
          registeredAt: new Date().toISOString()
        },
        {
          id: 'seller_1',
          email: 'seller@meesho.com',
          phone: '9876543210',
          role: 'Seller',
          name: 'Naira Styles Owner',
          status: 'Active',
          isEmailVerified: true,
          registeredAt: new Date().toISOString()
        },
        {
          id: 'customer_1',
          email: 'customer@meesho.com',
          phone: '9123456789',
          role: 'Customer',
          name: 'Ananya Sharma',
          status: 'Active',
          isEmailVerified: true,
          registeredAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(this.USERS_KEY, JSON.stringify(defaultUsers));
    }

    // 3. Seed Default Sellers
    if (!localStorage.getItem(this.SELLERS_KEY)) {
      const defaultSellers: Seller[] = [
        {
          id: 'sel_naira',
          email: 'seller@meesho.com',
          phone: '9876543210',
          ownerName: 'Naira Styles Owner',
          shopName: 'Naira Styles',
          gstNumber: '29AAAAA1111A1Z1',
          panNumber: 'ABCDE1234F',
          bankAccount: '123456789012',
          address: '123 Fashion Lane, Bengaluru, Karnataka - 560001',
          status: 'Approved',
          documentsUploaded: true,
          registeredAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(this.SELLERS_KEY, JSON.stringify(defaultSellers));
    }

    // 4. Seed Products
    if (!localStorage.getItem(this.PRODUCTS_KEY)) {
      const initialProducts: Product[] = PRODUCTS.map(p => ({
        ...p,
        sku: typeof p.id === 'number' ? `MSH-${1000 + p.id}` : `MSH-${p.id.toString().substring(0, 8)}`,
        stock: 50,
        approvalStatus: 'Approved',
        variants: ['S', 'M', 'L'],
        images: [p.image],
        videos: [],
        warehouse: 'Bengaluru Fulfillment Center',
        description: `${p.name} is a high-quality product supplied by ${p.supplier}. Ideal for daily wear and festive occasions.`,
        brand: p.supplier,
        tags: [p.category.toLowerCase(), 'trending']
      }));
      localStorage.setItem(this.PRODUCTS_KEY, JSON.stringify(initialProducts));
    }

    // 5. Seed Warehouses
    if (!localStorage.getItem(this.WAREHOUSES_KEY)) {
      const initialWarehouses: Warehouse[] = [
        {
          id: 'wh_1',
          sellerId: 'sel_naira',
          name: 'Bengaluru Fulfillment Center',
          location: 'Bengaluru, Karnataka',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(this.WAREHOUSES_KEY, JSON.stringify(initialWarehouses));
    }

    // 6. Seed Coupons
    if (!localStorage.getItem(this.COUPONS_KEY)) {
      const initialCoupons: Coupon[] = [
        { code: 'MEESHO35', type: 'Percentage', value: 35, minOrderAmount: 200, active: true, expiryDate: '2027-12-31' },
        { code: 'FLAT100', type: 'Flat', value: 100, minOrderAmount: 499, active: true, expiryDate: '2027-12-31' },
        { code: 'FREESHIP', type: 'Free Shipping', value: 0, minOrderAmount: 150, active: true, expiryDate: '2027-12-31' }
      ];
      localStorage.setItem(this.COUPONS_KEY, JSON.stringify(initialCoupons));
    }

    // 7. Seed Orders
    if (!localStorage.getItem(this.ORDERS_KEY)) {
      const initialOrders: Order[] = [
        {
          id: 'ORD-1001',
          userId: 'customer_1',
          customerName: 'Ananya Sharma',
          items: [
            {
              productId: 1,
              productName: 'Printed Rayon Kurti Set',
              price: 499,
              quantity: 1,
              image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
              sku: 'MSH-1001'
            }
          ],
          totalAmount: 499,
          discount: 174,
          finalAmount: 325,
          status: 'Pending',
          sellerId: 'sel_naira',
          shippingAddress: 'Flat 402, Royal Gardens, Sector 5, Bangalore - 560037',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(this.ORDERS_KEY, JSON.stringify(initialOrders));
    }

    // 8. Seed Notifications
    if (!localStorage.getItem(this.NOTIFICATIONS_KEY)) {
      const initialNotifications: Notification[] = [
        {
          id: 'not_1',
          recipientId: 'sel_naira',
          type: 'System',
          title: 'Welcome to Meesho Seller Portal!',
          message: 'Your store Naira Styles is approved. Start adding products now.',
          read: false,
          createdAt: new Date().toISOString()
        },
        {
          id: 'not_2',
          recipientId: 'admin',
          type: 'Approval',
          title: 'New Seller KYC Pending',
          message: 'Seller Vastra Hub has submitted KYC details and is pending review.',
          read: false,
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(this.NOTIFICATIONS_KEY, JSON.stringify(initialNotifications));
    }

    // 9. Seed Addresses
    if (!localStorage.getItem(this.ADDRESSES_KEY)) {
      const initialAddresses: UserAddress[] = [
        {
          id: 'addr_1',
          userId: 'customer_1',
          name: 'Ananya Sharma',
          phone: '9123456789',
          street: 'Flat 402, Royal Gardens, Sector 5',
          city: 'Bangalore',
          state: 'Karnataka',
          pincode: '560037',
          isDefault: true
        }
      ];
      localStorage.setItem(this.ADDRESSES_KEY, JSON.stringify(initialAddresses));
    }

    // 10. Seed Reviews
    if (!localStorage.getItem(this.REVIEWS_KEY)) {
      const initialReviews: ProductReview[] = [
        {
          id: 'rev_1',
          productId: 1,
          userName: 'Ananya Sharma',
          rating: 5,
          comment: 'Very soft material and the print is beautiful! Highly recommend.',
          createdAt: new Date().toISOString()
        },
        {
          id: 'rev_2',
          productId: 1,
          userName: 'Rahul Verma',
          rating: 4,
          comment: 'Good fit. Delivery was fast.',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(this.REVIEWS_KEY, JSON.stringify(initialReviews));
    }
  }

  // --- GENERIC GETTERS / SETTERS ---
  private getItem<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private setItem<T>(key: string, items: T[]): void {
    localStorage.setItem(key, JSON.stringify(items));
  }

  private getHeaders() {
    const token = localStorage.getItem('meesho_auth_token');
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  }

  mapProductDtoToProduct(dto: any): Product {
    const price = dto.variants?.[0]?.price ?? 0;
    const mrp = dto.variants?.[0]?.mrp ?? price * 1.5;
    const stock = dto.variants?.reduce((acc: number, v: any) => acc + v.stock, 0) ?? 0;
    const sku = dto.variants?.[0]?.sku ?? `MSH-${dto.id}`;
    
    return {
      id: dto.id,
      name: dto.name,
      category: dto.categoryName,
      price: price,
      originalPrice: mrp,
      rating: Number(dto.averageRating) || 4.5,
      reviews: dto.totalReviews || 0,
      orders: 0,
      image: dto.images?.[0] || 'https://via.placeholder.com/300',
      badge: price < mrp ? 'Deal of the day' : 'Free delivery',
      color: '#a3195b',
      supplier: dto.sellerStoreName || 'Naira Styles',
      sku: sku,
      stock: stock,
      approvalStatus: 'Approved',
      variants: dto.variants?.map((v: any) => v.sku) || [],
      variantId: dto.variants?.[0]?.id,
      images: dto.images || [],
      videos: [],
      warehouse: 'Bengaluru Fulfillment Center',
      description: dto.description,
      brand: dto.brand,
      tags: [dto.categoryName.toLowerCase()]
    };
  }

  async syncWithBackend(): Promise<void> {
    try {
      const headers = this.getHeaders();

      // 1. Categories
      const categoriesRes = await lastValueFrom(this.http.get<any>('/api/categories'));
      if (categoriesRes && categoriesRes.data) {
        const flatCategories: Category[] = [];
        const processCat = (catDto: any, displayOrder: number) => {
          flatCategories.push({
            id: catDto.id,
            name: catDto.name,
            description: catDto.name + ' collections',
            status: 'Active',
            displayOrder: displayOrder,
            parentCategoryId: catDto.parentCategoryId || undefined
          });
          catDto.subCategories?.forEach((sub: any, idx: number) => {
            processCat(sub, (displayOrder * 10) + idx + 1);
          });
        };
        categoriesRes.data.forEach((cat: any, idx: number) => {
          processCat(cat, idx + 1);
        });
        localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(flatCategories));
      }

      // 2. Products
      const productsRes = await lastValueFrom(this.http.get<any>('/api/products?pageSize=100'));
      if (productsRes && productsRes.data && productsRes.data.products) {
        const mappedProducts: Product[] = productsRes.data.products.map((p: any) => this.mapProductDtoToProduct(p));
        localStorage.setItem(this.PRODUCTS_KEY, JSON.stringify(mappedProducts));
      }

      // User-specific data
      const token = localStorage.getItem('meesho_auth_token');
      if (token) {
        // 3. Addresses
        try {
          const addrRes = await lastValueFrom(this.http.get<any>('/api/addresses', headers));
          if (addrRes && addrRes.data) {
            const mappedAddresses: UserAddress[] = addrRes.data.map((a: any) => ({
              id: a.id,
              userId: localStorage.getItem('meesho_auth_userId') || '',
              name: a.name,
              phone: a.phone,
              street: a.streetAddress,
              city: a.city,
              state: a.state,
              pincode: a.pincode,
              isDefault: a.isDefault
            }));
            localStorage.setItem(this.ADDRESSES_KEY, JSON.stringify(mappedAddresses));
          }
        } catch (e) {}

        // 4. Wishlist
        try {
          const wishRes = await lastValueFrom(this.http.get<any>('/api/wishlist', headers));
          if (wishRes && wishRes.data) {
            const ids = wishRes.data.map((p: any) => p.id);
            const userId = localStorage.getItem('meesho_auth_userId') || '';
            localStorage.setItem(`${this.WISHLIST_KEY}_${userId}`, JSON.stringify(ids));
          }
        } catch (e) {}

        // 5. Orders
        try {
          const ordersRes = await lastValueFrom(this.http.get<any>('/api/orders', headers));
          if (ordersRes && ordersRes.data) {
            const mappedOrders: Order[] = [];
            for (const oSum of ordersRes.data) {
              try {
                const oDetRes = await lastValueFrom(this.http.get<any>(`/api/orders/${oSum.id}`, headers));
                const o = oDetRes.data;
                mappedOrders.push({
                  id: o.id,
                  userId: localStorage.getItem('meesho_auth_userId') || '',
                  customerName: o.address?.name || 'Customer',
                  items: o.items.map((i: any) => ({
                    productId: i.productVariantId,
                    productName: i.productName,
                    price: i.unitPrice,
                    quantity: i.quantity,
                    image: i.imageUrl,
                    sku: i.variantSku
                  })),
                  totalAmount: o.totalAmount,
                  discount: o.discountAmount,
                  finalAmount: o.grandTotal,
                  status: o.orderStatus,
                  sellerId: 'sel_naira',
                  shippingAddress: `${o.address.streetAddress}, ${o.address.city}, ${o.address.state} - ${o.address.pincode}`,
                  createdAt: o.orderDate
                });
              } catch (err) {}
            }
            if (mappedOrders.length > 0) {
              localStorage.setItem(this.ORDERS_KEY, JSON.stringify(mappedOrders));
            }
          }
        } catch (e) {}

        // 6. Coupons (for Admin/Buyer)
        try {
          const role = localStorage.getItem('meesho_auth_role');
          const couponUrl = role === 'Admin' || role === 'SuperAdmin' ? '/api/admin/coupons' : '/api/cart';
          const couponsRes = await lastValueFrom(this.http.get<any>(couponUrl, headers));
          // Note: if buyer, they can see default seeded coupons
        } catch (e) {}
      }
    } catch (error) {
      console.error('Error syncing with backend', error);
    }
  }

  // --- USERS ---
  getUsers(): User[] {
    return this.getItem<User>(this.USERS_KEY);
  }

  saveUser(user: User): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id.toString() === user.id.toString());
    if (index > -1) {
      users[index] = user;
    } else {
      users.push(user);
    }
    this.setItem(this.USERS_KEY, users);
  }

  // --- SELLERS ---
  getSellers(): Seller[] {
    return this.getItem<Seller>(this.SELLERS_KEY);
  }

  saveSeller(seller: Seller): void {
    const sellers = this.getSellers();
    const index = sellers.findIndex(s => s.id.toString() === seller.id.toString() || s.email === seller.email);
    if (index > -1) {
      sellers[index] = { ...sellers[index], ...seller };
    } else {
      sellers.push(seller);
    }
    this.setItem(this.SELLERS_KEY, sellers);
  }

  // --- PRODUCTS ---
  getProducts(): Product[] {
    return this.getItem<Product>(this.PRODUCTS_KEY);
  }

  saveProduct(product: Product): void {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id.toString() === product.id.toString());
    if (index > -1) {
      products[index] = product;
    } else {
      products.push(product);
    }
    this.setItem(this.PRODUCTS_KEY, products);

    this.syncProductToBackend(product);
  }

  private async syncProductToBackend(product: Product): Promise<void> {
    try {
      const headers = this.getHeaders();
      const token = localStorage.getItem('meesho_auth_token');
      if (!token) return;

      const body = {
        name: product.name,
        description: product.description || '',
        brand: product.brand || '',
        categoryName: product.category,
        sku: product.sku || `MSH-${Date.now()}`,
        price: product.price,
        mrp: product.originalPrice || product.price * 1.5,
        stock: product.stock || 10,
        images: product.images || [product.image],
        isApproved: product.approvalStatus === 'Approved'
      };

      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(product.id.toString());

      if (isGuid) {
        await lastValueFrom(
          this.http.put<any>(`/api/seller/products/${product.id}`, body, headers)
        );
      } else {
        const res = await lastValueFrom(
          this.http.post<any>('/api/seller/products', body, headers)
        );
        if (res && res.data) {
          const products = this.getProducts();
          const matchIdx = products.findIndex(p => p.id.toString() === product.id.toString());
          if (matchIdx > -1) {
            products[matchIdx] = this.mapProductDtoToProduct(res.data);
            this.setItem(this.PRODUCTS_KEY, products);
          }
        }
      }
    } catch (e) {
      console.error('Failed to sync product to backend', e);
    }
  }

  deleteProduct(productId: number | string): void {
    const products = this.getProducts();
    const filtered = products.filter(p => p.id.toString() !== productId.toString());
    this.setItem(this.PRODUCTS_KEY, filtered);

    this.syncDeleteProductToBackend(productId);
  }

  private async syncDeleteProductToBackend(productId: number | string): Promise<void> {
    try {
      const headers = this.getHeaders();
      const token = localStorage.getItem('meesho_auth_token');
      if (!token) return;

      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId.toString());
      if (isGuid) {
        await lastValueFrom(
          this.http.delete<any>(`/api/seller/products/${productId}`, headers)
        );
      }
    } catch (e) {
      console.error('Failed to delete product in backend', e);
    }
  }

  // --- ORDERS ---
  getOrders(): Order[] {
    return this.getItem<Order>(this.ORDERS_KEY);
  }

  saveOrder(order: Order): void {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id.toString() === order.id.toString());
    if (index > -1) {
      orders[index] = order;
    } else {
      orders.push(order);
    }
    this.setItem(this.ORDERS_KEY, orders);
  }

  // --- COUPONS ---
  getCoupons(): Coupon[] {
    return this.getItem<Coupon>(this.COUPONS_KEY);
  }

  saveCoupon(coupon: Coupon): void {
    const coupons = this.getCoupons();
    const index = coupons.findIndex(c => c.code === coupon.code);
    if (index > -1) {
      coupons[index] = coupon;
    } else {
      coupons.push(coupon);
    }
    this.setItem(this.COUPONS_KEY, coupons);

    this.syncCouponToBackend(coupon);
  }

  private async syncCouponToBackend(coupon: Coupon): Promise<void> {
    try {
      const headers = this.getHeaders();
      const isPercent = coupon.type === 'Percentage';
      await lastValueFrom(
        this.http.post<any>('/api/admin/coupons', {
          code: coupon.code,
          discountAmount: isPercent ? 0 : coupon.value,
          discountPercent: isPercent ? coupon.value : 0,
          expiryDays: 30,
          minOrderValue: coupon.minOrderAmount
        }, headers)
      );
    } catch (e) {
      console.error('Failed to sync coupon to backend', e);
    }
  }

  deleteCoupon(code: string): void {
    const coupons = this.getCoupons();
    const filtered = coupons.filter(c => c.code !== code);
    this.setItem(this.COUPONS_KEY, filtered);

    this.syncDeleteCouponToBackend(code);
  }

  private async syncDeleteCouponToBackend(code: string): Promise<void> {
    try {
      const headers = this.getHeaders();
      await lastValueFrom(
        this.http.delete<any>(`/api/admin/coupons/${code}`, headers)
      );
    } catch (e) {
      console.error('Failed to delete coupon in backend', e);
    }
  }

  // --- CATEGORIES ---
  getCategories(): Category[] {
    return this.getItem<Category>(this.CATEGORIES_KEY);
  }

  saveCategory(category: Category): void {
    const categories = this.getCategories();
    const index = categories.findIndex(c => c.id === category.id);
    if (index > -1) {
      categories[index] = category;
    } else {
      categories.push(category);
    }
    this.setItem(this.CATEGORIES_KEY, categories);

    this.syncCategoryToBackend(category);
  }

  private async syncCategoryToBackend(category: Category): Promise<void> {
    try {
      const headers = this.getHeaders();
      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category.id);
      if (!isGuid) {
        const res = await lastValueFrom(
          this.http.post<any>('/api/admin/categories', {
            name: category.name,
            imageUrl: category.icon || '',
            parentCategoryId: category.parentCategoryId || null
          }, headers)
        );
        if (res && res.data) {
          const cats = this.getCategories();
          const matchIdx = cats.findIndex(c => c.id === category.id);
          if (matchIdx > -1) {
            cats[matchIdx].id = res.data.id;
            this.setItem(this.CATEGORIES_KEY, cats);
          }
        }
      }
    } catch (e) {
      console.error('Failed to sync category to backend', e);
    }
  }

  deleteCategory(categoryId: string): void {
    const categories = this.getCategories();
    const filtered = categories.filter(c => c.id !== categoryId);
    this.setItem(this.CATEGORIES_KEY, filtered);

    this.syncDeleteCategoryToBackend(categoryId);
  }

  private async syncDeleteCategoryToBackend(id: string): Promise<void> {
    try {
      const headers = this.getHeaders();
      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      if (isGuid) {
        await lastValueFrom(
          this.http.delete<any>(`/api/admin/categories/${id}`, headers)
        );
      }
    } catch (e) {
      console.error('Failed to delete category in backend', e);
    }
  }

  // --- NOTIFICATIONS ---
  getNotifications(): Notification[] {
    return this.getItem<Notification>(this.NOTIFICATIONS_KEY);
  }

  saveNotification(notification: Notification): void {
    const notifications = this.getNotifications();
    const index = notifications.findIndex(n => n.id === notification.id);
    if (index > -1) {
      notifications[index] = notification;
    } else {
      notifications.push(notification);
    }
    this.setItem(this.NOTIFICATIONS_KEY, notifications);
  }

  deleteNotification(id: string): void {
    const notifications = this.getNotifications();
    const filtered = notifications.filter(n => n.id !== id);
    this.setItem(this.NOTIFICATIONS_KEY, filtered);
  }

  // --- WAREHOUSES ---
  getWarehouses(): Warehouse[] {
    return this.getItem<Warehouse>(this.WAREHOUSES_KEY);
  }

  saveWarehouse(warehouse: Warehouse): void {
    const warehouses = this.getWarehouses();
    const index = warehouses.findIndex(w => w.id === warehouse.id);
    if (index > -1) {
      warehouses[index] = warehouse;
    } else {
      warehouses.push(warehouse);
    }
    this.setItem(this.WAREHOUSES_KEY, warehouses);
  }

  // --- WISHLIST ---
  getWishlist(userId: string): (number | string)[] {
    const data = localStorage.getItem(`${this.WISHLIST_KEY}_${userId}`);
    return data ? JSON.parse(data) : [];
  }

  saveWishlist(userId: string, productIds: (number | string)[]): void {
    localStorage.setItem(`${this.WISHLIST_KEY}_${userId}`, JSON.stringify(productIds));
  }

  // --- ADDRESSES ---
  getAddresses(userId: string): UserAddress[] {
    return this.getItem<UserAddress>(this.ADDRESSES_KEY).filter(a => a.userId === userId);
  }

  saveAddress(address: UserAddress): void {
    const addresses = this.getItem<UserAddress>(this.ADDRESSES_KEY);
    const index = addresses.findIndex(a => a.id.toString() === address.id.toString());
    if (index > -1) {
      addresses[index] = address;
    } else {
      addresses.push(address);
    }
    this.setItem(this.ADDRESSES_KEY, addresses);

    this.syncAddressToBackend(address);
  }

  private async syncAddressToBackend(address: UserAddress): Promise<void> {
    try {
      const headers = this.getHeaders();
      const token = localStorage.getItem('meesho_auth_token');
      if (!token) return;

      const body = {
        name: address.name,
        phone: address.phone,
        streetAddress: address.street,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        addressType: 'Home',
        isDefault: address.isDefault
      };

      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(address.id.toString());

      if (isGuid) {
        await lastValueFrom(
          this.http.put<any>(`/api/addresses/${address.id}`, body, headers)
        );
      } else {
        const res = await lastValueFrom(
          this.http.post<any>('/api/addresses', body, headers)
        );
        if (res && res.data) {
          const addrs = this.getItem<UserAddress>(this.ADDRESSES_KEY);
          const matchIdx = addrs.findIndex(a => a.id.toString() === address.id.toString());
          if (matchIdx > -1) {
            addrs[matchIdx] = {
              id: res.data.id,
              userId: address.userId,
              name: res.data.name,
              phone: res.data.phone,
              street: res.data.streetAddress,
              city: res.data.city,
              state: res.data.state,
              pincode: res.data.pincode,
              isDefault: res.data.isDefault
            };
            this.setItem(this.ADDRESSES_KEY, addrs);
          }
        }
      }
    } catch (e) {
      console.error('Failed to sync address to backend', e);
    }
  }

  deleteAddress(id: string): void {
    const addresses = this.getItem<UserAddress>(this.ADDRESSES_KEY);
    const filtered = addresses.filter(a => a.id.toString() !== id.toString());
    this.setItem(this.ADDRESSES_KEY, filtered);

    this.syncDeleteAddressToBackend(id);
  }

  private async syncDeleteAddressToBackend(id: string): Promise<void> {
    try {
      const headers = this.getHeaders();
      const token = localStorage.getItem('meesho_auth_token');
      if (!token) return;

      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id.toString());
      if (isGuid) {
        await lastValueFrom(
          this.http.delete<any>(`/api/addresses/${id}`, headers)
        );
      }
    } catch (e) {
      console.error('Failed to delete address in backend', e);
    }
  }

  // --- REVIEWS ---
  getReviews(productId: number | string): ProductReview[] {
    return this.getItem<ProductReview>(this.REVIEWS_KEY).filter(r => r.productId.toString() === productId.toString());
  }

  saveReview(review: ProductReview): void {
    const reviews = this.getItem<ProductReview>(this.REVIEWS_KEY);
    reviews.push(review);
    this.setItem(this.REVIEWS_KEY, reviews);

    this.syncReviewToBackend(review);
  }

  private async syncReviewToBackend(review: ProductReview): Promise<void> {
    try {
      const headers = this.getHeaders();
      const token = localStorage.getItem('meesho_auth_token');
      if (!token) return;

      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(review.productId.toString());
      if (isGuid) {
        await lastValueFrom(
          this.http.post<any>('/api/reviews', {
            productId: review.productId,
            rating: review.rating,
            comment: review.comment
          }, headers)
        );
      }
    } catch (e) {
      console.error('Failed to sync review in backend', e);
    }
  }
}
