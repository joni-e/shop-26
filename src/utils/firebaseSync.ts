import {
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import {
  DayRecord,
  ClientProfile,
  SafetyStockThresholds,
  UserAccount,
  ShopSecurityRules,
  SupplierProfile,
  SupplierTransaction,
} from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface CloudSyncResult {
  success: boolean;
  recordsSynced: number;
  clientsSynced: number;
  suppliersSynced: number;
  transactionsSynced: number;
  usersSynced: number;
  timestamp: number;
  error?: string;
}

/**
 * Uploads all local day records, clients, suppliers, supplier transactions,
 * safety thresholds, and shop rules to Firebase Firestore.
 */
export const syncLocalDataToFirestore = async (
  records: Record<string, DayRecord>,
  clients: ClientProfile[],
  safetyThresholds: SafetyStockThresholds,
  rules: ShopSecurityRules,
  users: UserAccount[],
  suppliers: SupplierProfile[] = [],
  supplierTransactions: SupplierTransaction[] = [],
  syncedBy: string = 'superadmin'
): Promise<CloudSyncResult> => {
  try {
    const batch = writeBatch(db);
    let recordCount = 0;
    let clientCount = 0;
    let supplierCount = 0;
    let txCount = 0;
    let userCount = 0;

    // 1. Sync Day Records
    const recordEntries = Object.entries(records);
    for (const [date, record] of recordEntries) {
      const recordDocRef = doc(db, 'shop_records', date);
      batch.set(
        recordDocRef,
        {
          ...record,
          updatedAt: Date.now(),
          syncedBy,
        },
        { merge: true }
      );
      recordCount++;
    }

    // 2. Sync Client Directory
    for (const client of clients) {
      const clientDocRef = doc(db, 'clients', client.id);
      batch.set(
        clientDocRef,
        {
          ...client,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      clientCount++;
    }

    // 3. Sync Supplier Profiles (with due and advance balances)
    for (const supplier of suppliers) {
      const suppDocRef = doc(db, 'suppliers', supplier.id);
      batch.set(
        suppDocRef,
        {
          ...supplier,
          updatedAt: Date.now(),
          syncedBy,
        },
        { merge: true }
      );
      supplierCount++;
    }

    // 4. Sync Supplier Transactions (purchases, payments, advance payments, advance adjustments, return credits)
    for (const tx of supplierTransactions) {
      const txDocRef = doc(db, 'supplier_transactions', tx.id);
      batch.set(
        txDocRef,
        {
          ...tx,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      txCount++;
    }

    // 5. Sync Users
    for (const user of users) {
      const userDocRef = doc(db, 'users', user.id);
      batch.set(
        userDocRef,
        {
          ...user,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      userCount++;
    }

    // 6. Sync Shop Rules & Settings
    const rulesDocRef = doc(db, 'shop_settings', 'default_rules');
    batch.set(
      rulesDocRef,
      {
        ...rules,
        safetyThresholds,
        lastUpdated: Date.now(),
        updatedBy: syncedBy,
      },
      { merge: true }
    );

    // 7. Sync metadata audit log
    const metaDocRef = doc(db, 'sync_metadata', 'latest');
    batch.set(metaDocRef, {
      lastSyncTimestamp: Date.now(),
      syncedBy,
      recordsCount: recordCount,
      clientsCount: clientCount,
      suppliersCount: supplierCount,
      transactionsCount: txCount,
      usersCount: userCount,
      clientTime: new Date().toISOString(),
    });

    await batch.commit();

    return {
      success: true,
      recordsSynced: recordCount,
      clientsSynced: clientCount,
      suppliersSynced: supplierCount,
      transactionsSynced: txCount,
      usersSynced: userCount,
      timestamp: Date.now(),
    };
  } catch (err: any) {
    console.error('Firebase Cloud Sync error:', err);
    return {
      success: false,
      recordsSynced: 0,
      clientsSynced: 0,
      suppliersSynced: 0,
      transactionsSynced: 0,
      usersSynced: 0,
      timestamp: Date.now(),
      error: err?.message || 'Firebase sync connection failed',
    };
  }
};

/**
 * Downloads latest records, clients, suppliers, supplier transactions, rules from Firestore.
 */
export const pullCloudDataFromFirestore = async (): Promise<{
  records?: Record<string, DayRecord>;
  clients?: ClientProfile[];
  suppliers?: SupplierProfile[];
  supplierTransactions?: SupplierTransaction[];
  rules?: ShopSecurityRules;
  users?: UserAccount[];
  safetyThresholds?: SafetyStockThresholds;
  success: boolean;
  error?: string;
}> => {
  try {
    // 1. Fetch shop records
    const recordsSnap = await getDocs(collection(db, 'shop_records'));
    const records: Record<string, DayRecord> = {};
    recordsSnap.forEach((d) => {
      records[d.id] = d.data() as DayRecord;
    });

    // 2. Fetch clients
    const clientsSnap = await getDocs(collection(db, 'clients'));
    const clients: ClientProfile[] = [];
    clientsSnap.forEach((d) => {
      clients.push(d.data() as ClientProfile);
    });

    // 3. Fetch suppliers
    const suppliersSnap = await getDocs(collection(db, 'suppliers'));
    const suppliers: SupplierProfile[] = [];
    suppliersSnap.forEach((d) => {
      suppliers.push(d.data() as SupplierProfile);
    });

    // 4. Fetch supplier transactions
    const txSnap = await getDocs(collection(db, 'supplier_transactions'));
    const supplierTransactions: SupplierTransaction[] = [];
    txSnap.forEach((d) => {
      supplierTransactions.push(d.data() as SupplierTransaction);
    });

    // 5. Fetch users
    const usersSnap = await getDocs(collection(db, 'users'));
    const users: UserAccount[] = [];
    usersSnap.forEach((d) => {
      users.push(d.data() as UserAccount);
    });

    // 6. Fetch settings
    const rulesSnap = await getDoc(doc(db, 'shop_settings', 'default_rules'));
    let rules: ShopSecurityRules | undefined;
    let safetyThresholds: SafetyStockThresholds | undefined;

    if (rulesSnap.exists()) {
      const data = rulesSnap.data();
      rules = data as ShopSecurityRules;
      if (data.safetyThresholds) {
        safetyThresholds = data.safetyThresholds as SafetyStockThresholds;
      }
    }

    return {
      records: Object.keys(records).length > 0 ? records : undefined,
      clients: clients.length > 0 ? clients : undefined,
      suppliers: suppliers.length > 0 ? suppliers : undefined,
      supplierTransactions: supplierTransactions.length > 0 ? supplierTransactions : undefined,
      users: users.length > 0 ? users : undefined,
      rules,
      safetyThresholds,
      success: true,
    };
  } catch (err: any) {
    console.error('Firebase pull error:', err);
    return {
      success: false,
      error: err?.message || 'Could not fetch from Firebase',
    };
  }
};

/**
 * Super Admin Master Reset: Deletes all documents from Firebase Firestore collections
 * (shop_records, clients, suppliers, supplier_transactions, sync_metadata).
 */
export const wipeAllFirebaseCloudData = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    const batch = writeBatch(db);

    // Delete shop_records
    const recordsSnap = await getDocs(collection(db, 'shop_records'));
    recordsSnap.forEach((d) => {
      batch.delete(doc(db, 'shop_records', d.id));
    });

    // Delete clients
    const clientsSnap = await getDocs(collection(db, 'clients'));
    clientsSnap.forEach((d) => {
      batch.delete(doc(db, 'clients', d.id));
    });

    // Delete suppliers
    const suppSnap = await getDocs(collection(db, 'suppliers'));
    suppSnap.forEach((d) => {
      batch.delete(doc(db, 'suppliers', d.id));
    });

    // Delete supplier_transactions
    const txSnap = await getDocs(collection(db, 'supplier_transactions'));
    txSnap.forEach((d) => {
      batch.delete(doc(db, 'supplier_transactions', d.id));
    });

    // Reset sync metadata
    batch.delete(doc(db, 'sync_metadata', 'latest'));

    await batch.commit();
    return { success: true };
  } catch (err: any) {
    console.error('Wipe Firebase error:', err);
    return { success: false, error: err?.message || 'Failed to wipe cloud database' };
  }
};
