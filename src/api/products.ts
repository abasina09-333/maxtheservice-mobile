import { apiClient } from './client';
import { Product } from '../types';

export const productsApi = {
  // Fast lean picker for POS and Catalog searches
  getPickerProducts: async (): Promise<Product[]> => {
    try {
      const res = await apiClient.get('/catalogProductPicker');
      if (res.data && res.data.data && Array.isArray(res.data.data.content)) {
        return res.data.data.content.map((item: any) => ({
          id: item.id,
          name: item.name,
          sellingPrice: Number(item.sellingPrice) || 0,
          requiresSerial: !!item.requiresSerial,
          sku: item.sku || '',
          barcode: item.barcode || '',
        }));
      }
    } catch (e) {
      console.warn('Picker fetch failed, fallback to /getUserProduct', e);
    }
    return productsApi.getAllProducts();
  },

  getAllProducts: async (): Promise<Product[]> => {
    const res = await apiClient.get('/getUserProduct');
    const list = res.data?.collection || [];
    return list.map((item: any) => ({
      id: item.id,
      name: item.name,
      sellingPrice: Number(item.sellingPrice) || 0,
      costPrice: Number(item.lastPurchaseRate) || 0,
      sku: item.sku || '',
      barcode: item.barcode || '',
      unit: item.defaultSellUnit || item.unit || 'Piece',
      stock: item.stock || 0,
    }));
  },

  getProductStock: async (productId: number): Promise<number> => {
    try {
      const res = await apiClient.get(`/productStock?productId=${productId}`);
      return Number(res.data) || 0;
    } catch {
      return 0;
    }
  },

  scanBarcode: async (barcode: string): Promise<Product | null> => {
    try {
      const res = await apiClient.post('/scanProduct', { barcode });
      if (res.data && res.data.product) {
        const item = res.data.product;
        return {
          id: item.id,
          name: item.name,
          sellingPrice: Number(item.sellingPrice) || 0,
          sku: item.sku,
          barcode: item.barcode,
        };
      }
    } catch (e) {
      console.warn('Barcode scan API failed', e);
    }
    return null;
  },

  getCategories: async () => {
    const res = await apiClient.get('/getUserCategories');
    return res.data?.categories || [];
  },

  adjustStock: async (productId: number, quantity: number, reason: string) => {
    const res = await apiClient.post('/adjustProductStock', {
      productId,
      quantity,
      reason,
    });
    return res.data;
  },
};
