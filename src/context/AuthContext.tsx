import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { UserAccount, UserRole, ShopSecurityRules, FirebaseSyncState } from '../types';
import { sound } from '../utils/audio';
import { syncLocalDataToFirestore, wipeAllFirebaseCloudData } from '../utils/firebaseSync';

export const DEFAULT_SUPER_ADMIN: UserAccount = {
  id: 'user_super_admin_01',
  username: 'jonisaha',
  name: 'জনি সাহা (Joni Saha)',
  email: 'jonisaha.edu@gmail.com',
  phone: '01711-889900',
  role: 'super_admin',
  pin: '7788',
  password: 'admin1234@saha',
  status: 'active',
  permissions: {
    canDeleteAllData: true,
    canModifyRules: true,
    canManageUsers: true,
    canEditInventoryCost: true,
    canAddExpenses: true,
    canModifyPastLedgers: true,
    canCollectDues: true,
    canExportPdf: true,
    canDeleteDayHistory: true,
    canDeleteCustomerLedger: true,
  },
  createdAt: 1700000000000,
  avatarColor: 'from-amber-500 to-orange-600',
};

export const DEFAULT_USERS: UserAccount[] = [
  DEFAULT_SUPER_ADMIN,
  {
    id: 'user_manager_01',
    username: 'manager',
    name: 'রতন কুমার (ম্যানেজার)',
    email: 'manager@sahachicken.com',
    phone: '01812-345678',
    role: 'manager',
    pin: '1234',
    password: 'manager1234@saha',
    status: 'active',
    permissions: {
      canDeleteAllData: false,
      canModifyRules: false,
      canManageUsers: false,
      canEditInventoryCost: true,
      canAddExpenses: true,
      canModifyPastLedgers: true,
      canCollectDues: true,
      canExportPdf: true,
      canDeleteDayHistory: false,
      canDeleteCustomerLedger: false,
    },
    createdAt: 1700000000000,
    avatarColor: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'user_cashier_01',
    username: 'cashier',
    name: 'মিলন সাহা (ক্যাশিয়ার)',
    email: 'cashier@sahachicken.com',
    phone: '01911-223344',
    role: 'cashier',
    pin: '1122',
    password: 'cashier1234@saha',
    status: 'active',
    permissions: {
      canDeleteAllData: false,
      canModifyRules: false,
      canManageUsers: false,
      canEditInventoryCost: false,
      canAddExpenses: false,
      canModifyPastLedgers: false,
      canCollectDues: true,
      canExportPdf: true,
      canDeleteDayHistory: false,
      canDeleteCustomerLedger: false,
    },
    createdAt: 1700000000000,
    avatarColor: 'from-emerald-500 to-teal-600',
  },
];

export const DEFAULT_SHOP_RULES: ShopSecurityRules = {
  id: 'default_rules',
  shopNameBn: 'সাহা চিকেন সপ 🐥',
  shopNameEn: 'SAHA CHICKEN SHOP 🐥',
  shopTaglineBn: 'তাজা লোকাল দেশি ও সাদা মুরগি পাইকারি ও খুচরা বিক্রয় কেন্দ্র',
  shopTaglineEn: 'Fresh Desi & Broiler Chicken Wholesaler & Retailer',
  allowStaffQuickSales: true,
  requirePinForDueCollection: false,
  requireAdminForPastDayEdit: false,
  requireSuperAdminForDataWipe: true,
  allowStaffDeleteDayHistory: false, // Default: Only super admin can delete daily records
  allowStaffDeleteCustomerLedger: false, // Default: Only super admin can delete customer profiles/ledgers
  requirePinForRecordDeletion: true, // Default: Mandatory PIN check before deletion
  autoSyncIntervalMinutes: 2, // 2 minutes auto-sync specification
  allowDiscountUpto: 500,
  allowNegativeStockWarning: true,
  emergencyLockdown: false,
  lastUpdated: Date.now(),
  updatedBy: 'superadmin',
};

const USERS_STORAGE_KEY = 'saha_chicken_users_v2';
const CURRENT_USER_KEY = 'saha_chicken_current_user_v2';
const RULES_STORAGE_KEY = 'saha_chicken_rules_v2';

interface AuthContextType {
  currentUser: UserAccount | null;
  users: UserAccount[];
  rules: ShopSecurityRules;
  isLoggedIn: boolean;
  isSuperAdmin: boolean;
  isManager: boolean;
  isCashier: boolean;
  syncState: FirebaseSyncState;
  loginModalOpen: boolean;
  superAdminModalOpen: boolean;

  // Actions
  loginWithPasswordOrPin: (identifier: string, secret: string) => { success: boolean; message: string };
  logout: () => void;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  openSuperAdminModal: (defaultTab?: string) => void;
  closeSuperAdminModal: () => void;

