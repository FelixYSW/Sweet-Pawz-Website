export interface Product {
  id: string;
  name: string;
  category: 'hamster' | 'product';
  price: number;
  image: string;
  description: string;
  inStock?: boolean; // Only for products, not hamsters
  stock?: number; // Only for products, not hamsters
  breed?: string;
  age?: string;
  gender?: string;
  color?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  product?: Product;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state?: string;
  zipCode: string;
  deliveryMethod?: string;
  items: CartItem[];
  total: number;
  bookingFee?: number;
  postageFee?: number;
  orderType?: 'hamster_booking' | 'product_order';
  status: 'pending collection' | 'shipping' | 'completed';
  createdAt: string;
}

