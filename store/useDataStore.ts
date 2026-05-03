import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface DataState {
  products: any[];
  categories: string[];
  orders: any[];
  setProducts: (products: any[], categories: string[]) => void;
  setOrders: (orders: any[]) => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set) => ({
      products: [],
      categories: ['All'],
      orders: [],
      setProducts: (products, categories) => set({ products, categories }),
      setOrders: (orders) => set({ orders }),
    }),
    { name: 'restroly-data', storage: createJSONStorage(() => AsyncStorage) }
  )
);