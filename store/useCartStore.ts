import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addToCart: (product: any) => void;
  decreaseQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (product) => set((state) => {
        const existing = state.items.find((item) => item.id === product.id);
        if (existing) {
          return { items: state.items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) };
        }
        return { items: [...state.items, { ...product, quantity: 1 }] };
      }),
      decreaseQuantity: (productId) => set((state) => {
        const existing = state.items.find((item) => item.id === productId);
        if (existing?.quantity === 1) return { items: state.items.filter((item) => item.id !== productId) };
        return { items: state.items.map((item) => item.id === productId ? { ...item, quantity: item.quantity - 1 } : item) };
      }),
      removeFromCart: (productId) => set((state) => ({ items: state.items.filter((item) => item.id !== productId) })),
      getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
      getTotalPrice: () => get().items.reduce((total, item) => total + (item.price * item.quantity), 0),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'restroly-cart', storage: createJSONStorage(() => AsyncStorage) }
  )
);