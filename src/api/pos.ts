import { apiClient } from './client';
import { Shift, CartItem } from '../types';

export const posApi = {
  getCurrentShift: async (): Promise<Shift | null> => {
    try {
      const res = await apiClient.get('/currentShift');
      if (res.data && res.data.status === 'SUCCESS' && res.data.object) {
        return {
          ...res.data.object,
          status: 'OPEN',
        };
      }
    } catch {
      // Shift is closed or not found
    }
    return null;
  },

  openShift: async (openingFloat: number) => {
    const res = await apiClient.post('/openShift', { openingFloat });
    return res.data;
  },

  closeShift: async (countedCash: number, notes?: string) => {
    const res = await apiClient.post('/closeShift', { countedCash, notes });
    return res.data;
  },

  recordCashMovement: async (amount: number, type: 'IN' | 'OUT', reason: string) => {
    const res = await apiClient.post('/cashMovement', { amount, type, reason });
    return res.data;
  },

  processSale: async (cartItems: CartItem[], customerId: number | null, paymentMode: string, discount: number = 0) => {
    const payload = {
      customerId: customerId || 0,
      paymentMode, // 'CASH', 'CARD', 'CREDIT'
      discount,
      items: cartItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        rate: item.product.sellingPrice,
        discount: item.discount || 0,
        subtotal: item.subtotal,
      })),
    };

    const res = await apiClient.post('/sell', payload);
    return res.data;
  },

  parkSale: async (cartItems: CartItem[], note: string) => {
    const res = await apiClient.post('/parkSale', { items: cartItems, note });
    return res.data;
  },

  getParkedSales: async () => {
    const res = await apiClient.get('/parkedSales');
    return res.data?.sales || [];
  },

  getReceipt: async (invoiceNo: string) => {
    const res = await apiClient.get(`/getReceipt?invoiceNo=${invoiceNo}`);
    return res.data;
  },
};
