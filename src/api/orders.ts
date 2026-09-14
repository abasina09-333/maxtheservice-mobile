import { apiClient } from './client';
import { Order } from '../types';

export const ordersApi = {
  getOrders: async (page = 0, size = 25): Promise<Order[]> => {
    try {
      const res = await apiClient.get(`/getOrders?page=${page}&size=${size}`);
      if (res.data && res.data.data && Array.isArray(res.data.data.content)) {
        return res.data.data.content.map((o: any) => ({
          id: o.id,
          orderNumber: o.orderNumber || `ORD-${o.id}`,
          customerName: o.customerName || 'Walk-in Customer',
          totalAmount: Number(o.totalAmount || o.grandTotal) || 0,
          status: o.status || 'PENDING',
          createdAt: o.createdAt || '',
          itemsCount: o.items ? o.items.length : 1,
        }));
      }
    } catch (e) {
      console.warn('Failed to fetch orders', e);
    }
    return [];
  },

  getOrderDetails: async (orderId: number) => {
    const res = await apiClient.get(`/getOrder?id=${orderId}`);
    return res.data;
  },

  bookOrder: async (orderPayload: any) => {
    const res = await apiClient.post('/bookOrder', orderPayload);
    return res.data;
  },

  updateOrderStatus: async (orderId: number, status: string) => {
    const res = await apiClient.post('/updateOrderStatus', { orderId, status });
    return res.data;
  },
};
