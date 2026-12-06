export type UserRole = 'customer' | 'seller' | 'manager';

export type ManagerSection = 'overview' | 'add-customer' | 'add-seller' | 'reports' | 'inventory';
export type SellerSection = 'overview' | 'add-product' | 'price' | 'orders' | 'returns';
export type CustomerSection = 'overview' | 'browse' | 'cart' | 'account' | 'return';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  categoryKey: 'electronics' | 'supplies' | 'accessories';
  description: string;
  price: number;
  stock: number;
  unit: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  company: string;
  cityAddress: string;
  creditLimit: number;
  notes: string;
  createdAt: string;
}

export interface Seller {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  department: string;
  crNumber: string;
  commissionRate: number;
  ordersCount: number;
  totalSales: number;
}

export interface OrderItem {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerName: string;
  itemsCount: number;
  total: number;
  status: 'pending' | 'processing' | 'completed';
  createdAt: string;
  items: OrderItem[];
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'due' | 'paid';
}

export interface SalesReturn {
  id: string;
  invoiceNumber: string;
  productName: string;
  quantity: number;
  reason: string;
  source: 'seller' | 'customer';
  status: 'pending' | 'approved';
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface AuthSession {
  role: UserRole;
  displayName: string;
  email: string;
}
