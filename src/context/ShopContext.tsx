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
} from '../types';
import {
  PRODUCTS,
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
} from '../utils/storage';
import { sound } from '../utils/audio';
import { calculateDailySummary, DailyFinancialSummary } from '../utils/calculations';

interface ShopContextType {
  // State
  records: Record<string, DayRecord>;
  currentDate: string;
  theme: AppTheme;
  soundEnabled: boolean;
  language: 'bn' | 'en';
  activeTab: 'daily' | 'inventory' | 'dashboard' | 'history';
  products: ProductConfig[];
  clients: ClientProfile[];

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

  // Actions
  setCurrentDate: (date: string) => void;
  setTheme: (theme: AppTheme) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setLanguage: (lang: 'bn' | 'en') => void;
  setActiveTab: (tab: 'daily' | 'inventory' | 'dashboard' | 'history') => void;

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
  resetAllDataToDefault: () => void;
  wipeAllShopDataLocally: () => void;
  importBackupData: (data: Record<string, DayRecord>) => boolean;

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
  const [records, setRecords] = useState<Record<string, DayRecord>>(() => loadStoredDayRecords());
  const [clients, setClients] = useState<ClientProfile[]>(() => loadStoredClients());
  const [currentDate, setCurrentDateState] = useState<string>(() => getTodayDateString());
  const [theme, setThemeState] = useState<AppTheme>(() => loadStoredTheme());
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => loadStoredSoundSetting());
  const [language, setLanguageState] = useState<'bn' | 'en'>('bn');
  const [activeTab, setActiveTab] = useState<'daily' | 'inventory' | 'dashboard' | 'history'>('daily');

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

  // Sync state to storage
  useEffect(() => {
    saveStoredDayRecords(records);
  }, [records]);

  useEffect(() => {
    saveStoredClients(clients);
  }, [clients]);

  // Expose live state to Firebase 2-minute sync worker
  useEffect(() => {
    (window as any).__getSahaShopDataForSync = () => ({
      records,
      clients,
      safetyThresholds,
    });
  }, [records, clients, safetyThresholds]);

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
    return createDefaultDayRecord(currentDate);
  }, [records, currentDate]);

  const currentDaySummary = useMemo(() => {
    return calculateDailySummary(currentDayRecord);
  }, [currentDayRecord]);

  // Automated safety threshold checks & inventory flags
  const lowStockAlerts = useMemo<LowStockAlertItem[]>(() => {
    const localStock = currentDaySummary.stocks.local_chicken;
    const whiteStock = currentDaySummary.stocks.white_chicken;

    const localThreshold = safetyThresholds.local_chicken;
    const whiteThreshold = safetyThresholds.white_chicken;

    const localCurrent = localStock ? localStock.currentStockKg : 0;
    const whiteCurrent = whiteStock ? whiteStock.currentStockKg : 0;

    return [
      {
        productId: 'local_chicken',
        productNameEn: 'Local Chicken',
        productNameBn: 'লোকাল মুরগি',
        currentStockKg: localCurrent,
        thresholdKg: localThreshold,
        shortageKg: Math.max(0, localThreshold - localCurrent),
        isLow: localCurrent <= localThreshold,
        isCritical: localCurrent <= localThreshold * 0.5 || localCurrent <= 0,
      },
      {
        productId: 'white_chicken',
        productNameEn: 'White Chicken',
        productNameBn: 'সাদা মুরগি (ব্রয়লার)',
        currentStockKg: whiteCurrent,
        thresholdKg: whiteThreshold,
        shortageKg: Math.max(0, whiteThreshold - whiteCurrent),
        isLow: whiteCurrent <= whiteThreshold,
        isCritical: whiteCurrent <= whiteThreshold * 0.5 || whiteCurrent <= 0,
      },
    ];
  }, [currentDaySummary, safetyThresholds]);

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
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date);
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
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date);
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
      const threshold = safetyThresholds[saleData.productId];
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

    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date);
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
    const newReturn: ReturnItem = {
      ...returnData,
      id: `return_${date}_${now}_${Math.random().toString(36).substr(2, 4)}`,
      date,
      timestamp: now,
    };

    setRecords((prev) => {
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date);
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
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date);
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
      const day = prev[date] ? { ...prev[date] } : createDefaultDayRecord(date);
      const existing = day.stocks[productId] || {
        productId,
        openingStockKg: 0,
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
    const cleanDay = createDefaultDayRecord(today);
    const cleanRecords: Record<string, DayRecord> = { [today]: cleanDay };
    setRecords(cleanRecords);
    saveStoredDayRecords(cleanRecords);
    setClients([]);
    saveStoredClients([]);
    setCurrentDateState(today);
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
        products: PRODUCTS,
        clients,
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
        resetAllDataToDefault,
        wipeAllShopDataLocally,
        importBackupData,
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
