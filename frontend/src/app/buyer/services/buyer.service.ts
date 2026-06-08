import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DatabaseService } from '../../core/services/database.service';
import { User, Product, CartItem, Order, UserAddress, ProductReview, Coupon } from '../../core/models/product.model';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { popularMenu, ethnicMenu, westernMenu, menMenu, navItems, categories } from '../../core/data/meesho-ui.data';
import type { MenuColumn } from '../../core/data/meesho-ui.data';

@Injectable({
  providedIn: 'root'
})
export class BuyerService {
  readonly navItems = navItems;
  readonly categories = categories;

  activeMegaMenu: string | null = null;
  profilePanelOpen = false;
  selectedProduct: Product | null = null;

  // Search filter
  searchQuery = '';

  // Auth Forms
  authMode: 'Login' | 'SignUp' | 'OTP' | 'ForgotPassword' | 'ResetPassword' = 'Login';
  authFirstName = '';
  authLastName = '';
  authEmail = '';
  authPassword = '';
  authOtpCode = '';
  authRole: 'Customer' | 'Seller' | 'Admin' = 'Customer';
  authError = '';

  // Cart
  cartItems: CartItem[] = [];

  // Wishlist, addresses, coupons, reviews
  wishlistProductIds: (number | string)[] = [];
  public addresses: any[] = [];
  public selectedAddress: any = null;
  public showAddressForm = false;
  public selectedPaymentMethod: 'COD' | 'Online' = 'COD';
  newAddress: Partial<UserAddress> = {
    name: '', phone: '', street: '', city: '', state: '', pincode: '', isDefault: false
  };

  // Coupon Promotion
  couponCode = '';
  appliedCoupon: Coupon | null = null;
  couponDiscount = 0;
  couponError = '';

  // Reviews
  productReviews: ProductReview[] = [];
  newReviewRating = 5;
  newReviewComment = '';

  // Searches
  recentSearches: string[] = [];
  searchFocused = false;

  // Order Tracker
  buyerOrders: Order[] = [];
  selectedOrder: Order | null = null;
  showOrderTracker = false;

  // UX alerts & loading triggers
  toasts: { message: string, type: 'success' | 'danger' | 'info', id: number }[] = [];
  isLoading = false;

  // Custom Confirmation Dialog state
  dialogOpen = false;
  dialogTitle = '';
  dialogMessage = '';
  dialogConfirmCallback: (() => void) | null = null;

  // Return Form State
  returnReason = '';
  showReturnFormId: string | null = null;
  profileActiveTab = 'orders';

