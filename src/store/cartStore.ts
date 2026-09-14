import { create } from 'zustand';
import { Product, CartItem } from '../types';

interface CartState {
  items: CartItem[];
  discountPercent: number;
  taxPercent: number;
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, qty: number) => void;
  setDiscount: (percent: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxAmount: () => number;
  getTotal: () => number;
  getItemsCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  discountPercent: 0,
  taxPercent: 0,

  addItem: (product: Product) => {
    const { items } = get();
    const existing = items.find(i => i.product.id === product.id);

    if (existing) {
      const updated = items.map(i =>
        i.product.id === product.id
          ? {
              ...i,
              quantity: i.quantity + 1,
              subtotal: (i.quantity + 1) * i.product.sellingPrice,
            }
          : i
      );
      set({ items: updated });
    } else {
      set({
        items: [
          ...items,
          {
            product,
            quantity: 1,
            discount: 0,
            subtotal: product.sellingPrice,
          },
        ],
      });
    }
  },

  removeItem: (productId: number) => {
    set({ items: get().items.filter(i => i.product.id !== productId) });
  },

  updateQuantity: (productId: number, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set({
      items: get().items.map(i =>
        i.product.id === productId
          ? {
              ...i,
              quantity,
              subtotal: quantity * i.product.sellingPrice,
            }
          : i
      ),
    });
  },

  setDiscount: (discountPercent: number) => {
    set({ discountPercent: Math.max(0, Math.min(100, discountPercent)) });
  },

  clearCart: () => {
    set({ items: [], discountPercent: 0 });
  },

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.subtotal, 0);
  },

  getDiscountAmount: () => {
    const subtotal = get().getSubtotal();
    return (subtotal * get().discountPercent) / 100;
  },

  getTaxAmount: () => {
    const net = get().getSubtotal() - get().getDiscountAmount();
    return (net * get().taxPercent) / 100;
  },

  getTotal: () => {
    const net = get().getSubtotal() - get().getDiscountAmount();
    return net + get().getTaxAmount();
  },

  getItemsCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