  // User Management (Super Admin)
  createUserAccount: (userData: Omit<UserAccount, 'id' | 'createdAt'>) => { success: boolean; message: string; user?: UserAccount };
  updateUserAccount: (userId: string, updates: Partial<UserAccount>) => { success: boolean; message: string };
  deleteUserAccount: (userId: string) => { success: boolean; message: string };
  updateShopRules: (updates: Partial<ShopSecurityRules>) => void;

  // Sync controls
  triggerManualCloudSync: (getDataCallback: () => { records: any; clients: any; safetyThresholds: any }) => Promise<boolean>;
  
  // Master Delete All
  executeMasterDataWipe: (confirmPassword: string, wipeLocalCallback: () => void) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Users state
  const [users, setUsers] = useState<UserAccount[]>(() => {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Ensure Joni Saha superadmin exists with correct username
          const hasJoni = parsed.some((u: UserAccount) => u.username === 'jonisaha' || u.role === 'super_admin');
          if (hasJoni) {
            return parsed.map((u: UserAccount) =>
              u.role === 'super_admin'
                ? {
                    ...u,
                    username: 'jonisaha',
                    name: 'জনি সাহা (Joni Saha)',
                    email: 'jonisaha.edu@gmail.com',
                  }
                : u
            );
          }
          return [DEFAULT_SUPER_ADMIN, ...parsed.filter((u: UserAccount) => u.role !== 'super_admin')];
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_USERS;
  });

