import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  product?: {
    id: string;
    name: string;
    image: string;
    category: string;
  };
}

interface CartStore {
  items: CartItem[];
  total: number;
  sessionId: string;
  setSessionId: (id: string) => void;
  setCart: (items: CartItem[], total: number) => void;
  addItem: (productId: string, quantity: number, price: number, product?: CartItem['product']) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      sessionId: '',
      setSessionId: (id) => set({ sessionId: id }),
      setCart: (items, total) => set({ items, total }),
      addItem: (productId, quantity, price, product) => {
        const items = get().items;
        const existingItem = items.find(item => item.productId === productId);
        
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          items.push({ productId, quantity, price, product });
        }
        
        const newTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        set({ items: [...items], total: newTotal });
      },
      removeItem: (productId) => {
        const items = get().items.filter(item => item.productId !== productId);
        const newTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        set({ items, total: newTotal });
      },
      updateQuantity: (productId, quantity) => {
        const items = get().items.map(item =>
          item.productId === productId ? { ...item, quantity } : item
        ).filter(item => item.quantity > 0);
        const newTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        set({ items, total: newTotal });
      },
      clearCart: () => set({ items: [], total: 0 }),
      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: 'cart-storage',
    }
  )
);