  readonly categoryMenus: Record<string, MenuColumn[]> = {
    Popular: popularMenu,
    'Kurti, Saree & Lehenga': ethnicMenu,
    'Women Western': westernMenu,
    Men: menMenu,
    Lingerie: [
      { title: 'Women Innerwear', items: ['Bras', 'Panties', 'Camisoles', 'Shapewear', 'Thermals'] },
      { title: 'Nightwear', items: ['Night Suits', 'Night Dresses', 'Pyjamas', 'Robes', 'Sleep Tops'] },
      { title: 'Collections', items: ['Cotton Comfort', 'Lace Collection', 'Everyday Basics', 'Combo Packs'] },
    ],
    'Kids & Toys': [
      { title: 'Kids Fashion', items: ['Girls Dresses', 'Boys T-Shirts', 'Kids Ethnic Wear', 'Baby Clothing'] },
      { title: 'Toys & Games', items: ['Soft Toys', 'Learning Toys', 'Remote Cars', 'Board Games', 'Puzzles'] },
      { title: 'School Store', items: ['School Bags', 'Lunch Boxes', 'Water Bottles', 'Stationery Kits'] },
    ],
    'Home & Kitchen': [
      { title: 'Kitchen Essentials', items: ['Cookware', 'Storage Containers', 'Choppers', 'Dinner Sets', 'Bakeware'] },
      { title: 'Home Decor', items: ['Curtains', 'Bedsheets', 'Wall Decor', 'Artificial Flowers', 'Lamps'] },
      { title: 'Home Utility', items: ['Cleaning Supplies', 'Bathroom Accessories', 'Organisers', 'Laundry Care'] },
    ],
    'Beauty & Health': [
      { title: 'Makeup', items: ['Lipsticks', 'Foundation', 'Kajal', 'Nail Care', 'Makeup Kits'] },
      { title: 'Personal Care', items: ['Skin Care', 'Hair Care', 'Bath & Body', 'Oral Care', 'Men Grooming'] },
      { title: 'Wellness', items: ['Health Supplements', 'Fitness Care', 'Massagers', 'Healthcare Devices'] },
    ],
    'Jewellery & Accessories': [
      { title: 'Jewellery', items: ['Earrings', 'Necklaces', 'Bangles', 'Rings', 'Jewellery Sets'] },
      { title: 'Fashion Accessories', items: ['Sunglasses', 'Hair Accessories', 'Scarves', 'Belts', 'Wallets'] },
      { title: 'Bags', items: ['Handbags', 'Clutches', 'Backpacks', 'Tote Bags', 'Travel Bags'] },
    ],
    'Bags & Footwear': [
      { title: 'Women Footwear', items: ['Flats', 'Heels', 'Sports Shoes', 'Sandals', 'Slippers'] },
      { title: 'Men Footwear', items: ['Casual Shoes', 'Formal Shoes', 'Sports Shoes', 'Sandals', 'Loafers'] },
      { title: 'Bags & Luggage', items: ['Handbags', 'Backpacks', 'Suitcases', 'Duffel Bags', 'Laptop Bags'] },
    ],
    Electronics: [
      { title: 'Mobile Accessories', items: ['Earphones', 'Chargers', 'Power Banks', 'Phone Covers', 'Data Cables'] },
      { title: 'Smart Gadgets', items: ['Smart Watches', 'Speakers', 'Cameras', 'Smart Lights', 'VR Headsets'] },
      { title: 'Computer Accessories', items: ['Keyboards', 'Mouse', 'Laptop Bags', 'USB Hubs', 'Webcams'] },
    ],
    Watches: [
      { title: 'Women Watches', items: ['Analog Watches', 'Digital Watches', 'Fashion Watches', 'Watch Sets'] },
      { title: 'Men Watches', items: ['Sports Watches', 'Formal Watches', 'Chronograph Watches', 'Smart Watches'] },
    ],
    Grocery: [
      { title: 'Daily Essentials', items: ['Atta & Flour', 'Rice', 'Pulses', 'Spices', 'Cooking Oil'] },
      { title: 'Snacks & Drinks', items: ['Biscuits', 'Namkeen', 'Tea & Coffee', 'Juices', 'Dry Fruits'] },
    ],
    'Sports & Fitness': [
      { title: 'Fitness', items: ['Yoga Mats', 'Dumbbells', 'Resistance Bands', 'Gym Accessories', 'Fitness Trackers'] },
      { title: 'Sports', items: ['Cricket', 'Badminton', 'Football', 'Cycling', 'Outdoor Games'] },
    ],
    'Pet Supplies': [
      { title: 'Dog Supplies', items: ['Dog Food', 'Collars', 'Toys', 'Beds', 'Grooming'] },
      { title: 'Cat Supplies', items: ['Cat Food', 'Litter', 'Scratchers', 'Bowls', 'Carriers'] },
    ],
    'Books & Stationery': [
      { title: 'Books', items: ['Fiction', 'Kids Books', 'Exam Preparation', 'Comics', 'Self Help'] },
      { title: 'Stationery', items: ['Notebooks', 'Pens', 'Art Supplies', 'Office Supplies', 'Craft Kits'] },
    ],
    Automotive: [
      { title: 'Car Accessories', items: ['Car Covers', 'Phone Holders', 'Cleaning Kits', 'Seat Covers', 'Perfumes'] },
      { title: 'Bike Accessories', items: ['Helmets', 'Bike Covers', 'Riding Gloves', 'Locks', 'Cleaning Care'] },
    ],
    Furniture: [
      { title: 'Home Furniture', items: ['Chairs', 'Tables', 'Shoe Racks', 'Storage Cabinets', 'Bean Bags'] },
      { title: 'Furnishing', items: ['Cushions', 'Mattress Protectors', 'Sofa Covers', 'Floor Mats', 'Pouffes'] },
    ],
    Appliances: [
      { title: 'Kitchen Appliances', items: ['Mixer Grinders', 'Kettles', 'Induction Cooktops', 'Toasters', 'Blenders'] },
      { title: 'Home Appliances', items: ['Fans', 'Irons', 'Vacuum Cleaners', 'Room Heaters', 'Emergency Lights'] },
    ],
    'Festive Store': [
      { title: 'Festive Fashion', items: ['Sarees', 'Kurtas', 'Lehengas', 'Kids Ethnic Wear', 'Jewellery Sets'] },
      { title: 'Celebration Essentials', items: ['Decorations', 'Gift Sets', 'Lights', 'Puja Items', 'Sweet Boxes'] },
    ],
  };

