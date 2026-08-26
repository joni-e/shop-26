/**
 * Saha Chicken Shop - Offline-First IndexedDB Engine (v2)
 * Manages persistent local database storage for:
 * - suppliers & supplier_transactions (with due and advance money)
 * - shop_records (daily accounts, sales, restocks, returns, expenses)
 * - clients & customers
 * - products & stock config
 * - users & security permissions
 * - sync_metadata
 */

import { SupplierProfile, SupplierTransaction, DayRecord, ClientProfile, ProductConfig, UserAccount, ShopSecurityRules } from '../types';

const DB_NAME = 'SahaChickenShop_IndexedDB_v2';
const DB_VERSION = 2;

export const STORES = {
  SUPPLIERS: 'suppliers',
  SUPPLIER_TRANSACTIONS: 'supplier_transactions',
  SHOP_RECORDS: 'shop_records',
  CLIENTS: 'clients',
  PRODUCTS: 'products',
  USERS: 'users',
  SETTINGS: 'shop_settings',
  METADATA: 'sync_metadata',
} as const;

let dbInstance: IDBDatabase | null = null;
let dbInitPromise: Promise<IDBDatabase> | null = null;

/**
 * Initializes and returns the IndexedDB database instance
 */
export const getIndexedDB = (): Promise<IDBDatabase> => {
  if (dbInstance) return Promise.resolve(dbInstance);
  if (dbInitPromise) return dbInitPromise;

  dbInitPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB is not supported in this environment'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // 1. Suppliers store (Key: id)
      if (!db.objectStoreNames.contains(STORES.SUPPLIERS)) {
        const suppStore = db.createObjectStore(STORES.SUPPLIERS, { keyPath: 'id' });
        suppStore.createIndex('name', 'name', { unique: false });
        suppStore.createIndex('phone', 'phone', { unique: false });
        suppStore.createIndex('currentDue', 'currentDueToSupplier', { unique: false });
        suppStore.createIndex('currentAdvance', 'currentAdvanceBalance', { unique: false });
      }

      // 2. Supplier Transactions store (Key: id)
      if (!db.objectStoreNames.contains(STORES.SUPPLIER_TRANSACTIONS)) {
        const txStore = db.createObjectStore(STORES.SUPPLIER_TRANSACTIONS, { keyPath: 'id' });
        txStore.createIndex('supplierId', 'supplierId', { unique: false });
        txStore.createIndex('date', 'date', { unique: false });
        txStore.createIndex('type', 'type', { unique: false });
        txStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      // 3. Shop Records store (Key: date)
      if (!db.objectStoreNames.contains(STORES.SHOP_RECORDS)) {
        db.createObjectStore(STORES.SHOP_RECORDS, { keyPath: 'date' });
      }

      // 4. Clients store (Key: id)
      if (!db.objectStoreNames.contains(STORES.CLIENTS)) {
        const clientStore = db.createObjectStore(STORES.CLIENTS, { keyPath: 'id' });
        clientStore.createIndex('name', 'name', { unique: false });
        clientStore.createIndex('phone', 'phone', { unique: false });
      }

      // 5. Products store (Key: id)
      if (!db.objectStoreNames.contains(STORES.PRODUCTS)) {
        db.createObjectStore(STORES.PRODUCTS, { keyPath: 'id' });
      }

      // 6. Users store (Key: id)
      if (!db.objectStoreNames.contains(STORES.USERS)) {
        const userStore = db.createObjectStore(STORES.USERS, { keyPath: 'id' });
        userStore.createIndex('username', 'username', { unique: true });
      }

      // 7. Shop Settings store (Key: id)
      if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
        db.createObjectStore(STORES.SETTINGS, { keyPath: 'id' });
      }

      // 8. Sync Metadata store (Key: id)
      if (!db.objectStoreNames.contains(STORES.METADATA)) {
        db.createObjectStore(STORES.METADATA, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event: Event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onerror = (event: Event) => {
      console.warn('IndexedDB failed to open, fallback active:', request.error);
      reject(request.error);
    };
  });

  return dbInitPromise;
};

