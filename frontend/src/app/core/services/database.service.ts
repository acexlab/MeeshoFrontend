import { Injectable } from '@angular/core';
import { Product, User, Seller, Order, Coupon, Category, Notification, Warehouse, UserAddress, ProductReview } from '../models/product.model';
import { PRODUCTS, CATEGORIES } from '../data/products.data';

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

  constructor() {
    this.initializeDatabase();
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
          registeredAt: new Date().toISOString()
        },
        {
          id: 'seller_1',
          email: 'seller@meesho.com',
          phone: '9876543210',
          role: 'Seller',
          name: 'Naira Styles Owner',
          status: 'Active',
          registeredAt: new Date().toISOString()
        },
        {
          id: 'customer_1',
          email: 'customer@meesho.com',
          phone: '9123456789',
          role: 'Customer',
          name: 'Ananya Sharma',
          status: 'Active',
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
        sku: `MSH-${1000 + p.id}`,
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

  // --- USERS ---
  getUsers(): User[] {
    return this.getItem<User>(this.USERS_KEY);
  }

  saveUser(user: User): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === user.id);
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
    const index = sellers.findIndex(s => s.id === seller.id || s.email === seller.email);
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
    const index = products.findIndex(p => p.id === product.id);
    if (index > -1) {
      products[index] = product;
    } else {
      products.push(product);
    }
    this.setItem(this.PRODUCTS_KEY, products);
  }

  deleteProduct(productId: number): void {
    const products = this.getProducts();
    const filtered = products.filter(p => p.id !== productId);
    this.setItem(this.PRODUCTS_KEY, filtered);
  }

  // --- ORDERS ---
  getOrders(): Order[] {
    return this.getItem<Order>(this.ORDERS_KEY);
  }

  saveOrder(order: Order): void {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === order.id);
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
  }

  deleteCoupon(code: string): void {
    const coupons = this.getCoupons();
    const filtered = coupons.filter(c => c.code !== code);
    this.setItem(this.COUPONS_KEY, filtered);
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
  }

  deleteCategory(categoryId: string): void {
    const categories = this.getCategories();
    const filtered = categories.filter(c => c.id !== categoryId);
    this.setItem(this.CATEGORIES_KEY, filtered);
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
  getWishlist(userId: string): number[] {
    const data = localStorage.getItem(`${this.WISHLIST_KEY}_${userId}`);
    return data ? JSON.parse(data) : [];
  }

  saveWishlist(userId: string, productIds: number[]): void {
    localStorage.setItem(`${this.WISHLIST_KEY}_${userId}`, JSON.stringify(productIds));
  }

  // --- ADDRESSES ---
  getAddresses(userId: string): UserAddress[] {
    return this.getItem<UserAddress>(this.ADDRESSES_KEY).filter(a => a.userId === userId);
  }

  saveAddress(address: UserAddress): void {
    const addresses = this.getItem<UserAddress>(this.ADDRESSES_KEY);
    const index = addresses.findIndex(a => a.id === address.id);
    if (index > -1) {
      addresses[index] = address;
    } else {
      addresses.push(address);
    }
    this.setItem(this.ADDRESSES_KEY, addresses);
  }

  deleteAddress(id: string): void {
    const addresses = this.getItem<UserAddress>(this.ADDRESSES_KEY);
    const filtered = addresses.filter(a => a.id !== id);
    this.setItem(this.ADDRESSES_KEY, filtered);
  }

  // --- REVIEWS ---
  getReviews(productId: number): ProductReview[] {
    return this.getItem<ProductReview>(this.REVIEWS_KEY).filter(r => r.productId === productId);
  }

  saveReview(review: ProductReview): void {
    const reviews = this.getItem<ProductReview>(this.REVIEWS_KEY);
    reviews.push(review);
    this.setItem(this.REVIEWS_KEY, reviews);
  }
}