  // 2. Current User state (Starts locked on initial reload / launch to enforce security)
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  // 3. Shop Rules
  const [rules, setRules] = useState<ShopSecurityRules>(() => {
    try {
      const stored = localStorage.getItem(RULES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.id) return { ...DEFAULT_SHOP_RULES, ...parsed };
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_SHOP_RULES;
  });

  // 4. Modals - Login modal is open on initial load to mandate login
  const [loginModalOpen, setLoginModalOpen] = useState(true);
  const [superAdminModalOpen, setSuperAdminModalOpen] = useState(false);

  // 5. Firebase Sync State (ONE-TIME 2-minute post-login backup)
  const [syncState, setSyncState] = useState<FirebaseSyncState>({
    isSyncing: false,
    lastSyncTimestamp: null,
    nextAutoSyncSeconds: 120, // 2 minutes (120 seconds)
    syncError: null,
    isCloudConnected: true,
    syncedRecordsCount: 0,
    syncedClientsCount: 0,
    autoSyncEnabled: true,
    hasRunPostLoginBackup: false,
    backupStatus: 'countdown',
  });

  // Persistence effects
  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error(e);
    }
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(rules));
    } catch (e) {
      console.error(e);
    }
  }, [rules]);

  // Ref to hold data fetch callback for automated background backup
  const latestDataGetterRef = useRef<(() => { records: any; clients: any; safetyThresholds: any }) | null>(null);

  // Expose registration for data callback
  useEffect(() => {
    // Window helper so ShopContext can link its state
    (window as any).__getSahaShopDataForSync = () => {
      if (latestDataGetterRef.current) {
        return latestDataGetterRef.current();
      }
      return null;
    };
  }, []);

  // ONE-TIME 2-MINUTE AUTOMATIC BACKUP TIMER AFTER LOGIN
  useEffect(() => {
    if (!currentUser) {
      setSyncState((prev) => ({
        ...prev,
        backupStatus: 'idle',
        nextAutoSyncSeconds: 120,
      }));
      return;
    }

    // If one-time post-login backup already completed, don't restart interval
    if (syncState.hasRunPostLoginBackup) {
      return;
    }

    const intervalId = setInterval(async () => {
      setSyncState((prev) => {
        if (prev.hasRunPostLoginBackup || prev.backupStatus === 'completed') {
          clearInterval(intervalId);
          return prev;
        }

        if (prev.nextAutoSyncSeconds <= 1) {
          clearInterval(intervalId);
          // Trigger the 1-time 2-minute post-login backup
          triggerOneTimePostLoginBackup();
          return {
            ...prev,
            nextAutoSyncSeconds: 0,
            backupStatus: 'syncing',
            isSyncing: true,
          };
        }

        return {
          ...prev,
          nextAutoSyncSeconds: prev.nextAutoSyncSeconds - 1,
          backupStatus: 'countdown',
        };
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [currentUser?.id, syncState.hasRunPostLoginBackup]);

  // Execute the one-time backup after 2 minutes of login
  const triggerOneTimePostLoginBackup = async () => {
    const getter = (window as any).__getSahaShopDataForSync;
    if (getter) {
      const data = getter();
      if (data && data.records) {
        setSyncState((prev) => ({ ...prev, isSyncing: true, backupStatus: 'syncing', syncError: null }));
        const result = await syncLocalDataToFirestore(
          data.records,
          data.clients || [],
          data.safetyThresholds || { local_chicken: 15, white_chicken: 30 },
          rules,
          users,
          currentUser?.username || 'jonisaha'
        );

        setSyncState((prev) => ({
          ...prev,
          isSyncing: false,
          hasRunPostLoginBackup: true,
          backupStatus: result.success ? 'completed' : 'error',
          lastSyncTimestamp: result.success ? result.timestamp : prev.lastSyncTimestamp,
          syncedRecordsCount: result.recordsSynced,
          syncedClientsCount: result.clientsSynced,
          syncError: result.success ? null : (result.error || 'Firebase Backup failed'),
          isCloudConnected: result.success,
          nextAutoSyncSeconds: 0,
        }));

        if (result.success) {
          console.log(`[Firebase 1-Time 2-Min Backup] Successfully backed up ${result.recordsSynced} records and ${result.clientsSynced} clients to Firestore.`);
        }
      }
    }
  };

  const triggerManualCloudSync = async (getDataCallback: () => { records: any; clients: any; safetyThresholds: any }): Promise<boolean> => {
    latestDataGetterRef.current = getDataCallback;
    setSyncState((prev) => ({ ...prev, isSyncing: true, syncError: null }));
    sound.playClick();

    const data = getDataCallback();
    const result = await syncLocalDataToFirestore(
      data.records,
      data.clients,
      data.safetyThresholds,
      rules,
      users,
      currentUser?.username || 'manual_sync'
    );

    setSyncState((prev) => ({
      ...prev,
      isSyncing: false,
      hasRunPostLoginBackup: true,
      backupStatus: result.success ? 'completed' : 'error',
      lastSyncTimestamp: result.success ? result.timestamp : prev.lastSyncTimestamp,
      syncedRecordsCount: result.recordsSynced,
      syncedClientsCount: result.clientsSynced,
      syncError: result.success ? null : (result.error || 'Manual backup failed'),
      isCloudConnected: result.success,
    }));

    if (result.success) {
      sound.playSuccess();
    } else {
      sound.playWarning();
    }

    return result.success;
  };

  // Login handler: Supports username, email, PIN, or password
  const loginWithPasswordOrPin = (identifier: string, secret: string): { success: boolean; message: string } => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanSecret = secret.trim();

    // Match by username, email, or PIN/password
    const targetUser = users.find(
      (u) =>
        u.username.toLowerCase() === cleanId ||
        (cleanId === 'superadmin' && u.role === 'super_admin') ||
        (cleanId === 'jonisaha' && u.role === 'super_admin') ||
        u.email.toLowerCase() === cleanId ||
        (cleanId === '' && (u.pin === cleanSecret || u.password === cleanSecret))
    );

    if (!targetUser) {
      sound.playWarning();
      return { success: false, message: 'ব্যবহারকারীর নাম বা ইমেল সঠিক নয় (Invalid User)' };
    }

    if (targetUser.status === 'suspended') {
      sound.playWarning();
      return { success: false, message: 'এই অ্যাকাউন্টটি বর্তমানে স্থগিত করা আছে (Account Suspended)' };
    }

    // Check password or PIN
    const isValid = targetUser.password === cleanSecret || targetUser.pin === cleanSecret;
    if (!isValid) {
      sound.playWarning();
      return { success: false, message: 'পাসওয়ার্ড অথবা পিন (PIN) ভুল হয়েছে' };
    }

    const updatedUser = {
      ...targetUser,
      lastLoginAt: Date.now(),
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    // Save session in localStorage for second-time automatic login
    try {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    } catch (e) {
      console.error(e);
    }

    // Start 1-time 2-minute backup countdown upon fresh login
    setSyncState((prev) => ({
      ...prev,
      hasRunPostLoginBackup: false,
      backupStatus: 'countdown',
      nextAutoSyncSeconds: 120, // 2 minutes
    }));

    sound.playSuccess();
    setLoginModalOpen(false);
    return { success: true, message: `স্বাগতম, ${updatedUser.name}` };
  };

  const logout = () => {
    sound.playClick();
    setCurrentUser(null);
    setLoginModalOpen(true);
  };

  const openLoginModal = () => {
    sound.playClick();
    setLoginModalOpen(true);
  };

  const closeLoginModal = () => {
    setLoginModalOpen(false);
  };

  const openSuperAdminModal = () => {
    sound.playClick();
    setSuperAdminModalOpen(true);
  };

  const closeSuperAdminModal = () => {
    setSuperAdminModalOpen(false);
  };

  // User Management for Super Admin
  const createUserAccount = (userData: Omit<UserAccount, 'id' | 'createdAt'>): { success: boolean; message: string; user?: UserAccount } => {
    if (currentUser?.role !== 'super_admin') {
      return { success: false, message: 'শুধুমাত্র সুপার অ্যাডমিন নতুন অ্যাকাউন্ট তৈরি করতে পারেন।' };
    }

    const exists = users.some((u) => u.username.toLowerCase() === userData.username.trim().toLowerCase());
    if (exists) {
      return { success: false, message: 'এই ইউজারনেম ইতিমধ্যে ব্যবহৃত হয়েছে।' };
    }

    const newUser: UserAccount = {
      ...userData,
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      username: userData.username.trim().toLowerCase(),
      name: userData.name.trim(),
      email: userData.email.trim(),
      pin: userData.pin.trim() || '1234',
      password: userData.password.trim() || 'pass1234',
      createdAt: Date.now(),
    };

    setUsers((prev) => [...prev, newUser]);
    sound.playSuccess();
    return { success: true, message: 'অ্যাকাউন্ট সফলভাবে তৈরি করা হয়েছে!', user: newUser };
  };

  const updateUserAccount = (userId: string, updates: Partial<UserAccount>): { success: boolean; message: string } => {
    if (currentUser?.role !== 'super_admin' && currentUser?.id !== userId) {
      return { success: false, message: 'অ্যাক্সেস সংরক্ষিত নয়।' };
    }

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, ...updates };
          if (currentUser?.id === userId) {
            setCurrentUser(updated);
          }
          return updated;
        }
        return u;
      })
    );

    sound.playSuccess();
    return { success: true, message: 'পাসপোর্ট / ক্রেডেনশিয়াল সফলভাবে পরিবর্তন করা হয়েছে!' };
  };

  const deleteUserAccount = (userId: string): { success: boolean; message: string } => {
    if (currentUser?.role !== 'super_admin') {
      return { success: false, message: 'শুধুমাত্র সুপার অ্যাডমিন অ্যাকাউন্ট মুছতে পারেন।' };
    }

    if (userId === currentUser.id) {
      return { success: false, message: 'আপনি নিজের বর্তমান সুপার অ্যাডমিন অ্যাকাউন্ট মুছতে পারবেন না।' };
    }

    setUsers((prev) => prev.filter((u) => u.id !== userId));
    sound.playDelete();
    return { success: true, message: 'অ্যাকাউন্টটি মুছে ফেলা হয়েছে।' };
  };

  const updateShopRules = (updates: Partial<ShopSecurityRules>) => {
    if (currentUser?.role !== 'super_admin') return;

    setRules((prev) => ({
      ...prev,
      ...updates,
      lastUpdated: Date.now(),
      updatedBy: currentUser.username,
    }));
    sound.playSuccess();
  };

  // SUPER ADMIN MASTER RESET: Delete all data at once
  const executeMasterDataWipe = async (confirmPassword: string, wipeLocalCallback: () => void): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'super_admin') {
      return { success: false, message: 'শুধুমাত্র সুপার অ্যাডমিন সমস্ত ডেটা মুছতে পারেন।' };
    }

    if (currentUser.password !== confirmPassword.trim() && currentUser.pin !== confirmPassword.trim()) {
      sound.playWarning();
      return { success: false, message: 'সুপার অ্যাডমিন পাসওয়ার্ড সঠিক নয়।' };
    }

    sound.playDelete();

    // 1. Wipe Firebase Firestore collections
    const cloudRes = await wipeAllFirebaseCloudData();

    // 2. Wipe Local state & storage
    wipeLocalCallback();

    setSyncState((prev) => ({
      ...prev,
      syncedRecordsCount: 0,
      syncedClientsCount: 0,
      lastSyncTimestamp: Date.now(),
    }));

    return {
      success: true,
      message: cloudRes.success
        ? 'সকল ক্লাউড ডেটা ও লোকাল হিসাব সম্পূর্ণরূপে মুছে ফেলা হয়েছে!'
        : 'লোকাল ডেটা মুছে গেছে, কিন্তু ক্লাউড মুছতে আংশিক ত্রুটি হয়েছে: ' + (cloudRes.error || ''),
    };
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        rules,
        isLoggedIn: !!currentUser,
        isSuperAdmin: currentUser?.role === 'super_admin',
        isManager: currentUser?.role === 'manager' || currentUser?.role === 'super_admin',
        isCashier: currentUser?.role === 'cashier',
        syncState,
        loginModalOpen,
        superAdminModalOpen,
        loginWithPasswordOrPin,
        logout,
        openLoginModal,
        closeLoginModal,
        openSuperAdminModal,
        closeSuperAdminModal,
        createUserAccount,
        updateUserAccount,
        deleteUserAccount,
        updateShopRules,
        triggerManualCloudSync,
        executeMasterDataWipe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
