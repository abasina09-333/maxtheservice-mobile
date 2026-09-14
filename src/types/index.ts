export interface User {
  id?: number;
  username: string;
  email?: string;
  role?: string;
  organizationId?: number;
  storeId?: number;
  storeName?: string;
}

export interface Organization {
  id: number;
  name: string;
  code?: string;
}

export interface Store {
  id: number;
  name: string;
  address?: string;
  phone?: string;
}

export interface Product {
  id: number;
  name: string;
  sku?: string;
  barcode?: string;
  sellingPrice: number;
  costPrice?: number;
  stock?: number;
  unit?: string;
  requiresSerial?: boolean;
  categoryName?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discount: number;
  subtotal: number;
}

export interface DashboardStats {
  companies: number;
  venders: number;
  customers: number;
  items: number;
  monthlySales: number;
  monthlyRevenue: string;
  stockValue: string;
}

export interface DashboardChartData {
  monthLabels: string[];
  monthRevenue: number[];
  monthSalesCount: number[];
  dayLabels: number[];
}

export interface Shift {
  id?: number;
  openedAt?: string;
  openingFloat: number;
  closedAt?: string;
  closingBalance?: number;
  status: 'OPEN' | 'CLOSED';
}

export interface Order {
  id: number;
  orderNumber?: string;
  customerName?: string;
  totalAmount: number;
  status: string;
  createdAt?: string;
  itemsCount?: number;
}