// Generic read all items from a store
export const idbGetAll = async <T>(storeName: string): Promise<T[]> => {
  try {
    const db = await getIndexedDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const req = store.getAll();

      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`IndexedDB idbGetAll failed for ${storeName}`, err);
    return [];
  }
};

// Generic get single item
export const idbGet = async <T>(storeName: string, key: IDBValidKey): Promise<T | null> => {
  try {
    const db = await getIndexedDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const req = store.get(key);

      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`IndexedDB idbGet failed for ${storeName}/${String(key)}`, err);
    return null;
  }
};

// Generic put / save item
export const idbPut = async <T>(storeName: string, item: T): Promise<void> => {
  try {
    const db = await getIndexedDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const req = store.put(item);

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`IndexedDB idbPut failed for ${storeName}`, err);
  }
};

// Generic batch put / save multiple items
export const idbPutMany = async <T>(storeName: string, items: T[]): Promise<void> => {
  try {
    if (!items || items.length === 0) return;
    const db = await getIndexedDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);

      items.forEach((item) => store.put(item));

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (err) {
    console.warn(`IndexedDB idbPutMany failed for ${storeName}`, err);
  }
};

// Generic delete single item
export const idbDelete = async (storeName: string, key: IDBValidKey): Promise<void> => {
  try {
    const db = await getIndexedDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const req = store.delete(key);

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`IndexedDB idbDelete failed for ${storeName}/${String(key)}`, err);
  }
};

// Clear entire store
export const idbClear = async (storeName: string): Promise<void> => {
  try {
    const db = await getIndexedDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const req = store.clear();

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`IndexedDB idbClear failed for ${storeName}`, err);
  }
};

// ==========================================
// DEDICATED SUPPLIER & TRANSACTIONS IDB OPS
// ==========================================

export const idbSaveSuppliers = async (suppliers: SupplierProfile[]): Promise<void> => {
  await idbClear(STORES.SUPPLIERS);
  await idbPutMany(STORES.SUPPLIERS, suppliers);
};

export const idbLoadSuppliers = async (): Promise<SupplierProfile[]> => {
  return await idbGetAll<SupplierProfile>(STORES.SUPPLIERS);
};

export const idbSaveSupplierTransactions = async (transactions: SupplierTransaction[]): Promise<void> => {
  await idbClear(STORES.SUPPLIER_TRANSACTIONS);
  await idbPutMany(STORES.SUPPLIER_TRANSACTIONS, transactions);
};

export const idbLoadSupplierTransactions = async (): Promise<SupplierTransaction[]> => {
  return await idbGetAll<SupplierTransaction>(STORES.SUPPLIER_TRANSACTIONS);
};

export const idbSaveDayRecords = async (records: Record<string, DayRecord>): Promise<void> => {
  const list = Object.values(records);
  await idbClear(STORES.SHOP_RECORDS);
  await idbPutMany(STORES.SHOP_RECORDS, list);
};

export const idbLoadDayRecords = async (): Promise<Record<string, DayRecord>> => {
  const list = await idbGetAll<DayRecord>(STORES.SHOP_RECORDS);
  const result: Record<string, DayRecord> = {};
  list.forEach((rec) => {
    if (rec && rec.date) {
      result[rec.date] = rec;
    }
  });
  return result;
};

export const idbSaveClients = async (clients: ClientProfile[]): Promise<void> => {
  await idbClear(STORES.CLIENTS);
  await idbPutMany(STORES.CLIENTS, clients);
};

export const idbLoadClients = async (): Promise<ClientProfile[]> => {
  return await idbGetAll<ClientProfile>(STORES.CLIENTS);
};

// Clear all database stores (Super Admin Reset)
export const idbWipeAll = async (): Promise<void> => {
  try {
    const db = await getIndexedDB();
    const storeNames = Array.from(db.objectStoreNames);
    await Promise.all(storeNames.map((name) => idbClear(name)));
  } catch (err) {
    console.warn('idbWipeAll encountered error:', err);
  }
};
