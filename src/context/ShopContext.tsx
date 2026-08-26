import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import {
  DayRecord,
  ProductConfig,
  ProductId,
  SaleItem,
  RestockItem,
  ReturnItem,
  AppTheme,
  ProductDayStock,
  ClientProfile,
  DuePaymentItem,
  SafetyStockThresholds,
  LowStockAlertItem,
  ExpenseItem,
  ExpenseCategory,
  SupplierProfile,
  SupplierTransaction,
} from '../types';
import {
  DEFAULT_PRODUCTS,
  THEMES,
  getTodayDateString,
  loadStoredDayRecords,
  saveStoredDayRecords,
  loadStoredTheme,
  saveStoredTheme,
  loadStoredSoundSetting,
  saveStoredSoundSetting,
  loadStoredClients,
  saveStoredClients,
  createDefaultDayRecord,
  loadStoredSafetyThresholds,
  saveStoredSafetyThresholds,
  DEFAULT_SAFETY_THRESHOLDS,
  loadStoredProducts,
  saveStoredProducts,
  loadStoredSuppliers,
  saveStoredSuppliers,
  loadStoredSupplierTransactions,
  saveStoredSupplierTransactions,
} from '../utils/storage';
import { sound } from '../utils/audio';
import { calculateDailySummary, DailyFinancialSummary } from '../utils/calculations';
import {
  idbSaveSuppliers,
  idbSaveSupplierTransactions,
  idbSaveDayRecords,
  idbSaveClients,
  idbLoadSuppliers,
  idbLoadSupplierTransactions,
  idbLoadDayRecords,
  idbLoadClients,
} from '../utils/indexedDB';
import {
  createBackupPackage,
  downloadBackupJsonFile,
  validateBackupPackage,
  BackupPackage,
} from '../utils/backupSystem';

interface ShopContextType {
  // State
  records: Record<string, DayRecord>;
  currentDate: string;
  theme: AppTheme;
  soundEnabled: boolean;
  language: 'bn' | 'en';
  activeTab: 'daily' | 'inventory' | 'suppliers' | 'dashboard' | 'history';
  products: ProductConfig[];
  clients: ClientProfile[];
  suppliers: SupplierProfile[];
  supplierTransactions: SupplierTransaction[];

  // Current Day Derived Data
  currentDayRecord: DayRecord;
  currentDaySummary: DailyFinancialSummary;
  availableDates: string[];

  // Quick Sale Modal State
  isQuickSaleOpen: boolean;
  selectedProductForSale: ProductId | null;
  saleToEdit: SaleItem | null;

  // Restock & Return Modals
  isRestockOpen: boolean;
  selectedProductForRestock: ProductId | null;
  isReturnOpen: boolean;
  selectedProductForReturn: ProductId | null;
  isReceiptOpen: boolean;
  activeReceiptSale: SaleItem | null;

  // Due Collection & Client Modals
  isCollectDueOpen: boolean;
  selectedClientForDue: ClientProfile | null;
  isClientModalOpen: boolean;
  clientToEdit: ClientProfile | null;
  isClientHistoryOpen: boolean;
  selectedClientForHistory: ClientProfile | null;
  isPosReportOpen: boolean;
  activeDueReceipt: DuePaymentItem | null;
  isDueReceiptOpen: boolean;

  // Supplier Modals State
  isSupplierModalOpen: boolean;
  supplierToEdit: SupplierProfile | null;
  openAddSupplier: () => void;
  openEditSupplier: (supplier: SupplierProfile) => void;
  closeSupplierModal: () => void;
  isSupplierLedgerOpen: boolean;
  selectedSupplierForLedger: SupplierProfile | null;
  openSupplierLedger: (supplier: SupplierProfile) => void;
  closeSupplierLedger: () => void;
  isSupplierPaymentOpen: boolean;
  selectedSupplierForPayment: SupplierProfile | null;
  openSupplierPayment: (supplier: SupplierProfile) => void;
  closeSupplierPayment: () => void;
  isSupplierAdvanceOpen: boolean;
  selectedSupplierForAdvance: SupplierProfile | null;
  openSupplierAdvance: (supplier: SupplierProfile) => void;
  closeSupplierAdvance: () => void;

  // Product Modals State
  isProductModalOpen: boolean;
  productToEdit: ProductConfig | null;
  openAddProduct: () => void;
  openEditProduct: (product: ProductConfig) => void;
  closeProductModal: () => void;

  // Actions
  setCurrentDate: (date: string) => void;
  setTheme: (theme: AppTheme) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setLanguage: (lang: 'bn' | 'en') => void;
  setActiveTab: (tab: 'daily' | 'inventory' | 'suppliers' | 'dashboard' | 'history') => void;

  // Modals controllers
  openQuickSale: (productId?: ProductId) => void;
  closeQuickSale: () => void;
  openEditSale: (sale: SaleItem) => void;
  openRestock: (productId?: ProductId) => void;
  closeRestock: () => void;
  openReturn: (productId?: ProductId) => void;
  closeReturn: () => void;
  openReceipt: (sale: SaleItem) => void;
  closeReceipt: () => void;

  // Due & Client Modal Controllers
  openCollectDue: (client?: ClientProfile) => void;
  closeCollectDue: () => void;
  openAddClient: () => void;
  openEditClient: (client: ClientProfile) => void;
  closeClientModal: () => void;
  openClientHistory: (client: ClientProfile) => void;
  closeClientHistory: () => void;
  openPosReport: () => void;
  closePosReport: () => void;
  openDueReceipt: (payment: DuePaymentItem) => void;
  closeDueReceipt: () => void;

  // Products CRUD Operations
  saveProduct: (productData: Omit<ProductConfig, 'id'> & { id?: string }) => ProductConfig;
  deleteProduct: (productId: string) => { success: boolean; message: string };
  saveProductConfig: (productData: Omit<ProductConfig, 'id'> & { id?: string }) => ProductConfig;
  deleteProductConfig: (productId: string) => { success: boolean; message: string };

  // Supplier CRUD Operations & Transactions
  saveSupplierProfile: (supplierData: Omit<SupplierProfile, 'id'> & { id?: string }) => SupplierProfile;
  deleteSupplierProfile: (supplierId: string) => { success: boolean; message: string };
  recordSupplierPayment: (paymentData: {
    supplierId: string;
    amount: number;
    paymentMethod: 'cash' | 'phonepe' | 'bank' | 'advance';
    notes?: string;
    date?: string;
  }) => SupplierTransaction;
  recordSupplierAdvance: (advanceData: {
    supplierId: string;
    amount: number;
    paymentMethod: 'cash' | 'phonepe' | 'bank';
    notes?: string;
    date?: string;
  }) => SupplierTransaction;
  deleteSupplierTransaction: (txId: string) => void;

  // Client Directory Operations
  saveClientProfile: (client: Omit<ClientProfile, 'id'> & { id?: string }) => ClientProfile;
  deleteClientProfile: (clientId: string) => void;

