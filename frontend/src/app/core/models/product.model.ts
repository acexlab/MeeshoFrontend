export type View = 'shop' | 'cart' | 'seller' | 'auth';
export type SortKey = 'popular' | 'low' | 'high' | 'rating';

export interface Product {
  id: string | number;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  orders: number;
  image: string;
  badge: string;
  color: string;
  supplier: string;
  // Seller and Admin Panel extension fields
  sku?: string;
  stock?: number;
  approvalStatus?: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Inactive';
  variants?: string[];
  variantId?: string;
  images?: string[];
  videos?: string[];
  warehouse?: string;
  description?: string;
  brand?: string;
  tags?: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  role: 'Customer' | 'Seller' | 'Admin' | 'SuperAdmin';
  name: string;
  status: 'Active' | 'Inactive' | 'Banned';
  isEmailVerified: boolean;
  registeredAt: string;
}

export interface Seller {
  id: string;
  email: string;
  phone: string;
  ownerName: string;
  shopName: string;
  gstNumber?: string;
  panNumber?: string;
  bankAccount?: string;
  address?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Suspended';
  documentsUploaded: boolean;
  registeredAt: string;
}

export interface OrderItem {
  productId: string | number;
  productName: string;
  price: number;
  quantity: number;
  image: string;
  sku?: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  discount: number;
  finalAmount: number;
  status: 'Pending' | 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned' | 'Refunded';
  sellerId: string;
  shippingAddress: string;
  trackingNumber?: string;
  createdAt: string;
  labelPrinted?: boolean;
  evidenceImages?: string[];
  returnReason?: string;
  refundStatus?: 'Pending' | 'Processed' | 'Declined';
}

export interface Coupon {
  code: string;
  type: 'Percentage' | 'Flat' | 'Free Shipping';
  value: number;
  minOrderAmount: number;
  active: boolean;
  expiryDate: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon?: string;
  status: 'Active' | 'Inactive';
  displayOrder: number;
  parentCategoryId?: string;
}

export interface Notification {
  id: string;
  recipientId: string; // userId, sellerId, or 'admin'
  type: 'Order' | 'Product' | 'Approval' | 'Settlement' | 'System';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Warehouse {
  id: string;
  sellerId: string;
  name: string;
  location: string;
  createdAt: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface ProductReview {
  id: string;
  productId: string | number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}
