

export interface Currency {
  code: string; // e.g., 'USD'
  symbol: string; // e.g., '$'
  name: string; // e.g., 'US Dollar'
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description?: string;
  stock: number;
  reorderPoint: number;
  price: number; // Price in base currency
  cost: number; // Cost in base currency
  supplierId: string;
  imageUrl: string;
  discount?: number; // Discount in percentage
  barcode?: string;
  taxable: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  purchaseHistory: Sale[];
  loyaltyPoints: number;
}

export interface Sale {
  id:string;
  customerId?: string;
  items: { 
    productId: string; 
    quantity: number; 
    price: number; // Final price per unit in transaction currency
    cost: number; // Cost per unit in base currency
    discountApplied?: number; // The discount percentage that was applied
  }[];
  subtotal: number; // in transaction currency
  taxAmount: number; // in transaction currency
  loyaltyDiscount?: number; // in transaction currency
  total: number; // in transaction currency
  profit: number; // In base currency
  date: Date;
  status: 'Paid' | 'Unpaid' | 'Partially Paid' | 'Draft' | 'Returned';
  amountPaid: number; // in transaction currency
  balanceDue: number; // in transaction currency
  originalSaleId?: string; // To link returns to original sale
  paymentMethod?: Payment['method'];
  pointsEarned?: number;
  currencyCode: string;
  exchangeRate: number; // e.g., if base is PKR and this is USD, rate is 278. 1 Base Unit = 278 TXN Unit.
}

export interface Payment {
  id: string;
  saleId: string;
  amount: number;
  date: Date;
  method: 'Cash' | 'Card' | 'Transfer';
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  items: { productId: string; quantity: number; cost: number }[]; // cost is in PO currency
  totalCost: number; // in PO currency
  status: 'Draft' | 'Ordered' | 'Received' | 'Cancelled';
  orderDate: Date;
  receivedDate?: Date;
  currencyCode: string;
  exchangeRate: number;
}

export enum UserRole {
  Admin = 'Admin',
  Sales = 'Sales',
  Inventory = 'Inventory',
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatarUrl: string;
  email: string;
}

export type ViewType = 'dashboard' | 'inventory' | 'sales' | 'customers' | 'reports' | 'users' | 'transactions' | 'procurement' | 'settings' | 'customerDetail' | 'supplierDetail' | 'stockHistory' | 'expenses' | 'productDetail' | 'accounts' | 'billing';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface Settings {
  shopName: string;
  shopAddress: string;
  bankBalance: number; // Always in base currency
  taxRate: number; // Default tax rate in percentage
  loyaltyEnabled: boolean;
  rupeesPerPoint: number; // How many units of base currency to earn 1 point
  pointValue: number; // The value of 1 point in base currency
  plan: 'trial' | 'pro';
  baseCurrencyCode: string;
  currencies: Currency[];
  exchangeRates: { [currencyCode: string]: number };
}

export interface StockAdjustment {
  id: string;
  productId: string;
  date: Date;
  quantityChange: number; // positive for increase, negative for decrease
  reason: 'Sale' | 'Purchase Order' | 'Manual Adjustment' | 'Sale Deletion' | 'Sale Return';
  notes?: string;
  referenceId?: string; // saleId, poId, etc.
}

export interface Expense {
    id: string;
    date: Date;
    category: string;
    amount: number; // In expense currency
    description?: string;
    currencyCode: string;
    exchangeRate: number;
}

export interface Notification {
  id: string;
  type: 'low_stock' | 'overdue_invoice';
  message: string;
  date: Date;
  referenceId: string; // productId or saleId
  read: boolean;
}

export interface ForecastDataPoint {
  date: string; // e.g., "2023-11-01"
  predictedRevenue: number;
}

export interface ReplenishmentSuggestion {
  productId: string;
  productName: string;
  currentStock: number;
  suggestedQuantity: number;
  reason: string;
}

export interface CapitalAdjustment {
  id: string;
  date: Date;
  type: 'Injection' | 'Withdrawal';
  amount: number; // in base currency
  description?: string;
}

export interface LoyaltyAdjustment {
  id: string;
  customerId: string;
  date: Date;
  pointsChange: number; // positive for earned, negative for redeemed
  reason: 'Sale Earned' | 'Sale Redeemed' | 'Manual Adjustment';
  referenceId?: string; // saleId
  // FIX: Add optional 'notes' property to allow for descriptive text in adjustments.
  notes?: string;
}

// FIX: Define explicit object types to prevent "Spread types may only be created from object types" error with complex utility types.
// FIX: Converted to interfaces with `extends` to make the object shape clearer to TypeScript and resolve spread operator errors.
export interface ProductToAdd {
    name: string;
    category: string;
    description?: string;
    stock: number;
    reorderPoint: number;
    price: number;
    cost: number;
    supplierId: string;
    imageUrl: string;
    discount?: number;
    barcode?: string;
    taxable?: boolean;
}
export interface ProductToUpsert extends ProductToAdd {
    id?: string;
}
export interface CustomerToAdd {
    name: string;
    email?: string;
    phone?: string;
}
export interface CustomerToUpsert extends CustomerToAdd {
    id?: string;
}
// FIX: Add UserToAdd, SupplierToAdd, PurchaseOrderToAdd, ExpenseToAdd, CapitalAdjustmentToAdd interfaces
export interface UserToAdd {
    name: string;
    email: string;
    role: UserRole;
    avatarUrl: string;
    password?: string;
}
export interface SupplierToAdd {
    name: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
}
export interface PurchaseOrderToAdd {
    supplierId: string;
    items: { productId: string; quantity: number; cost: number }[]; // cost is in PO currency
    totalCost: number; // cost is in PO currency
    currencyCode: string;
    exchangeRate: number;
}
export interface ExpenseToAdd {
    category: string;
    amount: number; // amount is in expense currency
    description?: string;
    currencyCode: string;
    exchangeRate: number;
}
export interface CapitalAdjustmentToAdd {
    type: 'Injection' | 'Withdrawal';
    amount: number;
    description?: string;
}