  // Core Business Operations
  recordDuePayment: (paymentData: {
    clientId: string;
    amount: number;
    paymentMethod: 'cash' | 'phonepe';
    notes?: string;
    date?: string;
  }) => DuePaymentItem;
  deleteDuePayment: (paymentId: string, date: string) => void;
  saveSale: (saleData: Omit<SaleItem, 'id' | 'timestamp' | 'date'> & { id?: string }) => void;
  deleteSale: (saleId: string) => void;
  saveRestock: (restockData: Omit<RestockItem, 'id' | 'timestamp' | 'date'>) => void;
  deleteRestock: (restockId: string) => void;
  saveReturn: (returnData: Omit<ReturnItem, 'id' | 'timestamp' | 'date'>) => void;
  deleteReturn: (returnId: string) => void;
  updateDayStockConfig: (productId: ProductId, data: Partial<ProductDayStock>) => void;
  deleteDayRecord: (date: string) => { success: boolean; message: string };
  resetAllDataToDefault: () => void;
  wipeAllShopDataLocally: () => void;
  deleteDummyData: () => { success: boolean; message: string };
  importBackupData: (data: Record<string, DayRecord>) => boolean;
  exportLocalBackup: (exportedBy?: string) => void;
  restoreLocalBackupPackage: (backupPackage: BackupPackage) => { success: boolean; message: string };

  // Daily Expenses Modals & Operations
  isExpenseModalOpen: boolean;
  expenseToEdit: ExpenseItem | null;
  openAddExpense: () => void;
  openEditExpense: (expense: ExpenseItem) => void;
  closeExpenseModal: () => void;
  saveExpense: (expenseData: Omit<ExpenseItem, 'id' | 'timestamp' | 'date'> & { id?: string }) => void;
  deleteExpense: (expenseId: string) => void;

