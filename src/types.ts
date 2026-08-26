export type ProductId = 'local_chicken' | 'white_chicken' | string;

export type PaymentMethod = 'cash' | 'phonepe' | 'split' | 'due' | 'bank';

export interface ProductConfig {
  id: ProductId;
  nameEn: string;
  nameBn: string;
  category: string;
  unitType?: 'kg' | 'piece' | 'both';
  defaultCostPrice: number; // buy price per kg
  defaultSellPrice: number; // sell price per kg
  accentColor: string;
  gradientClass: string;
  iconName: string;
  isCustom?: boolean;
}

export interface SupplierProfile {
  id: string;
  name: string;
  phone: string;
  companyOrFarm?: string;
  farmName?: string;
  address?: string;
  suppliedProducts?: string[]; // Product IDs
  totalPurchasesAmount?: number; // Total goods purchased
  totalPaidAmount?: number; // Total amount paid to supplier
  totalAdvanceGiven?: number; // Total advance money paid to supplier
  currentAdvanceBalance?: number; // Current remaining advance money deposit with supplier
  totalReturnCredits?: number; // Total cost of goods returned
  currentDueToSupplier?: number; // Balance payable to supplier
  totalSuppliedKg?: number; // Cumulative supplied weight in KG
  totalSuppliedPcs?: number; // Cumulative supplied pieces
  lastTransactionDate?: string;
  notes?: string;
  createdAt?: number;
  updatedAt?: number;
}

export type SupplierTransactionType = 'purchase' | 'payment' | 'advance_payment' | 'advance_adjustment' | 'return_credit';

export interface SupplierTransaction {
  id: string;
  supplierId: string;
  supplierName: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  type: SupplierTransactionType;
  productId?: ProductId;
  productName?: string;
  weightKg?: number;
  quantityPcs?: number;
  rate?: number;
  totalAmount: number; // Value of goods, payment, advance, or return credit
  paidAmount?: number;
  dueAmount?: number;
  advanceAmount?: number; // Amount given as advance
  advanceAdjustedAmount?: number; // Amount adjusted/deducted from supplier's advance deposit
  paymentMethod?: 'cash' | 'phonepe' | 'split' | 'bank' | 'due' | 'adjustment' | 'advance';
  cashAmount?: number;
  phonepeAmount?: number;
  bankAmount?: number;
  balanceAfter?: number; // Net due after transaction
  advanceBalanceAfter?: number; // Remaining advance after transaction
  notes?: string;
  receiptNo?: string;
  updatedAt?: number;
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
  quantityPcs?: number; // e.g. 2 pieces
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
  quantityPcs?: number; // e.g. 15 pieces
  costPricePerKg: number;
  totalCost: number;
  supplierId?: string;
  supplierName?: string;
  paidAmount?: number;
  dueAmount?: number;
  paymentMethod?: 'cash' | 'phonepe' | 'split' | 'due' | 'bank';
  cashPaid?: number;
  phonepePaid?: number;
  notes?: string;
}

export interface ReturnItem {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  productId: ProductId;
  weightKg: number;
  quantityPcs?: number; // e.g. 2 pieces
  refundRatePerKg: number;
  totalRefundAmount: number;
  supplierId?: string;
  supplierName?: string;
  deductFrom: 'phonepe' | 'cash' | 'split_auto' | 'supplier_credit'; // PhonePe, Cash, Smart Auto Split, or Supplier Account Credit
  phonepeDeducted?: number; // Amount deducted from PhonePe
  cashDeducted?: number; // Amount deducted from Cash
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
  openingQuantityPcs?: number; // quantity/Number of Murgi (মুরগির সংখ্যা)
  supplierId?: string; // Selected supplier ID
  supplierName?: string; // Selected or custom supplier name
  costPricePerKg: number; // cost rate for the day
  sellingPricePerKg: number; // selling rate for the day
  totalStockValue?: number; // dynamic opening/day stock value
  notes?: string;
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
  openingPcs?: number;
  supplierId?: string;
  supplierName?: string;
  restockedKg: number;
  restockedPcs?: number;
  totalInKg: number;
  totalInPcs?: number;
  soldKg: number;
  soldPcs?: number;
  returnedKg: number;
  returnedPcs?: number;
  currentStockKg: number;
  currentStockPcs?: number;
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
  // Dynamic requirement & return calculations
  totalOpeningValue?: number; // openingKg * costPricePerKg
  totalRestockCost?: number; // total restocks cost for this product
  totalGrossStockValue?: number; // (openingKg + restockedKg) * costPricePerKg
  totalReturnAmount?: number; // returned value
  netStockRequirementCost?: number; // totalGrossStockValue - totalReturnAmount
}

export interface SafetyStockThresholds {
  [productId: string]: number;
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
  canManageProducts?: boolean;
  canManageSuppliers?: boolean;
  canEditInventoryCost: boolean;
  canAddExpenses: boolean;
  canModifyPastLedgers: boolean;
  canCollectDues: boolean;
  canExportPdf: boolean;
  canDeleteDayHistory?: boolean; // Permission to delete single daily record cards
  canDeleteCustomerLedger?: boolean; // Permission to delete customer profile / ledger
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
  allowStaffDeleteDayHistory: boolean; // Configurable in admin panel: allow staff/managers to delete day records
  allowStaffDeleteCustomerLedger: boolean; // Configurable in admin panel: allow staff/managers to delete customer ledger
  requirePinForRecordDeletion: boolean; // Require security PIN for deleting records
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

