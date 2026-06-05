export type View = 'shop' | 'cart' | 'seller' | 'auth';
export type SortKey = 'popular' | 'low' | 'high' | 'rating';

export interface Product {
  id: number;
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
}

export interface CartItem extends Product {
  quantity: number;
}
