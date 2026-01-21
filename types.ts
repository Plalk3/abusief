
export type Role = 'admin' | 'user';

export interface User {
  id: string;
  userCode: string;
  password?: string; // Only used for auth check, not stored in session
  name: string;
  role: Role;
}

export enum ProductCategory {
  GLASSES = 'glasses',
  LENSES = 'lenses',
  ACCESSORY = 'accessory',
  CONTACT_LENS = 'contact_lens'
}

export interface Product {
  code: string; // SKU/Barcode
  description: string;
  category: ProductCategory;
  purchasePrice: number;
  sellingPrice: number;
  stock: number; // Combined stock level
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
}

export interface LensPrescription {
  sph: string;
  cyl: string;
  axis: string;
  add?: string;
}

export interface LensDetails {
  od: LensPrescription; // Right Eye
  os: LensPrescription; // Left Eye
  pd: string; // Pupillary Distance
  lensType: 'Distance' | 'Reading';
  lensMaterial?: string;
  cost?: number; // Cost of the specific lenses if sold with frames
  price?: number; // Price of lenses
}

export interface SaleItem {
  id: string;
  productCode: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  isFrame: boolean;
  linkedLensDetails?: LensDetails; // If this item is a frame with lenses attached
}

export interface Sale {
  id: string;
  date: string; // ISO String
  customerId: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: 'cash' | 'card' | 'transfer';
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number; // Debt
  items: SaleItem[];
  status: 'completed' | 'pending' | 'cancelled';
  notes?: string;
}

export interface CancelledSale extends Sale {
  cancellationReason: string;
  cancelledAt: string;
}

export interface PurchaseItem {
  productCode: string;
  description: string;
  quantity: number;
  purchasePrice: number;
  total: number;
}

export interface Purchase {
  id: string;
  date: string;
  supplierName: string;
  items: PurchaseItem[];
  totalAmount: number;
  notes?: string;
}

export interface Expense {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: 'rent' | 'utilities' | 'salary' | 'supplies' | 'other' | 'purchases';
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD
  checkIn: string | null; // ISO String
  checkOut: string | null; // ISO String
}

export interface DashboardStats {
  totalSales: number;
  totalExpenses: number;
  netProfit: number;
  totalOrders: number;
  lowStockCount: number;
}