  constructor(
    private readonly auth: AuthService,
    private readonly db: DatabaseService,
    private readonly router: Router,
    private readonly http: HttpClient
  ) {}

  init(): void {
    this.loadCart();
    this.loadWishlist();
    this.loadAddresses();
    this.loadRecentSearches();
    this.loadBuyerOrders();
    this.showOrderTracker = false;
  }

  get products(): Product[] {
    const term = this.searchQuery.trim().toLowerCase();
    const list = this.db.getProducts().filter(p => p.approvalStatus === 'Approved');
    if (!term) {
      return list;
    }
    return list.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      (p.supplier && p.supplier.toLowerCase().includes(term))
    );
  }

  viewProduct(product: Product): void {
    this.selectedProduct = product;
    this.loadReviews(product.id);
    this.showOrderTracker = false;
    this.router.navigate(['/product', product.id]);
    this.triggerLoading();
  }

  openMegaMenu(category: string): void {
    this.activeMegaMenu = category;
  }

  closeMegaMenu(): void {
    this.activeMegaMenu = null;
  }

  get activeMegaMenuColumns(): MenuColumn[] {
    return this.activeMegaMenu ? this.categoryMenus[this.activeMegaMenu] ?? [] : [];
  }

  toggleProfilePanel(): void {
    this.profilePanelOpen = !this.profilePanelOpen;
  }

  closeProfilePanel(): void {
    this.profilePanelOpen = false;
  }

  goToSeller(): void {
    if (this.auth.isSeller()) {
      this.router.navigate(['/seller/dashboard']);
    } else {
      this.router.navigate(['/seller/register']);
    }
  }

  goToAdmin(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  buyerLogout(): void {
    this.auth.logout();
    this.profilePanelOpen = false;
    this.router.navigate(['/']);
  }

  // --- CART OPERATIONS ---
  loadCart(): void {
    const savedCart = localStorage.getItem('meesho_buyer_cart');
    this.cartItems = savedCart ? JSON.parse(savedCart) : [];
  }

  saveCart(): void {
    localStorage.setItem('meesho_buyer_cart', JSON.stringify(this.cartItems));
    this.syncCartToBackend();
  }

  private syncCartPromise: Promise<void> | null = null;

  private async syncCartToBackend(): Promise<void> {
    if (this.syncCartPromise) {
      await this.syncCartPromise;
      return;
    }

    this.syncCartPromise = this._executeSyncCartToBackend();
    try {
      await this.syncCartPromise;
    } finally {
      this.syncCartPromise = null;
    }
  }

  private async _executeSyncCartToBackend(): Promise<void> {
    try {
      const token = localStorage.getItem('meesho_auth_token');
      if (!token) return;
      const headers = { headers: { Authorization: `Bearer ${token}` } };

      await lastValueFrom(this.http.post<any>('/api/cart/clear', {}, headers));

      // Fetch a valid product variant from the real backend to map frontend mock items
      const catalogRes = await lastValueFrom(this.http.get<any>('/api/products'));
      const backendProducts = catalogRes?.data?.products || [];
      let defaultVariantId = null;
      if (backendProducts.length > 0 && backendProducts[0].variants?.length > 0) {
        defaultVariantId = backendProducts[0].variants[0].id;
      }

      for (const item of this.cartItems) {
        const prod = this.db.getProducts().find(p => p.id.toString() === item.id.toString());
        let variantId = prod?.variantId || item.variantId || defaultVariantId;
        
        if (variantId) {
          await lastValueFrom(
            this.http.post<any>('/api/cart/add', {
              productVariantId: variantId,
              quantity: item.quantity
            }, headers)
          );
        }
      }
    } catch (e) {
      console.error('Failed to sync cart to backend', e);
    }
  }

  addToCart(product: Product, buyNow = false): void {
    const existing = this.cartItems.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cartItems.push({
        ...product,
        quantity: 1
      });
    }
    this.saveCart();
    this.showToast('Product added to cart successfully!');
    if (buyNow) {
      this.router.navigate(['/checkout']);
      this.triggerLoading();
    }
  }

  removeFromCart(productId: number | string): void {
    this.cartItems = this.cartItems.filter(item => item.id.toString() !== productId.toString());
    this.saveCart();
  }

  get cartTotalOriginal(): number {
    return this.cartItems.reduce((total, item) => total + (item.originalPrice || item.price * 2) * item.quantity, 0);
  }

  get cartTotalDiscount(): number {
    return this.cartTotalOriginal - this.cartTotalAmount;
  }

  get cartTotalAmount(): number {
    return this.cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }

  async checkout(): Promise<void> {
    if (this.cartItems.length === 0) {
      return;
    }

    if (!this.selectedAddress && this.addresses.length > 0) {
      this.selectedAddress = this.addresses[0];
    }

    if (!this.selectedAddress) {
      this.showToast('Please select or add a delivery address before checkout.', 'danger');
      return;
    }

    this.triggerLoading(1500);

    try {
      const token = localStorage.getItem('meesho_auth_token');
      const headers = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      // Ensure cart is fully synced before checkout
      await this.syncCartToBackend();

      // Ensure there's a valid backend address by syncing the mock frontend address
      const addrRes = await lastValueFrom(this.http.get<any>('/api/addresses', headers));
      let backendAddressId = null;
      if (addrRes?.data?.length > 0) {
        backendAddressId = addrRes.data[0].id;
      } else {
        // Create an address in backend matching the selected UI address
        const newAddrPayload = {
          name: this.selectedAddress.name || 'Default Name',
          phone: this.selectedAddress.phone || '9999999999',
          streetAddress: this.selectedAddress.street || 'Default Street',
          city: this.selectedAddress.city || 'City',
          state: this.selectedAddress.state || 'State',
          pincode: this.selectedAddress.pincode || '000000',
          addressType: 'Home',
          isDefault: true
        };
        const createAddrRes = await lastValueFrom(this.http.post<any>('/api/addresses', newAddrPayload, headers));
        backendAddressId = createAddrRes.data.id;
      }

      const payload = {
        addressId: backendAddressId,
        paymentMethod: this.selectedPaymentMethod,
        couponCode: this.appliedCoupon?.code || null
      };

      const res = await lastValueFrom(this.http.post<any>('/api/orders', payload, headers));

      if (this.selectedPaymentMethod === 'Online') {
        const orderId = res.data.id;
        const razorpayOrderId = res.data.razorpayOrderId;
        
        const options = {
          key: 'rzp_test_Sw4bXtDAB3TBaA', // Actual test key
          amount: (this.cartTotalAmount - this.couponDiscount) * 100,
          currency: 'INR',
          name: 'Meesho Clone',
          description: 'Order Payment',
          order_id: razorpayOrderId,
          handler: async (response: any) => {
            try {
              const verifyPayload = {
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature
              };
              
              await lastValueFrom(this.http.post<any>(`/api/orders/${orderId}/verify-payment`, verifyPayload, headers));
              this.completeCheckout();
            } catch (err: any) {
              const msg = err.error?.message || err.message || 'Payment verification failed';
              this.showToast(msg, 'danger');
            }
          },
          theme: { color: '#f43397' } // Meesho pink
        };
        
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', (response: any) => {
          this.showToast(response.error.description || 'Payment failed', 'danger');
        });
        rzp.open();
      } else {
        this.completeCheckout();
      }
    } catch (e: any) {
      const msg = e.error?.message || e.message || 'Failed to place order';
      this.showToast(msg, 'danger');
    }
  }

  private completeCheckout() {
    // Clear local cart state
    this.cartItems = [];
    localStorage.removeItem('meesho_buyer_cart');
    this.removePromoCode();
    this.loadBuyerOrders(); // Refresh orders from backend
    this.db.syncWithBackend(); // ensure fully synced
    
    this.showToast('Order placed successfully! Track your order in the Profile section.', 'success');
    this.router.navigate(['/']);
  }

  async authSubmit() {
    try {
      this.authError = '';

      if (this.authMode === 'SignUp') {
        const user = await this.auth.registerCustomer(this.authFirstName, this.authLastName, this.authEmail, this.authPassword);
        if (!user.isEmailVerified) {
          this.authMode = 'OTP';
          this.showToast('Please check your email for the OTP.', 'info');
          return;
        }
      } else if (this.authMode === 'OTP') {
        const user = await this.auth.verifyEmail(this.authEmail, this.authOtpCode);
        this.completeAuthFlow(user);
      } else if (this.authMode === 'ForgotPassword') {
        await this.auth.forgotPassword(this.authEmail);
        this.authMode = 'ResetPassword';
        this.showToast('If the email is registered, a password reset OTP has been sent.', 'info');
      } else if (this.authMode === 'ResetPassword') {
        const payload = {
          email: this.authEmail,
          otpCode: this.authOtpCode,
          newPassword: this.authPassword
        };
        await this.auth.resetPassword(payload);
        this.showToast('Password has been successfully reset. Please login.', 'success');
        this.authMode = 'Login';
        this.authPassword = '';
        this.authOtpCode = '';
      } else {
        // Login mode
        const user = await this.auth.login(this.authEmail, this.authPassword);
        if (!user.isEmailVerified) {
          await this.auth.resendOtp(this.authEmail);
          this.authMode = 'OTP';
          this.showToast('Your email is not verified. A new OTP has been sent.', 'info');
          return;
        }
        this.completeAuthFlow(user);
      }
    } catch (e: any) {
      if (e.error?.errors) {
        this.authError = Object.values(e.error.errors).flat().join(' ');
      } else {
        this.authError = e.error?.message || e.message || 'Authentication failed';
      }
    }
  }

  toggleAuthMode() {
    this.authMode = this.authMode === 'Login' ? 'SignUp' : 'Login';
    this.authError = '';
    this.authOtpCode = '';
    this.authPassword = '';
  }

  async resendOtp() {
    try {
      await this.auth.resendOtp(this.authEmail);
      this.showToast('A new OTP has been sent to your email.', 'success');
    } catch (e: any) {
      this.showToast('Failed to resend OTP.', 'danger');
    }
  }

  private completeAuthFlow(user: User) {
    this.authEmail = '';
    this.authPassword = '';
    this.authFirstName = '';
    this.authLastName = '';
    this.authOtpCode = '';
    this.authMode = 'Login';
    this.loadWishlist();
    this.loadAddresses();
    this.loadBuyerOrders();
    if (user.role === 'Seller') {
      this.router.navigate(['/seller/dashboard']);
    } else if (user.role === 'Admin' || user.role === 'SuperAdmin') {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/']);
    }
  }

  // --- SKELETON & UX TRIGGERS ---
  triggerLoading(duration = 600): void {
    this.isLoading = true;
    setTimeout(() => {
      this.isLoading = false;
    }, duration);
  }

  showToast(message: string, type: 'success' | 'danger' | 'info' = 'success'): void {
    const id = Date.now();
    this.toasts.push({ message, type, id });
    setTimeout(() => {
      this.removeToast(id);
    }, 4000);
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }

  openConfirmDialog(title: string, message: string, callback: () => void): void {
    this.dialogTitle = title;
    this.dialogMessage = message;
    this.dialogConfirmCallback = callback;
    this.dialogOpen = true;
  }

  closeConfirmDialog(confirm: boolean): void {
    this.dialogOpen = false;
    if (confirm && this.dialogConfirmCallback) {
      this.dialogConfirmCallback();
    }
    this.dialogConfirmCallback = null;
  }

  // --- WISHLIST ---
  loadWishlist(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.wishlistProductIds = this.db.getWishlist(user.id);
    } else {
      this.wishlistProductIds = [];
    }
  }

  isInWishlist(productId: number | string): boolean {
    return this.wishlistProductIds.some(id => id.toString() === productId.toString());
  }

  async toggleWishlist(productId: number | string, event?: Event): Promise<void> {
    if (event) {
      event.stopPropagation();
    }
    const user = this.auth.currentUser();
    if (!user) {
      this.showToast('Please log in to add items to your wishlist.', 'info');
      this.router.navigate(['/auth']);
      return;
    }

    const token = localStorage.getItem('meesho_auth_token');
    if (!token) return;

    try {
      // API call to toggle
      const headers = { headers: { Authorization: `Bearer ${token}` } };
      // Check if ID is guid format
      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId.toString());
      
      if (isGuid) {
        await lastValueFrom(this.http.post(`/api/wishlist/toggle/${productId}`, {}, headers));
      }

      // Local state update
      const pIdStr = productId.toString();
      const inWishlist = this.wishlistProductIds.some(id => id.toString() === pIdStr);

      if (inWishlist) {
        this.wishlistProductIds = this.wishlistProductIds.filter(id => id.toString() !== pIdStr);
        this.showToast('Item removed from wishlist.');
      } else {
        this.wishlistProductIds.push(productId as number); // we keep type compatibility
        this.showToast('Item added to wishlist!');
      }

      // We still save locally for fallback
      this.db.saveWishlist(user.id, this.wishlistProductIds);
    } catch (e: any) {
      this.showToast('Failed to sync wishlist.', 'danger');
    }
  }

  get wishlistProducts(): Product[] {
    const all = this.db.getProducts();
    return all.filter(p => this.wishlistProductIds.some(wId => wId.toString() === p.id.toString()));
  }

  // --- ADDRESSES ---
  loadAddresses(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.addresses = this.db.getAddresses(user.id);
      this.selectedAddress = this.addresses.find(a => a.isDefault) || this.addresses[0] || null;
    } else {
      this.addresses = [];
      this.selectedAddress = null;
    }
  }

  selectAddress(addr: UserAddress): void {
    this.selectedAddress = addr;
    this.showToast(`Active delivery address set to ${addr.name}`);
  }

  addAddress(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    if (!this.newAddress.name || !this.newAddress.phone || !this.newAddress.street || !this.newAddress.city || !this.newAddress.state || !this.newAddress.pincode) {
      this.showToast('Please fill out all address fields.', 'danger');
      return;
    }

    const addr: UserAddress = {
      id: `addr_${Date.now()}`,
      userId: user.id,
      name: this.newAddress.name,
      phone: this.newAddress.phone,
      street: this.newAddress.street,
      city: this.newAddress.city,
      state: this.newAddress.state,
      pincode: this.newAddress.pincode,
      isDefault: this.newAddress.isDefault || this.addresses.length === 0
    };

    if (addr.isDefault) {
      this.addresses.forEach(a => a.isDefault = false);
    }

    this.db.saveAddress(addr);
    this.loadAddresses();
    this.showAddressForm = false;
    this.newAddress = { name: '', phone: '', street: '', city: '', state: '', pincode: '', isDefault: false };
    this.showToast('Delivery address saved successfully!');
  }

  deleteAddress(id: string): void {
    this.openConfirmDialog('Delete Address', 'Are you sure you want to delete this address?', () => {
      this.db.deleteAddress(id);
      this.loadAddresses();
      this.showToast('Address deleted.');
    });
  }

  // --- PROMO CODE / COUPON ---
  applyPromoCode(): void {
    const codeUpper = this.couponCode.trim().toUpperCase();
    if (!codeUpper) return;

    const coupons = this.db.getCoupons();
    const match = coupons.find(c => c.code === codeUpper && c.active);

    if (!match) {
      this.couponError = 'Invalid or inactive promo code.';
      this.appliedCoupon = null;
      this.couponDiscount = 0;
      return;
    }

    const subtotal = this.cartTotalAmount;
    if (subtotal < match.minOrderAmount) {
      this.couponError = `Minimum order amount of Rs ${match.minOrderAmount} required for this coupon.`;
      this.appliedCoupon = null;
      this.couponDiscount = 0;
      return;
    }

    this.appliedCoupon = match;
    this.couponError = '';
    if (match.type === 'Percentage') {
      this.couponDiscount = Math.round(subtotal * (match.value / 100));
    } else if (match.type === 'Flat') {
      this.couponDiscount = match.value;
    } else {
      this.couponDiscount = 49; // shipping fee discount
    }
    this.showToast('Coupon code applied successfully!');
  }

  removePromoCode(): void {
    this.appliedCoupon = null;
    this.couponDiscount = 0;
    this.couponCode = '';
    this.couponError = '';
    this.showToast('Coupon code removed.');
  }

  // --- REVIEWS ---
  loadReviews(productId: number | string): void {
    this.productReviews = this.db.getReviews(productId);
  }

  async submitReview(productId: number | string): Promise<void> {
    const user = this.auth.currentUser();
    const userName = user ? user.name : 'Anonymous Buyer';

    if (!this.newReviewComment.trim()) {
      this.showToast('Please enter review remarks.', 'danger');
      return;
    }

    try {
      const token = localStorage.getItem('meesho_auth_token');
      const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId.toString());
      if (token && isGuid) {
        const headers = { headers: { Authorization: `Bearer ${token}` } };
        await lastValueFrom(this.http.post('/api/reviews', {
          productId: productId.toString(),
          rating: this.newReviewRating,
          comment: this.newReviewComment,
          images: []
        }, headers));
      }

      const review: ProductReview = {
        id: `rev_${Date.now()}`,
        productId: productId,
        userName: userName,
        rating: this.newReviewRating,
        comment: this.newReviewComment,
        createdAt: new Date().toISOString()
      };

      this.db.saveReview(review);
      this.loadReviews(productId as number);
      this.newReviewComment = '';
      this.newReviewRating = 5;
      this.showToast('Review submitted successfully!');

      // Re-calculate product ratings dynamically
      const pList = this.db.getProducts();
      const pMatch = pList.find(p => p.id.toString() === productId.toString());
      if (pMatch) {
        const pReviews = this.db.getReviews(productId as number);
        const totalR = pReviews.reduce((sum, r) => sum + r.rating, 0);
        pMatch.rating = parseFloat((totalR / pReviews.length).toFixed(1));
        pMatch.reviews = pReviews.length;
        this.db.saveProduct(pMatch);
      }
    } catch (e: any) {
      this.showToast('Failed to submit review.', 'danger');
    }
  }

  getAverageRating(productId: number | string): number {
    const revs = this.db.getReviews(productId);
    if (revs.length === 0) return 4.0;
    return parseFloat((revs.reduce((sum, r) => sum + r.rating, 0) / revs.length).toFixed(1));
  }

  // --- RECENT SEARCHES & AUTOCOMPLETE ---
  loadRecentSearches(): void {
    const saved = localStorage.getItem('meesho_recent_searches');
    this.recentSearches = saved ? JSON.parse(saved) : [];
  }

  addRecentSearch(query: string): void {
    const q = query.trim();
    if (!q) return;
    this.recentSearches = this.recentSearches.filter(s => s !== q);
    this.recentSearches.unshift(q);
    if (this.recentSearches.length > 5) {
      this.recentSearches.pop();
    }
    localStorage.setItem('meesho_recent_searches', JSON.stringify(this.recentSearches));
    this.loadRecentSearches();
  }

  clearRecentSearches(): void {
    this.recentSearches = [];
    localStorage.setItem('meesho_recent_searches', JSON.stringify([]));
  }

  triggerSearch(query: string): void {
    this.searchQuery = query;
    if (query) {
      this.addRecentSearch(query);
    }
    this.searchFocused = false;
    
    const lower = query.trim().toLowerCase();
    const cats = ['Kurtis', 'Sarees', 'Jewellery', 'Home', 'Beauty', 'Footwear', 'Kids'];
    const matchedCat = cats.find(c => c.toLowerCase() === lower);
    
    if (matchedCat) {
      this.router.navigate(['/products'], { queryParams: { category: matchedCat } });
    } else if (!query) {
      this.router.navigate(['/products']);
    } else {
      this.router.navigate(['/products'], { queryParams: { search: query } });
    }
    this.triggerLoading();
  }

  navigateCategory(category: string): void {
    this.searchQuery = '';
    this.searchFocused = false;
    this.router.navigate(['/products'], { queryParams: { category: category } });
    this.triggerLoading();
  }

  get searchSuggestions(): string[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return [];
    
    const matches = new Set<string>();
    const cats = this.db.getCategories();
    cats.forEach(c => {
      if (c.name.toLowerCase().startsWith(q)) matches.add(c.name);
    });

    const prods = this.db.getProducts().filter(p => p.approvalStatus === 'Approved');
    prods.forEach(p => {
      if (p.name.toLowerCase().includes(q)) matches.add(p.name);
    });

    return Array.from(matches).slice(0, 6);
  }

  // --- BUYER ORDERS & TRACKER ---
  loadBuyerOrders(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.buyerOrders = this.db.getOrders().filter(o => o.userId === user.id);
    } else {
      this.buyerOrders = [];
    }
  }

  trackOrder(order: Order): void {
    this.selectedOrder = order;
    this.showOrderTracker = true;
    this.profileActiveTab = 'orders';
    this.router.navigate(['/profile']);
    this.triggerLoading();
  }

  requestReturn(order: Order, reason: string): void {
    if (!reason.trim()) {
      this.showToast('Please specify a return reason.', 'danger');
      return;
    }
    order.status = 'Returned';
    order.refundStatus = 'Pending';
    order.returnReason = reason;
    this.db.saveOrder(order);
    this.loadBuyerOrders();
    this.showReturnFormId = null;
    this.returnReason = '';
    this.showToast('Return request submitted.');
  }
}
