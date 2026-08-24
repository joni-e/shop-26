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
import { db } from '../lib/firebase';
import { DayRecord, ClientProfile, SafetyStockThresholds, UserAccount, ShopSecurityRules } from '../types';

export interface CloudSyncResult {
  success: boolean;
  recordsSynced: number;
  clientsSynced: number;
  usersSynced: number;
  timestamp: number;
  error?: string;
}

/**
 * Uploads all local day records, clients, safety thresholds, and shop rules to Firebase Firestore.
 */
export const syncLocalDataToFirestore = async (
  records: Record<string, DayRecord>,
  clients: ClientProfile[],
  safetyThresholds: SafetyStockThresholds,
  rules: ShopSecurityRules,
  users: UserAccount[],
  syncedBy: string = 'superadmin'
): Promise<CloudSyncResult> => {
  try {
    const batch = writeBatch(db);
    let recordCount = 0;
    let clientCount = 0;
    let userCount = 0;

    // 1. Sync Day Records
    const recordEntries = Object.entries(records);
    for (const [date, record] of recordEntries) {
      const recordDocRef = doc(db, 'shop_records', date);
      batch.set(recordDocRef, {
        ...record,
        updatedAt: Date.now(),
        syncedBy,
      }, { merge: true });
      recordCount++;
    }

    // 2. Sync Client Directory
    for (const client of clients) {
      const clientDocRef = doc(db, 'clients', client.id);
      batch.set(clientDocRef, {
        ...client,
        updatedAt: Date.now(),
      }, { merge: true });
      clientCount++;
    }

    // 3. Sync Users
    for (const user of users) {
      const userDocRef = doc(db, 'users', user.id);
      batch.set(userDocRef, {
        ...user,
        updatedAt: Date.now(),
      }, { merge: true });
      userCount++;
    }

    // 4. Sync Shop Rules & Settings
    const rulesDocRef = doc(db, 'shop_settings', 'default_rules');
    batch.set(rulesDocRef, {
      ...rules,
      safetyThresholds,
      lastUpdated: Date.now(),
      updatedBy: syncedBy,
    }, { merge: true });

    // 5. Sync metadata audit log
    const metaDocRef = doc(db, 'sync_metadata', 'latest');
    batch.set(metaDocRef, {
      lastSyncTimestamp: Date.now(),
      syncedBy,
      recordsCount: recordCount,
      clientsCount: clientCount,
      usersCount: userCount,
      clientTime: new Date().toISOString(),
    });

    await batch.commit();

    return {
      success: true,
      recordsSynced: recordCount,
      clientsSynced: clientCount,
      usersSynced: userCount,
      timestamp: Date.now(),
    };
  } catch (err: any) {
    console.error('Firebase Cloud Sync error:', err);
    return {
      success: false,
      recordsSynced: 0,
      clientsSynced: 0,
      usersSynced: 0,
      timestamp: Date.now(),
      error: err?.message || 'Firebase sync connection failed',
    };
  }
};

/**
 * Downloads latest records, clients, rules from Firestore to local state if available.
 */
export const pullCloudDataFromFirestore = async (): Promise<{
  records?: Record<string, DayRecord>;
  clients?: ClientProfile[];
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

    // 3. Fetch users
    const usersSnap = await getDocs(collection(db, 'users'));
    const users: UserAccount[] = [];
    usersSnap.forEach((d) => {
      users.push(d.data() as UserAccount);
    });

    // 4. Fetch settings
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
 * (shop_records, clients, sync_metadata) and reinitializes with clean pristine structure.
 */
export const wipeAllFirebaseCloudData = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    // Delete all shop_records
    const recordsSnap = await getDocs(collection(db, 'shop_records'));
    const batch = writeBatch(db);
    recordsSnap.forEach((d) => {
      batch.delete(doc(db, 'shop_records', d.id));
    });

    // Delete all clients
    const clientsSnap = await getDocs(collection(db, 'clients'));
    clientsSnap.forEach((d) => {
      batch.delete(doc(db, 'clients', d.id));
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
