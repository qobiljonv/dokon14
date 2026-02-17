
export enum UserRole {
  SELLER = 'SOTUVCHI',
  PARTNER = 'HAMKOR'
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  sharePercent?: number;
}

export interface Part {
  id: string;
  name: string;
  category: string;
  quantity: number;
  costPrice: number;
  salePrice: number;
  partnerId: string;
  supplierName?: string; 
  lastAddedDate: string;
  isWarranty?: boolean;
  warrantyDuration?: string;
}

export type TransactionType = 'INBOUND' | 'OUTBOUND' | 'RETURN' | 'BRAK' | 'DEBT_PAYMENT';

export interface SaleItem {
  partId: string;
  partName: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  hasWarranty?: boolean;
  warrantyDays?: number;
}

export interface Transaction {
  id: string;
  saleId?: string;
  partId?: string;
  partName: string;
  type: TransactionType;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  date: string;
  customerName?: string;
  isDebt?: boolean;
  isPaid?: boolean;
  status?: 'NORMAL' | 'BRAK' | 'WARRANTY';
  warrantyUntil?: string;
}

export interface DashboardStats {
  totalStockValue: number;
  totalSales: number;
  totalProfit: number;
  lowStockCount: number;
  totalActiveDebts: number;
}
