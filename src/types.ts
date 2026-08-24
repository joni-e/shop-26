export type ProductId = 'local_chicken' | 'white_chicken';

export type PaymentMethod = 'cash' | 'phonepe' | 'split';

export interface ProductConfig {
  id: ProductId;
  nameEn: string;
  nameBn: string;
  category: string;
  defaultCostPrice: number; // buy price per kg
  defaultSellPrice: number; // sell price per kg
  accentColor: string;
  gradientClass: string;
  iconName: string;
}

export interface DuePaymentItem {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone?: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  amount: number; // amount paid towards due
  previousDue: number;
  remainingDue: number;
  paymentMethod: 'cash' | 'phonepe';
  notes?: string;
  receiptNo?: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  phone: string;
  address?: string;
  notes?: string;
  totalDue?: number;
  totalPurchases?: number;
  lastPurchaseDate?: string;
}

export interface SaleItem {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  productId: ProductId;
  productNameEn: string;
  productNameBn: string;
  weightKg: number; // e.g. 1.75
  pricePerKg: number; // rate applied
  totalAmount: number; // Weight * pricePerKg (calculated, read-only)
  discount: number; // discount granted
  payableAmount: number; // totalAmount - discount
  paidAmount: number;
  dueAmount: number; // outstanding balance
  adjustmentType?: 'due' | 'discount' | 'none';
  paymentMethod: PaymentMethod;
  cashAmount?: number;
  phonepeAmount?: number;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  notes?: string;
}

export interface RestockItem {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  productId: ProductId;
  weightKg: number;
  costPricePerKg: number;
  totalCost: number;
  supplierName?: string;
  notes?: string;
}

export interface ReturnItem {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  productId: ProductId;
  weightKg: number;
  refundRatePerKg: number;
  totalRefundAmount: number;
  deductFrom: 'phonepe' | 'cash'; // White chicken deduction from PhonePe option
  customerName?: string;
  reason?: string;
}

export type ExpenseCategory =
  | 'electricity'
  | 'transport'
  | 'labor'
  | 'packaging'
  | 'ice'
  | 'food'
  | 'maintenance'
  | 'rent'
  | 'other';

export interface ExpenseItem {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paymentMethod: 'cash' | 'phonepe';
  notes?: string;
  receiptNo?: string;
  vendorName?: string;
}

export interface ProductDayStock {
  productId: ProductId;
  openingStockKg: number;
  costPricePerKg: number; // cost rate for the day
  sellingPricePerKg: number; // selling rate for the day
}

export interface DayRecord {
  date: string; // YYYY-MM-DD
  stocks: Record<ProductId, ProductDayStock>;
  sales: SaleItem[];
  restocks: RestockItem[];
  returns: ReturnItem[];
  duePayments?: DuePaymentItem[];
  expenses?: ExpenseItem[];
  dailyExpenses?: { id: string; title: string; amount: number; category: string }[];
  notes?: string;
  isClosed?: boolean;
}

export type AppTheme = 
  | 'emerald' 
  | 'sunset' 
  | 'royal' 
  | 'crimson' 
  | 'ocean' 
  | 'obsidian';

export interface ThemeConfig {
  id: AppTheme;
  name: string;
  nameBn: string;
  gradientBg: string;
  primaryBg: string;
  primaryText: string;
  borderAccent: string;
  cardBg: string;
  badgeBg: string;
  buttonGradient: string;
  activeNav: string;
}

export interface FilterOptions {
  searchQuery: string;
  productId?: ProductId | 'all';
  paymentMethod?: PaymentMethod | 'all';
  startDate?: string;
  endDate?: string;
  sortBy?: 'time_desc' | 'time_asc' | 'amount_desc' | 'weight_desc';
}

export interface StockSummary {
  productId: ProductId;
  nameEn: string;
  nameBn: string;
  openingKg: number;
  restockedKg: number;
  totalInKg: number;
  soldKg: number;
  returnedKg: number;
  currentStockKg: number;
  costPricePerKg: number;
  sellingPricePerKg: number;
  totalSalesAmount: number;
  totalDiscount: number;
  totalDue: number;
  cashReceived: number;
  phonepeReceived: number;
  phonepeDeductedReturns: number;
  cashDeductedReturns: number;
  netPhonepeAmount: number;
  netCashAmount: number;
  costOfSoldGoods: number;
  estimatedProfit: number;
}

export interface SafetyStockThresholds {
  local_chicken: number; // minimum safety kg
  white_chicken: number; // minimum safety kg
}

export interface LowStockAlertItem {
  productId: ProductId;
  productNameEn: string;
  productNameBn: string;
  currentStockKg: number;
  thresholdKg: number;
  shortageKg: number;
  isLow: boolean;
  isCritical: boolean; // e.g. <= 50% of threshold or <= 0
}

export type UserRole = 'super_admin' | 'manager' | 'cashier';

export interface UserPermissions {
  canDeleteAllData: boolean;
  canModifyRules: boolean;
  canManageUsers: boolean;
  canEditInventoryCost: boolean;
  canAddExpenses: boolean;
  canModifyPastLedgers: boolean;
  canCollectDues: boolean;
  canExportPdf: boolean;
}

export interface UserAccount {
  id: string;
  username: string; // e.g. "superadmin", "manager_sourav"
  name: string; // e.g. "সৌরভ সাহা (সুপার অ্যাডমিন)"
  email: string;
  phone?: string;
  role: UserRole;
  pin: string; // 4 or 6 digit PIN for quick POS access / passport
  password: string; // Login passport / password
  status: 'active' | 'suspended';
  permissions: UserPermissions;
  createdAt: number;
  lastLoginAt?: number;
  avatarColor?: string;
}

export interface ShopSecurityRules {
  id: string; // 'default_rules'
  shopNameBn: string;
  shopNameEn: string;
  shopTaglineBn: string;
  shopTaglineEn: string;
  allowStaffQuickSales: boolean;
  requirePinForDueCollection: boolean;
  requireAdminForPastDayEdit: boolean;
  requireSuperAdminForDataWipe: boolean;
  autoSyncIntervalMinutes: number; // 2 minutes
  allowDiscountUpto: number; // max discount in Tk
  allowNegativeStockWarning: boolean;
  emergencyLockdown: boolean;
  lastUpdated: number;
  updatedBy: string;
}

export interface FirebaseSyncState {
  isSyncing: boolean;
  lastSyncTimestamp: number | null;
  nextAutoSyncSeconds: number; // Countdown for the 1-time 2-minute post-login backup
  syncError: string | null;
  isCloudConnected: boolean;
  syncedRecordsCount: number;
  syncedClientsCount: number;
  autoSyncEnabled: boolean;
  hasRunPostLoginBackup: boolean; // True once the 1-time 2-minute backup has completed
  backupStatus: 'idle' | 'countdown' | 'syncing' | 'completed' | 'error';
}

