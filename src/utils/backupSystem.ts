import { DayRecord, ClientProfile, UserAccount, ShopSecurityRules, SafetyStockThresholds } from '../types';

export interface BackupPackage {
  app: string;
  version: string;
  timestamp: number;
  exportDate: string;
  exportedBy: string;
  data: {
    records: Record<string, DayRecord>;
    clients: ClientProfile[];
    users?: UserAccount[];
    rules?: ShopSecurityRules;
    safetyThresholds?: SafetyStockThresholds;
  };
  summary: {
    totalDaysCount: number;
    totalClientsCount: number;
    totalSalesCount: number;
    totalExpensesCount: number;
  };
}

/**
 * Generates a full backup package object
 */
export const createBackupPackage = (
  records: Record<string, DayRecord>,
  clients: ClientProfile[],
  users?: UserAccount[],
  rules?: ShopSecurityRules,
  safetyThresholds?: SafetyStockThresholds,
  exportedBy: string = 'Joni Saha (Super Admin)'
): BackupPackage => {
  let totalSales = 0;
  let totalExpenses = 0;

  Object.values(records).forEach((r) => {
    totalSales += r.sales ? r.sales.length : 0;
    totalExpenses += r.expenses ? r.expenses.length : 0;
  });

  return {
    app: 'SAHA CHICKEN SHOP 🐥 (সাহা চিকেন সপ 🐥)',
    version: '2.5-glass',
    timestamp: Date.now(),
    exportDate: new Date().toISOString(),
    exportedBy,
    data: {
      records,
      clients,
      users,
      rules,
      safetyThresholds,
    },
    summary: {
      totalDaysCount: Object.keys(records).length,
      totalClientsCount: clients.length,
      totalSalesCount: totalSales,
      totalExpensesCount: totalExpenses,
    },
  };
};

/**
 * Exports and downloads a .json file directly to the user's computer
 */
export const downloadBackupJsonFile = (backupPackage: BackupPackage): void => {
  const jsonStr = JSON.stringify(backupPackage, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `Saha_Chicken_Shop_Backup_${dateStr}_${timeStr}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Validates whether an imported JSON file matches the Saha Chicken Shop backup schema
 */
export const validateBackupPackage = (parsedJson: any): { valid: boolean; message: string; package?: BackupPackage } => {
  if (!parsedJson || typeof parsedJson !== 'object') {
    return { valid: false, message: 'অবৈধ ফাইল ফরম্যাট! JSON ফাইলটি সঠিক নয়।' };
  }

  // Handle direct records object or packaged format
  if (parsedJson.data && parsedJson.data.records && typeof parsedJson.data.records === 'object') {
    return {
      valid: true,
      message: 'সঠিক ব্যাকআপ ফাইল শনাক্ত করা হয়েছে!',
      package: parsedJson as BackupPackage,
    };
  }

  // Fallback: If someone exports raw day records dictionary
  if (typeof parsedJson === 'object' && Object.keys(parsedJson).length > 0) {
    const firstKey = Object.keys(parsedJson)[0];
    if (parsedJson[firstKey] && (parsedJson[firstKey].stocks || parsedJson[firstKey].sales)) {
      const convertedPackage: BackupPackage = {
        app: 'SAHA CHICKEN SHOP 🐥',
        version: '2.5-legacy',
        timestamp: Date.now(),
        exportDate: new Date().toISOString(),
        exportedBy: 'Legacy Importer',
        data: {
          records: parsedJson,
          clients: [],
        },
        summary: {
          totalDaysCount: Object.keys(parsedJson).length,
          totalClientsCount: 0,
          totalSalesCount: 0,
          totalExpensesCount: 0,
        },
      };
      return {
        valid: true,
        message: 'পূর্ববর্তী সংস্করণ ডেটা শনাক্ত করা হয়েছে।',
        package: convertedPackage,
      };
    }
  }

  return {
    valid: false,
    message: 'ব্যাকআপ ফাইলে প্রয়োজনীয় ডেটা (records/clients) খুঁজে পাওয়া যায়নি।',
  };
};