  // Configurable Safety Stock & Low Inventory Alerts
  safetyThresholds: SafetyStockThresholds;
  setSafetyThresholds: (thresholds: SafetyStockThresholds) => void;
  updateSafetyThreshold: (productId: ProductId, thresholdKg: number) => void;
  resetSafetyThresholds: () => void;
  lowStockAlerts: LowStockAlertItem[];
  hasLowStockAlert: boolean;
  isSafetyThresholdModalOpen: boolean;
  openSafetyThresholdModal: () => void;
  closeSafetyThresholdModal: () => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<ProductConfig[]>(() => loadStoredProducts());
  const [records, setRecords] = useState<Record<string, DayRecord>>(() => loadStoredDayRecords());
  const [clients, setClients] = useState<ClientProfile[]>(() => loadStoredClients());
  const [suppliers, setSuppliers] = useState<SupplierProfile[]>(() => loadStoredSuppliers());
  const [supplierTransactions, setSupplierTransactions] = useState<SupplierTransaction[]>(() => loadStoredSupplierTransactions());
  const [currentDate, setCurrentDateState] = useState<string>(() => getTodayDateString());
  const [theme, setThemeState] = useState<AppTheme>(() => loadStoredTheme());
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => loadStoredSoundSetting());
  const [language, setLanguageState] = useState<'bn' | 'en'>('bn');
  const [activeTab, setActiveTab] = useState<'daily' | 'inventory' | 'suppliers' | 'dashboard' | 'history'>('daily');

  // Configurable Safety Stock Thresholds
  const [safetyThresholds, setSafetyThresholdsState] = useState<SafetyStockThresholds>(() => loadStoredSafetyThresholds());
  const [isSafetyThresholdModalOpen, setIsSafetyThresholdModalOpen] = useState(false);

  // Modals state
  const [isQuickSaleOpen, setIsQuickSaleOpen] = useState(false);
  const [selectedProductForSale, setSelectedProductForSale] = useState<ProductId | null>(null);
  const [saleToEdit, setSaleToEdit] = useState<SaleItem | null>(null);

  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [selectedProductForRestock, setSelectedProductForRestock] = useState<ProductId | null>(null);

  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [selectedProductForReturn, setSelectedProductForReturn] = useState<ProductId | null>(null);

  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [activeReceiptSale, setActiveReceiptSale] = useState<SaleItem | null>(null);

  // Due Collection & Client Modals
  const [isCollectDueOpen, setIsCollectDueOpen] = useState(false);
  const [selectedClientForDue, setSelectedClientForDue] = useState<ClientProfile | null>(null);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<ClientProfile | null>(null);
  const [isClientHistoryOpen, setIsClientHistoryOpen] = useState(false);
  const [selectedClientForHistory, setSelectedClientForHistory] = useState<ClientProfile | null>(null);
  const [isPosReportOpen, setIsPosReportOpen] = useState(false);
  const [activeDueReceipt, setActiveDueReceipt] = useState<DuePaymentItem | null>(null);
  const [isDueReceiptOpen, setIsDueReceiptOpen] = useState(false);

  // Daily Expenses State & Modal
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<ExpenseItem | null>(null);

  // Supplier Modals State
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [supplierToEdit, setSupplierToEdit] = useState<SupplierProfile | null>(null);
  const [isSupplierLedgerOpen, setIsSupplierLedgerOpen] = useState(false);
  const [selectedSupplierForLedger, setSelectedSupplierForLedger] = useState<SupplierProfile | null>(null);
  const [isSupplierPaymentOpen, setIsSupplierPaymentOpen] = useState(false);
  const [selectedSupplierForPayment, setSelectedSupplierForPayment] = useState<SupplierProfile | null>(null);
  const [isSupplierAdvanceOpen, setIsSupplierAdvanceOpen] = useState(false);
  const [selectedSupplierForAdvance, setSelectedSupplierForAdvance] = useState<SupplierProfile | null>(null);

  // Product Modals State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<ProductConfig | null>(null);

  // Sync state to storage & IndexedDB
  useEffect(() => {
    saveStoredProducts(products);
  }, [products]);

  useEffect(() => {
    saveStoredDayRecords(records);
    idbSaveDayRecords(records).catch((err) => console.warn('IDB day records sync', err));
  }, [records]);

  useEffect(() => {
    saveStoredClients(clients);
    idbSaveClients(clients).catch((err) => console.warn('IDB clients sync', err));
  }, [clients]);

  useEffect(() => {
    saveStoredSuppliers(suppliers);
    idbSaveSuppliers(suppliers).catch((err) => console.warn('IDB suppliers sync', err));
  }, [suppliers]);

  useEffect(() => {
    saveStoredSupplierTransactions(supplierTransactions);
    idbSaveSupplierTransactions(supplierTransactions).catch((err) => console.warn('IDB transactions sync', err));
  }, [supplierTransactions]);

  // Expose live state to Firebase 2-minute sync worker
  useEffect(() => {
    (window as any).__getSahaShopDataForSync = () => ({
      records,
      clients,
      suppliers,
      supplierTransactions,
      products,
      safetyThresholds,
    });
  }, [records, clients, suppliers, supplierTransactions, products, safetyThresholds]);

  useEffect(() => {
    saveStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    sound.setSoundEnabled(soundEnabled);
    saveStoredSoundSetting(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    saveStoredSafetyThresholds(safetyThresholds);
  }, [safetyThresholds]);

  const setSafetyThresholds = (thresholds: SafetyStockThresholds) => {
    setSafetyThresholdsState(thresholds);
    saveStoredSafetyThresholds(thresholds);
  };

  const updateSafetyThreshold = (productId: ProductId, thresholdKg: number) => {
    setSafetyThresholdsState((prev) => {
      const updated = {
        ...prev,
        [productId]: Math.max(0.5, thresholdKg),
      };
      saveStoredSafetyThresholds(updated);
      return updated;
    });
  };

  const resetSafetyThresholds = () => {
    setSafetyThresholdsState(DEFAULT_SAFETY_THRESHOLDS);
    saveStoredSafetyThresholds(DEFAULT_SAFETY_THRESHOLDS);
  };

  const openSafetyThresholdModal = () => {
    sound.playClick();
    setIsSafetyThresholdModalOpen(true);
  };

  const closeSafetyThresholdModal = () => {
    setIsSafetyThresholdModalOpen(false);
  };

  const setCurrentDate = (date: string) => {
    sound.playClick();
    setCurrentDateState(date);
  };

  const setTheme = (t: AppTheme) => {
    sound.playClick();
    setThemeState(t);
  };

  const setSoundEnabled = (enabled: boolean) => {
    setSoundEnabledState(enabled);
    if (enabled) {
      sound.setSoundEnabled(true);
      sound.playClick();
    }
  };

  const setLanguage = (l: 'bn' | 'en') => {
    sound.playClick();
    setLanguageState(l);
  };

  // Ensure current day record exists
  const currentDayRecord = useMemo(() => {
    if (records[currentDate]) {
      return records[currentDate];
    }
    return createDefaultDayRecord(currentDate, products);
  }, [records, currentDate, products]);

  const currentDaySummary = useMemo(() => {
    return calculateDailySummary(currentDayRecord, products);
  }, [currentDayRecord, products]);

  // Automated safety threshold checks & inventory flags
  const lowStockAlerts = useMemo<LowStockAlertItem[]>(() => {
    return products.map((prod) => {
      const stock = currentDaySummary.stocks[prod.id];
      const threshold = safetyThresholds[prod.id] || (prod.id === 'white_chicken' ? 25 : 10);
      const current = stock ? stock.currentStockKg : 0;
      return {
        productId: prod.id,
        productNameEn: prod.nameEn,
        productNameBn: prod.nameBn,
        currentStockKg: current,
        thresholdKg: threshold,
        shortageKg: Math.max(0, threshold - current),
        isLow: current <= threshold,
        isCritical: current <= threshold * 0.5 || current <= 0,
      };
    });
  }, [currentDaySummary, safetyThresholds, products]);

  const hasLowStockAlert = useMemo(() => {
    return lowStockAlerts.some((alert) => alert.isLow);
  }, [lowStockAlerts]);

  const availableDates = useMemo(() => {
    const keys = Object.keys(records);
    if (!keys.includes(currentDate)) {
      keys.push(currentDate);
    }
    return keys.sort().reverse();
  }, [records, currentDate]);

  // Products CRUD
  const saveProduct = (productData: Omit<ProductConfig, 'id'> & { id?: string }): ProductConfig => {
    let saved: ProductConfig;
    sound.playSuccess();
    setProducts((prev) => {
      if (productData.id) {
        const idx = prev.findIndex((p) => p.id === productData.id);
        if (idx !== -1) {
          saved = { ...prev[idx], ...productData, id: productData.id };
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
      }
      const newId = productData.id || `custom_prod_${Date.now()}`;
      saved = {
        ...productData,
        id: newId,
        isCustom: true,
        category: productData.category || 'Special Poultry',
        accentColor: productData.accentColor || '#f59e0b',
        gradientClass: productData.gradientClass || 'from-amber-500 to-orange-600',
        iconName: productData.iconName || 'Crown',
      };
      return [...prev, saved];
    });
    closeProductModal();
    return saved!;
  };

  const deleteProduct = (productId: string): { success: boolean; message: string } => {
    if (productId === 'local_chicken' || productId === 'white_chicken') {
      return { success: false, message: 'প্রধান মূল আইটেম ডিলিট করা সম্ভব নয়।' };
    }
    sound.playDelete();
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    return { success: true, message: 'পণ্যটি সফলভাবে মুছে ফেলা হয়েছে।' };
  };

  // Suppliers CRUD & Transactions
  const saveSupplierProfile = (supplierData: Omit<SupplierProfile, 'id'> & { id?: string }): SupplierProfile => {
    let saved: SupplierProfile;
    sound.playSuccess();
    setSuppliers((prev) => {
      if (supplierData.id) {
        const idx = prev.findIndex((s) => s.id === supplierData.id);
        if (idx !== -1) {
          saved = {
            ...prev[idx],
            ...supplierData,
            id: supplierData.id,
            currentAdvanceBalance: supplierData.currentAdvanceBalance !== undefined ? supplierData.currentAdvanceBalance : (prev[idx].currentAdvanceBalance || 0),
            totalAdvanceGiven: supplierData.totalAdvanceGiven !== undefined ? supplierData.totalAdvanceGiven : (prev[idx].totalAdvanceGiven || 0),
            updatedAt: Date.now(),
          };
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
      }
      saved = {
        ...supplierData,
        id: supplierData.id || `supp_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        totalPurchasesAmount: supplierData.totalPurchasesAmount || 0,
        totalPaidAmount: supplierData.totalPaidAmount || 0,
        totalAdvanceGiven: supplierData.totalAdvanceGiven || 0,
        currentAdvanceBalance: supplierData.currentAdvanceBalance || 0,
        totalReturnCredits: supplierData.totalReturnCredits || 0,
        currentDueToSupplier: supplierData.currentDueToSupplier || 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      return [saved, ...prev];
    });
    closeSupplierModal();
    return saved!;
  };

  const deleteSupplierProfile = (supplierId: string): { success: boolean; message: string } => {
    sound.playDelete();
    setSuppliers((prev) => prev.filter((s) => s.id !== supplierId));
    return { success: true, message: 'সাপ্লায়ার সফলভাবে ডিলিট করা হয়েছে।' };
  };

  const recordSupplierPayment = (paymentData: {
    supplierId: string;
    amount: number;
    paymentMethod: 'cash' | 'phonepe' | 'bank' | 'advance';
    notes?: string;
    date?: string;
  }): SupplierTransaction => {
    const date = paymentData.date || currentDate;
    const now = Date.now();
    const supplier = suppliers.find((s) => s.id === paymentData.supplierId);
    const supplierName = supplier ? supplier.name : 'সাপ্লায়ার';
    const currentDue = supplier?.currentDueToSupplier || 0;
    const currentAdv = supplier?.currentAdvanceBalance || 0;
    const newDue = Math.max(0, currentDue - paymentData.amount);

    let newAdv = currentAdv;
    if (paymentData.paymentMethod === 'advance') {
      newAdv = Math.max(0, currentAdv - paymentData.amount);
    }

    const newTx: SupplierTransaction = {
      id: `supp_pay_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
      supplierId: paymentData.supplierId,
      supplierName,
      date,
      timestamp: now,
      type: paymentData.paymentMethod === 'advance' ? 'advance_adjustment' : 'payment',
      totalAmount: paymentData.amount,
      paidAmount: paymentData.amount,
      advanceAdjustedAmount: paymentData.paymentMethod === 'advance' ? paymentData.amount : 0,
      paymentMethod: paymentData.paymentMethod,
      cashAmount: paymentData.paymentMethod === 'cash' ? paymentData.amount : 0,
      phonepeAmount: paymentData.paymentMethod === 'phonepe' ? paymentData.amount : 0,
      bankAmount: paymentData.paymentMethod === 'bank' ? paymentData.amount : 0,
      balanceAfter: newDue,
      advanceBalanceAfter: newAdv,
      notes: paymentData.notes || (paymentData.paymentMethod === 'advance' ? 'অগ্রিম ব্যালেন্স থেকে বকেয়া সমন্বয়' : `বকেয়া পরিশোধ - ${paymentData.paymentMethod.toUpperCase()}`),
      receiptNo: `SUPP-PAY-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
      updatedAt: now,
    };

    setSuppliers((prev) =>
      prev.map((s) => {
        if (s.id === paymentData.supplierId) {
          return {
            ...s,
            totalPaidAmount: (s.totalPaidAmount || 0) + paymentData.amount,
            currentDueToSupplier: newDue,
            currentAdvanceBalance: newAdv,
            lastTransactionDate: date,
            updatedAt: now,
          };
        }
        return s;
      })
    );

    setSupplierTransactions((prev) => [newTx, ...prev]);
    sound.playCashRegister();
    closeSupplierPayment();
    return newTx;
  };

  const recordSupplierAdvance = (advanceData: {
    supplierId: string;
    amount: number;
    paymentMethod: 'cash' | 'phonepe' | 'bank';
    notes?: string;
    date?: string;
  }): SupplierTransaction => {
    const date = advanceData.date || currentDate;
    const now = Date.now();
    const supplier = suppliers.find((s) => s.id === advanceData.supplierId);
    const supplierName = supplier ? supplier.name : 'সাপ্লায়ার';
    const currentAdv = supplier?.currentAdvanceBalance || 0;
    const currentDue = supplier?.currentDueToSupplier || 0;
    const newAdv = currentAdv + advanceData.amount;

    const newTx: SupplierTransaction = {
      id: `supp_adv_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
      supplierId: advanceData.supplierId,
      supplierName,
      date,
      timestamp: now,
      type: 'advance_payment',
      totalAmount: advanceData.amount,
      paidAmount: advanceData.amount,
      advanceAmount: advanceData.amount,
      paymentMethod: advanceData.paymentMethod,
      cashAmount: advanceData.paymentMethod === 'cash' ? advanceData.amount : 0,
      phonepeAmount: advanceData.paymentMethod === 'phonepe' ? advanceData.amount : 0,
      bankAmount: advanceData.paymentMethod === 'bank' ? advanceData.amount : 0,
      balanceAfter: currentDue,
      advanceBalanceAfter: newAdv,
      notes: advanceData.notes || `সাপ্লায়ারকে অগ্রিম টাকা প্রদান - ${advanceData.paymentMethod.toUpperCase()}`,
      receiptNo: `SUPP-ADV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
      updatedAt: now,
    };

    setSuppliers((prev) =>
      prev.map((s) => {
        if (s.id === advanceData.supplierId) {
          return {
            ...s,
            totalAdvanceGiven: (s.totalAdvanceGiven || 0) + advanceData.amount,
            currentAdvanceBalance: newAdv,
            lastTransactionDate: date,
            updatedAt: now,
          };
        }
        return s;
      })
    );

    setSupplierTransactions((prev) => [newTx, ...prev]);
    sound.playCashRegister();
    closeSupplierAdvance();
    return newTx;
  };

  const deleteSupplierTransaction = (txId: string) => {
    sound.playDelete();
    setSupplierTransactions((prev) => prev.filter((t) => t.id !== txId));
  };

  // Product Modals
  const openAddProduct = () => {
    sound.playClick();
    setProductToEdit(null);
    setIsProductModalOpen(true);
  };

  const openEditProduct = (prod: ProductConfig) => {
    sound.playClick();
    setProductToEdit(prod);
    setIsProductModalOpen(true);
  };

  const closeProductModal = () => {
    setIsProductModalOpen(false);
    setProductToEdit(null);
  };

  // Supplier Modals
  const openAddSupplier = () => {
    sound.playClick();
    setSupplierToEdit(null);
    setIsSupplierModalOpen(true);
  };

  const openEditSupplier = (supplier: SupplierProfile) => {
    sound.playClick();
    setSupplierToEdit(supplier);
    setIsSupplierModalOpen(true);
  };

  const closeSupplierModal = () => {
    setIsSupplierModalOpen(false);
    setSupplierToEdit(null);
  };

  const openSupplierLedger = (supplier: SupplierProfile) => {
    sound.playClick();
    setSelectedSupplierForLedger(supplier);
    setIsSupplierLedgerOpen(true);
  };

  const closeSupplierLedger = () => {
    setIsSupplierLedgerOpen(false);
    setSelectedSupplierForLedger(null);
  };

  const openSupplierPayment = (supplier: SupplierProfile) => {
    sound.playClick();
    setSelectedSupplierForPayment(supplier);
    setIsSupplierPaymentOpen(true);
  };

  const closeSupplierPayment = () => {
    setIsSupplierPaymentOpen(false);
    setSelectedSupplierForPayment(null);
  };

  const openSupplierAdvance = (supplier: SupplierProfile) => {
    sound.playClick();
    setSelectedSupplierForAdvance(supplier);
    setIsSupplierAdvanceOpen(true);
  };

  const closeSupplierAdvance = () => {
    setIsSupplierAdvanceOpen(false);
    setSelectedSupplierForAdvance(null);
  };

  // Modal actions
  const openQuickSale = (productId?: ProductId) => {
    sound.playClick();
    setSaleToEdit(null);
    setSelectedProductForSale(productId || null);
    setIsQuickSaleOpen(true);
  };

  const closeQuickSale = () => {
    setIsQuickSaleOpen(false);
    setSelectedProductForSale(null);
    setSaleToEdit(null);
  };

  const openEditSale = (sale: SaleItem) => {
    sound.playClick();
    setSaleToEdit(sale);
    setSelectedProductForSale(sale.productId);
    setIsQuickSaleOpen(true);
  };

  const openRestock = (productId?: ProductId) => {
    sound.playClick();
    setSelectedProductForRestock(productId || 'white_chicken');
    setIsRestockOpen(true);
  };

  const closeRestock = () => {
    setIsRestockOpen(false);
    setSelectedProductForRestock(null);
  };

  const openReturn = (productId?: ProductId) => {
    sound.playClick();
    setSelectedProductForReturn(productId || 'white_chicken');
    setIsReturnOpen(true);
  };

  const closeReturn = () => {
    setIsReturnOpen(false);
    setSelectedProductForReturn(null);
  };

  const openReceipt = (sale: SaleItem) => {
    sound.playClick();
    setActiveReceiptSale(sale);
    setIsReceiptOpen(true);
  };

  const closeReceipt = () => {
    setIsReceiptOpen(false);
    setActiveReceiptSale(null);
  };

  // Due & Client Modal Handlers
  const openCollectDue = (client?: ClientProfile) => {
    sound.playClick();
    setSelectedClientForDue(client || null);
    setIsCollectDueOpen(true);
  };

  const closeCollectDue = () => {
    setIsCollectDueOpen(false);
    setSelectedClientForDue(null);
  };

  const openAddClient = () => {
    sound.playClick();
    setClientToEdit(null);
    setIsClientModalOpen(true);
  };

  const openEditClient = (client: ClientProfile) => {
    sound.playClick();
    setClientToEdit(client);
    setIsClientModalOpen(true);
  };

  const closeClientModal = () => {
    setIsClientModalOpen(false);
    setClientToEdit(null);
  };

  const openClientHistory = (client: ClientProfile) => {
    sound.playClick();
    setSelectedClientForHistory(client);
    setIsClientHistoryOpen(true);
  };

  const closeClientHistory = () => {
    setIsClientHistoryOpen(false);
    setSelectedClientForHistory(null);
  };

  const openPosReport = () => {
    sound.playClick();
    setIsPosReportOpen(true);
  };

  const closePosReport = () => {
    setIsPosReportOpen(false);
  };

  const openAddExpense = () => {
    sound.playClick();
    setExpenseToEdit(null);
    setIsExpenseModalOpen(true);
  };

  const openEditExpense = (expense: ExpenseItem) => {
    sound.playClick();
    setExpenseToEdit(expense);
    setIsExpenseModalOpen(true);
  };

  const closeExpenseModal = () => {
    setIsExpenseModalOpen(false);
    setExpenseToEdit(null);
  };

  const openDueReceipt = (payment: DuePaymentItem) => {
    sound.playClick();
    setActiveDueReceipt(payment);
    setIsDueReceiptOpen(true);
  };

  const closeDueReceipt = () => {
    setIsDueReceiptOpen(false);
    setActiveDueReceipt(null);
  };

  const recordDuePayment = (paymentData: {
    clientId: string;
    amount: number;
    paymentMethod: 'cash' | 'phonepe';
    notes?: string;
    date?: string;
  }): DuePaymentItem => {
    const date = paymentData.date || currentDate;
    const now = Date.now();
    const client = clients.find((c) => c.id === paymentData.clientId);
    const clientName = client ? client.name : 'গ্রাহক';
    const clientPhone = client?.phone;
    const prevDue = client ? client.totalDue || 0 : 0;
    const remainingDue = Math.max(0, prevDue - paymentData.amount);

    const newPayment: DuePaymentItem = {
      id: `duepay_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
      clientId: paymentData.clientId,
      clientName,
      clientPhone,
      date,
      timestamp: now,
      amount: paymentData.amount,
      previousDue: prevDue,
      remainingDue,
      paymentMethod: paymentData.paymentMethod,
      notes: paymentData.notes,
      receiptNo: `DUE-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(
        Math.floor(1000 + Math.random() * 9000)
      )}`,
    };

    // Update client totalDue in storage
    setClients((prev) =>
      prev.map((c) => {
        if (c.id === paymentData.clientId) {
          return {
            ...c,
            totalDue: remainingDue,
          };
        }
        return c;
      })
    );

    // Record in day's records
    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date, products);
      const duePayments = day.duePayments ? [...day.duePayments] : [];
      duePayments.unshift(newPayment);
      return {
        ...prev,
        [date]: {
          ...day,
          duePayments,
        },
      };
    });

    sound.playCashRegister();
    closeCollectDue();
    openDueReceipt(newPayment);
    return newPayment;
  };

  const deleteDuePayment = (paymentId: string, date: string) => {
    sound.playDelete();
    setRecords((prev) => {
      if (!prev[date]) return prev;
      const targetPayment = prev[date].duePayments?.find((p) => p.id === paymentId);
      if (targetPayment) {
        // Restore client's due balance
        setClients((prevClients) =>
          prevClients.map((c) => {
            if (c.id === targetPayment.clientId) {
              return {
                ...c,
                totalDue: (c.totalDue || 0) + targetPayment.amount,
              };
            }
            return c;
          })
        );
      }

      return {
        ...prev,
        [date]: {
          ...prev[date],
          duePayments: prev[date].duePayments?.filter((p) => p.id !== paymentId) || [],
        },
      };
    });
  };

  const saveClientProfile = (clientData: Omit<ClientProfile, 'id'> & { id?: string }): ClientProfile => {
    let saved: ClientProfile;
    setClients((prev) => {
      const existingIdx = clientData.id
        ? prev.findIndex((c) => c.id === clientData.id)
        : prev.findIndex((c) => (c.phone && clientData.phone && c.phone.trim() === clientData.phone.trim()) || (c.name.trim().toLowerCase() === clientData.name.trim().toLowerCase()));
      
      if (existingIdx !== -1) {
        saved = {
          ...prev[existingIdx],
          ...clientData,
          id: prev[existingIdx].id,
        };
        const next = [...prev];
        next[existingIdx] = saved;
        return next;
      } else {
        saved = {
          ...clientData,
          id: clientData.id || `client_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          totalDue: clientData.totalDue || 0,
          totalPurchases: clientData.totalPurchases || 1,
        };
        return [saved, ...prev];
      }
    });
    return saved!;
  };

  const deleteClientProfile = (clientId: string) => {
    sound.playDelete();
    setClients((prev) => prev.filter((c) => c.id !== clientId));
  };

  // Business Operations
  const saveSale = (saleData: Omit<SaleItem, 'id' | 'timestamp' | 'date'> & { id?: string }) => {
    const date = currentDate;
    const now = Date.now();

    // Auto-update or register client profile if client info is present
    if (saleData.customerName || saleData.customerPhone) {
      setClients((prev) => {
        const custName = (saleData.customerName || 'খরিদ্দার').trim();
        const custPhone = (saleData.customerPhone || '').trim();
        const custAddr = (saleData.customerAddress || '').trim();
        const addedDue = saleData.dueAmount || 0;

        const matchIdx = prev.findIndex((c) => 
          (custPhone && c.phone && c.phone.trim() === custPhone) ||
          (custName && c.name.trim().toLowerCase() === custName.toLowerCase())
        );

        if (matchIdx !== -1) {
          const existing = prev[matchIdx];
          const updated: ClientProfile = {
            ...existing,
            name: custName || existing.name,
            phone: custPhone || existing.phone,
            address: custAddr || existing.address,
            totalDue: Math.max(0, (existing.totalDue || 0) + addedDue),
            totalPurchases: (existing.totalPurchases || 0) + 1,
            lastPurchaseDate: date,
          };
          const next = [...prev];
          next[matchIdx] = updated;
          return next;
        } else if (custName || custPhone) {
          const newClient: ClientProfile = {
            id: `client_${now}_${Math.random().toString(36).substr(2, 4)}`,
            name: custName || 'নতুন গ্রাহক',
            phone: custPhone || 'N/A',
            address: custAddr || undefined,
            totalDue: addedDue,
            totalPurchases: 1,
            lastPurchaseDate: date,
          };
          return [newClient, ...prev];
        }
        return prev;
      });
    }

    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date, products);
      const sales = [...day.sales];

      if (saleData.id) {
        // Edit existing sale
        const idx = sales.findIndex((s) => s.id === saleData.id);
        if (idx !== -1) {
          sales[idx] = {
            ...sales[idx],
            ...saleData,
            id: saleData.id,
            date,
            timestamp: sales[idx].timestamp || now,
          };
        }
      } else {
        // Add new sale
        const newSale: SaleItem = {
          ...saleData,
          id: `sale_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
          date,
          timestamp: now,
        };
        sales.unshift(newSale);
      }

      return {
        ...prev,
        [date]: {
          ...day,
          sales,
        },
      };
    });

    sound.playCashRegister();
    
    // Check if new sale pushes stock at or below safety threshold
    setTimeout(() => {
      const prodStock = currentDaySummary.stocks[saleData.productId];
      const threshold = safetyThresholds[saleData.productId] || 10;
      if (prodStock && prodStock.currentStockKg - saleData.weightKg <= threshold) {
        sound.playWarning();
      }
    }, 450);

    closeQuickSale();
  };

  const deleteSale = (saleId: string) => {
    sound.playDelete();
    const date = currentDate;
    setRecords((prev) => {
      if (!prev[date]) return prev;
      return {
        ...prev,
        [date]: {
          ...prev[date],
          sales: prev[date].sales.filter((s) => s.id !== saleId),
        },
      };
    });
  };

  const saveRestock = (restockData: Omit<RestockItem, 'id' | 'timestamp' | 'date'>) => {
    const date = currentDate;
    const now = Date.now();
    const newRestock: RestockItem = {
      ...restockData,
      id: `restock_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
      date,
      timestamp: now,
    };

    // If restock is associated with a supplier, update supplier ledger and log transaction
    if (restockData.supplierId || restockData.supplierName) {
      const supp = suppliers.find((s) => s.id === restockData.supplierId || (restockData.supplierName && s.name.toLowerCase() === restockData.supplierName.toLowerCase()));
      const suppId = supp?.id || restockData.supplierId || `supp_${Date.now()}`;
      const suppName = supp?.name || restockData.supplierName || 'সাপ্লায়ার';
      const paid = restockData.paidAmount !== undefined ? restockData.paidAmount : restockData.totalCost;
      const due = Math.max(0, restockData.totalCost - paid);

      const prodConfig = products.find((p) => p.id === restockData.productId);

      const suppTx: SupplierTransaction = {
        id: `supp_tx_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
        supplierId: suppId,
        supplierName: suppName,
        date,
        timestamp: now,
        type: 'purchase',
        productId: restockData.productId,
        productName: prodConfig ? prodConfig.nameBn : restockData.productId,
        weightKg: restockData.weightKg,
        quantityPcs: restockData.quantityPcs,
        rate: restockData.costPricePerKg,
        totalAmount: restockData.totalCost,
        paidAmount: paid,
        dueAmount: due,
        paymentMethod: restockData.paymentMethod || 'cash',
        cashAmount: restockData.cashPaid || (restockData.paymentMethod === 'cash' ? paid : 0),
        phonepeAmount: restockData.phonepePaid || (restockData.paymentMethod === 'phonepe' ? paid : 0),
        balanceAfter: (supp?.currentDueToSupplier || 0) + due,
        notes: restockData.notes || `স্টক চালান: ${restockData.weightKg} kg (${restockData.quantityPcs || 0} পিস)`,
        receiptNo: `SUPP-IN-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
      };

      setSupplierTransactions((prev) => [suppTx, ...prev]);

      // Update or create supplier profile
      setSuppliers((prev) => {
        const matchIdx = prev.findIndex((s) => s.id === suppId);
        if (matchIdx !== -1) {
          const s = prev[matchIdx];
          const updated: SupplierProfile = {
            ...s,
            totalPurchasesAmount: (s.totalPurchasesAmount || 0) + restockData.totalCost,
            totalPaidAmount: (s.totalPaidAmount || 0) + paid,
            currentDueToSupplier: Math.max(0, (s.currentDueToSupplier || 0) + due),
          };
          const next = [...prev];
          next[matchIdx] = updated;
          return next;
        } else {
          const newSupp: SupplierProfile = {
            id: suppId,
            name: suppName,
            phone: 'N/A',
            totalPurchasesAmount: restockData.totalCost,
            totalPaidAmount: paid,
            totalReturnCredits: 0,
            currentDueToSupplier: due,
            createdAt: now,
          };
          return [newSupp, ...prev];
        }
      });
    }

    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date, products);
      return {
        ...prev,
        [date]: {
          ...day,
          restocks: [newRestock, ...day.restocks],
        },
      };
    });

    sound.playSuccess();
    closeRestock();
  };

  const deleteRestock = (restockId: string) => {
    sound.playDelete();
    const date = currentDate;
    setRecords((prev) => {
      if (!prev[date]) return prev;
      return {
        ...prev,
        [date]: {
          ...prev[date],
          restocks: prev[date].restocks.filter((r) => r.id !== restockId),
        },
      };
    });
  };

  const saveReturn = (returnData: Omit<ReturnItem, 'id' | 'timestamp' | 'date'>) => {
    const date = currentDate;
    const now = Date.now();

    // Auto-calculate smart fallback deduction if PhonePe is chosen but balance is low:
    // "if phone pay amount is low then the amount is cut from the cash amount also make an modern option for payment method"
    let phonepeDeducted = returnData.phonepeDeducted;
    let cashDeducted = returnData.cashDeducted;

    const totalRefund = returnData.totalRefundAmount;
    const currentPhonePeBal = Math.max(0, currentDaySummary.netPhonePeBalance);

    if (returnData.deductFrom === 'phonepe' || returnData.deductFrom === 'split_auto') {
      if (currentPhonePeBal >= totalRefund) {
        phonepeDeducted = totalRefund;
        cashDeducted = 0;
      } else {
        // PhonePe balance is lower than total refund!
        // Automatically deduct available PhonePe balance and take the rest from Cash!
        phonepeDeducted = currentPhonePeBal;
        cashDeducted = totalRefund - currentPhonePeBal;
      }
    } else if (returnData.deductFrom === 'cash') {
      phonepeDeducted = 0;
      cashDeducted = totalRefund;
    } else if (returnData.deductFrom === 'supplier_credit') {
      phonepeDeducted = 0;
      cashDeducted = 0;
    }

    const newReturn: ReturnItem = {
      ...returnData,
      id: `return_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
      date,
      timestamp: now,
      phonepeDeducted,
      cashDeducted,
    };

    // If returned to a supplier, log supplier return credit and adjust supplier balance
    if (returnData.supplierId || returnData.supplierName) {
      const supp = suppliers.find((s) => s.id === returnData.supplierId || (returnData.supplierName && s.name.toLowerCase() === returnData.supplierName.toLowerCase()));
      const suppId = supp?.id || returnData.supplierId || `supp_${Date.now()}`;
      const suppName = supp?.name || returnData.supplierName || 'সাপ্লায়ার';
      const prodConfig = products.find((p) => p.id === returnData.productId);

      const suppTx: SupplierTransaction = {
        id: `supp_ret_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
        supplierId: suppId,
        supplierName: suppName,
        date,
        timestamp: now,
        type: 'return_credit',
        productId: returnData.productId,
        productName: prodConfig ? prodConfig.nameBn : returnData.productId,
        weightKg: returnData.weightKg,
        quantityPcs: returnData.quantityPcs,
        rate: returnData.refundRatePerKg,
        totalAmount: totalRefund,
        paidAmount: totalRefund,
        paymentMethod: returnData.deductFrom === 'supplier_credit' ? 'adjustment' : returnData.deductFrom === 'phonepe' ? 'phonepe' : 'cash',
        cashAmount: cashDeducted,
        phonepeAmount: phonepeDeducted,
        balanceAfter: Math.max(0, (supp?.currentDueToSupplier || 0) - totalRefund),
        notes: returnData.reason || `পণ্য ফেরত (সাপ্লায়ার): ${returnData.weightKg} kg (${returnData.quantityPcs || 0} পিস)`,
        receiptNo: `SUPP-RET-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
      };

      setSupplierTransactions((prev) => [suppTx, ...prev]);

      setSuppliers((prev) =>
        prev.map((s) => {
          if (s.id === suppId) {
            return {
              ...s,
              totalReturnCredits: (s.totalReturnCredits || 0) + totalRefund,
              currentDueToSupplier: Math.max(0, (s.currentDueToSupplier || 0) - totalRefund),
            };
          }
          return s;
        })
      );
    }

    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date, products);
      return {
        ...prev,
        [date]: {
          ...day,
          returns: [newReturn, ...day.returns],
        },
      };
    });

    sound.playSuccess();
    closeReturn();
  };

  const deleteReturn = (returnId: string) => {
    sound.playDelete();
    const date = currentDate;
    setRecords((prev) => {
      if (!prev[date]) return prev;
      return {
        ...prev,
        [date]: {
          ...prev[date],
          returns: prev[date].returns.filter((r) => r.id !== returnId),
        },
      };
    });
  };

  const saveExpense = (expenseData: Omit<ExpenseItem, 'id' | 'timestamp' | 'date'> & { id?: string }) => {
    const date = currentDate;
    const now = Date.now();

    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date, products);
      const expenses = [...(day.expenses || day.dailyExpenses || [])] as ExpenseItem[];

      if (expenseData.id) {
        // Edit existing expense
        const idx = expenses.findIndex((e) => e.id === expenseData.id);
        if (idx !== -1) {
          expenses[idx] = {
            ...expenses[idx],
            ...expenseData,
            id: expenseData.id,
            date,
            timestamp: expenses[idx].timestamp || now,
          };
        }
      } else {
        // Add new expense
        const newExpense: ExpenseItem = {
          ...expenseData,
          id: `exp_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
          date,
          timestamp: now,
        };
        expenses.unshift(newExpense);
      }

      return {
        ...prev,
        [date]: {
          ...day,
          expenses,
        },
      };
    });

    sound.playCashRegister();
    closeExpenseModal();
  };

  const deleteExpense = (expenseId: string) => {
    sound.playDelete();
    const date = currentDate;
    setRecords((prev) => {
      if (!prev[date]) return prev;
      const currentExpenses = (prev[date].expenses || prev[date].dailyExpenses || []) as ExpenseItem[];
      return {
        ...prev,
        [date]: {
          ...prev[date],
          expenses: currentExpenses.filter((e) => e.id !== expenseId),
        },
      };
    });
  };

  const updateDayStockConfig = (productId: ProductId, data: Partial<ProductDayStock>) => {
    sound.playClick();
    const date = currentDate;
    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date, products);
      const existing = day.stocks[productId] || {
        productId,
        openingStockKg: 0,
        openingQuantityPcs: 0,
        costPricePerKg: 0,
        sellingPricePerKg: 0,
      };

      return {
        ...prev,
        [date]: {
          ...day,
          stocks: {
            ...day.stocks,
            [productId]: {
              ...existing,
              ...data,
            },
          },
        },
      };
    });
  };

  const deleteDayRecord = (dateToDelete: string): { success: boolean; message: string } => {
    sound.playDelete();
    let updatedRecords: Record<string, DayRecord> = {};
    let nextDate = currentDate;

    setRecords((prev) => {
      const copy = { ...prev };
      delete copy[dateToDelete];
      updatedRecords = copy;

      // If no days remaining, create clean today
      const remainingDates = Object.keys(copy).sort().reverse();
      if (remainingDates.length === 0) {
        const today = getTodayDateString();
        copy[today] = createDefaultDayRecord(today, products);
        nextDate = today;
      } else if (dateToDelete === currentDate) {
        nextDate = remainingDates[0];
      }

      saveStoredDayRecords(copy);
      return copy;
    });

    if (nextDate !== currentDate) {
      setCurrentDateState(nextDate);
    }

    return {
      success: true,
      message: `${dateToDelete} তারিখের সম্পূর্ণ হিসাব রেকর্ড সফলভাবে ডিলিট করা হয়েছে!`,
    };
  };

  const resetAllDataToDefault = () => {
    sound.playDelete();
    localStorage.removeItem('chicken_shop_manager_records_v2');
    const fresh = loadStoredDayRecords();
    setRecords(fresh);
    setCurrentDateState(getTodayDateString());
  };

  // Master wipe all data locally (used by Super Admin Master Wipe)
  const wipeAllShopDataLocally = () => {
    sound.playDelete();
    const today = getTodayDateString();
    const cleanDay = createDefaultDayRecord(today, products);
    const cleanRecords: Record<string, DayRecord> = { [today]: cleanDay };
    setRecords(cleanRecords);
    saveStoredDayRecords(cleanRecords);
    setClients([]);
    saveStoredClients([]);
    setSuppliers([]);
    saveStoredSuppliers([]);
    setSupplierTransactions([]);
    saveStoredSupplierTransactions([]);
    setCurrentDateState(today);
  };

  // Delete all dummy/sample records leaving a clean blank production shop state
  const deleteDummyData = (): { success: boolean; message: string } => {
    sound.playDelete();
    const today = getTodayDateString();
    const cleanDay = createDefaultDayRecord(today, products);
    // Reset opening stock to 0
    Object.keys(cleanDay.stocks).forEach((pKey) => {
      cleanDay.stocks[pKey].openingStockKg = 0;
      cleanDay.stocks[pKey].openingQuantityPcs = 0;
    });

    const cleanRecords: Record<string, DayRecord> = { [today]: cleanDay };
    setRecords(cleanRecords);
    saveStoredDayRecords(cleanRecords);

    // Empty demo clients & suppliers
    setClients([]);
    saveStoredClients([]);
    setSuppliers([]);
    saveStoredSuppliers([]);
    setSupplierTransactions([]);
    saveStoredSupplierTransactions([]);

    setCurrentDateState(today);
    return {
      success: true,
      message: 'সমস্ত ডামি ও টেস্ট ডেটা সফলভাবে মুছে ফেলা হয়েছে! দোকান এখন সম্পূর্ণ ফ্রেশ ও নতুন।',
    };
  };

  const exportLocalBackup = (exportedBy: string = 'Joni Saha (Super Admin)') => {
    sound.playSuccess();
    const backupPkg = createBackupPackage(
      records,
      clients,
      undefined,
      undefined,
      safetyThresholds,
      exportedBy
    );
    downloadBackupJsonFile(backupPkg);
  };

  const restoreLocalBackupPackage = (backupPackage: BackupPackage): { success: boolean; message: string } => {
    try {
      if (!backupPackage || !backupPackage.data) {
        return { success: false, message: 'অবৈধ ব্যাকআপ প্যাকেজ!' };
      }

      if (backupPackage.data.records) {
        setRecords(backupPackage.data.records);
        saveStoredDayRecords(backupPackage.data.records);
      }

      if (Array.isArray(backupPackage.data.clients)) {
        setClients(backupPackage.data.clients);
        saveStoredClients(backupPackage.data.clients);
      }

      if (backupPackage.data.safetyThresholds) {
        setSafetyThresholds(backupPackage.data.safetyThresholds);
        saveStoredSafetyThresholds(backupPackage.data.safetyThresholds);
      }

      sound.playSuccess();
      return {
        success: true,
        message: `ব্যাকআপ সফলভাবে রিস্টোর হয়েছে! (${backupPackage.summary.totalDaysCount} দিনের হিসাব ও ${backupPackage.summary.totalClientsCount} জন গ্রাহক)`,
      };
    } catch (err: any) {
      return { success: false, message: `রিস্টোর ব্যর্থ হয়েছে: ${err.message || 'ত্রুটি'}` };
    }
  };

  const importBackupData = (imported: Record<string, DayRecord>): boolean => {
    try {
      if (imported && typeof imported === 'object' && Object.keys(imported).length > 0) {
        setRecords(imported);
        saveStoredDayRecords(imported);
        sound.playSuccess();
        return true;
      }
    } catch {
      // Failed
    }
    return false;
  };

  return (
    <ShopContext.Provider
      value={{
        records,
        currentDate,
        theme,
        soundEnabled,
        language,
        activeTab,
        products,
        clients,
        suppliers,
        supplierTransactions,
        currentDayRecord,
        currentDaySummary,
        availableDates,
        isQuickSaleOpen,
        selectedProductForSale,
        saleToEdit,
        isRestockOpen,
        selectedProductForRestock,
        isReturnOpen,
        selectedProductForReturn,
        isReceiptOpen,
        activeReceiptSale,
        isCollectDueOpen,
        selectedClientForDue,
        isClientModalOpen,
        clientToEdit,
        isClientHistoryOpen,
        selectedClientForHistory,
        isPosReportOpen,
        activeDueReceipt,
        isDueReceiptOpen,
        isExpenseModalOpen,
        expenseToEdit,
        openAddExpense,
        openEditExpense,
        closeExpenseModal,
        saveExpense,
        deleteExpense,
        isSupplierModalOpen,
        supplierToEdit,
        openAddSupplier,
        openEditSupplier,
        closeSupplierModal,
        isSupplierLedgerOpen,
        selectedSupplierForLedger,
        openSupplierLedger,
        closeSupplierLedger,
        isSupplierPaymentOpen,
        selectedSupplierForPayment,
        openSupplierPayment,
        closeSupplierPayment,
        isSupplierAdvanceOpen,
        selectedSupplierForAdvance,
        openSupplierAdvance,
        closeSupplierAdvance,
        isProductModalOpen,
        productToEdit,
        openAddProduct,
        openEditProduct,
        closeProductModal,
        saveProduct,
        deleteProduct,
        saveProductConfig: saveProduct,
        deleteProductConfig: deleteProduct,
        saveSupplierProfile,
        deleteSupplierProfile,
        recordSupplierPayment,
        recordSupplierAdvance,
        deleteSupplierTransaction,
        setCurrentDate,
        setTheme,
        setSoundEnabled,
        setLanguage,
        setActiveTab,
        openQuickSale,
        closeQuickSale,
        openEditSale,
        openRestock,
        closeRestock,
        openReturn,
        closeReturn,
        openReceipt,
        closeReceipt,
        openCollectDue,
        closeCollectDue,
        openAddClient,
        openEditClient,
        closeClientModal,
        openClientHistory,
        closeClientHistory,
        openPosReport,
        closePosReport,
        openDueReceipt,
        closeDueReceipt,
        saveClientProfile,
        deleteClientProfile,
        recordDuePayment,
        deleteDuePayment,
        saveSale,
        deleteSale,
        saveRestock,
        deleteRestock,
        saveReturn,
        deleteReturn,
        updateDayStockConfig,
        deleteDayRecord,
        resetAllDataToDefault,
        wipeAllShopDataLocally,
        deleteDummyData,
        importBackupData,
        exportLocalBackup,
        restoreLocalBackupPackage,
        safetyThresholds,
        setSafetyThresholds,
        updateSafetyThreshold,
        resetSafetyThresholds,
        lowStockAlerts,
        hasLowStockAlert,
        isSafetyThresholdModalOpen,
        openSafetyThresholdModal,
        closeSafetyThresholdModal,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
