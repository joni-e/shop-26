import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import {
  ShieldAlert,
  Users,
  Key,
  Sliders,
  Cloud,
  Trash2,
  X,
  Plus,
  Edit2,
  Check,
  AlertTriangle,
  RefreshCw,
  Clock,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  UserX,
  Sparkles,
  Server,
  Database,
  CheckCircle2,
  ShieldCheck,
  Download,
  Upload,
  HardDrive,
  FileJson,
  FileCheck,
  RefreshCcw,
  Layers,
  Package,
  Building2,
} from 'lucide-react';
import { UserAccount, UserRole } from '../types';
import { validateBackupPackage, BackupPackage } from '../utils/backupSystem';

export const SuperAdminModal: React.FC = () => {
  const {
    superAdminModalOpen,
    closeSuperAdminModal,
    currentUser,
    users,
    rules,
    createUserAccount,
    updateUserAccount,
    deleteUserAccount,
    updateShopRules,
    syncState,
    triggerManualCloudSync,
    executeMasterDataWipe,
  } = useAuth();

  const {
    records,
    clients,
    safetyThresholds,
    wipeAllShopDataLocally,
    deleteDummyData,
    exportLocalBackup,
    restoreLocalBackupPackage,
    products,
    suppliers,
    openAddProduct,
    openEditProduct,
    deleteProductConfig,
    openAddSupplier,
    openEditSupplier,
    deleteSupplierProfile,
    language,
  } = useShop();

  const [activeTab, setActiveTab] = useState<'users' | 'products_suppliers' | 'passports' | 'rules' | 'sync' | 'backup' | 'danger'>('users');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New User Form State
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('manager');
  const [newPin, setNewPin] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Account Delete Confirmation Modal State
  const [deletingUser, setDeletingUser] = useState<UserAccount | null>(null);

  // Edit Passport / Password State
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [editPin, setEditPin] = useState('');
  const [editName, setEditName] = useState('');
  const [showSecrets, setShowSecrets] = useState(false);

  // Local Backup & Restore State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stagedBackupPackage, setStagedBackupPackage] = useState<BackupPackage | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  // Dummy Data Deletion State
  const [isDeletingDummy, setIsDeletingDummy] = useState(false);
  const [dummyConfirmPin, setDummyConfirmPin] = useState('');
  const [showDummyConfirmModal, setShowDummyConfirmModal] = useState(false);

  // Danger Zone Confirmation State
  const [wipeConfirmText, setWipeConfirmText] = useState('');
  const [wipePassword, setWipePassword] = useState('');
  const [isWiping, setIsWiping] = useState(false);

  if (!superAdminModalOpen || currentUser?.role !== 'super_admin') return null;

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newName.trim()) {
      showToast('error', 'ইউজারনেম এবং নাম পূরণ করুন।');
      return;
    }

    const res = createUserAccount({
      username: newUsername,
      name: newName,
      email: newEmail || `${newUsername}@sahachicken.com`,
      phone: newPhone,
      role: newRole,
      pin: newPin || '1234',
      password: newPassword || 'pass1234@saha',
      status: 'active',
      permissions: {
        canDeleteAllData: newRole === 'super_admin',
        canModifyRules: newRole === 'super_admin',
        canManageUsers: newRole === 'super_admin',
        canEditInventoryCost: newRole !== 'cashier',
        canAddExpenses: newRole !== 'cashier',
        canModifyPastLedgers: newRole !== 'cashier',
        canCollectDues: true,
        canExportPdf: true,
        canDeleteDayHistory: newRole === 'super_admin',
        canDeleteCustomerLedger: newRole === 'super_admin',
      },
    });

    if (res.success) {
      showToast('success', res.message);
      setIsAddingUser(false);
      setNewUsername('');
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewPin('1234');
      setNewPassword('pass1234@saha');
    } else {
      showToast('error', res.message);
    }
  };

  const handleDeleteUserConfirm = () => {
    if (!deletingUser) return;
    const res = deleteUserAccount(deletingUser.id);
    if (res.success) {
      showToast('success', `${deletingUser.name} অ্যাকাউন্টটি সফলভাবে মুছে ফেলা হয়েছে।`);
      setDeletingUser(null);
    } else {
      showToast('error', res.message);
    }
  };

  const startEditPassport = (user: UserAccount) => {
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditPassword(user.password);
    setEditPin(user.pin);
  };

  const saveEditedPassport = (userId: string) => {
    if (!editPassword.trim() || !editPin.trim()) {
      showToast('error', 'পাসওয়ার্ড এবং পিন খালি রাখা যাবে না।');
      return;
    }

    const res = updateUserAccount(userId, {
      name: editName,
      password: editPassword,
      pin: editPin,
    });

    if (res.success) {
      showToast('success', res.message);
      setEditingUserId(null);
    } else {
      showToast('error', res.message);
    }
  };

  const handleManualSync = async () => {
    const success = await triggerManualCloudSync(() => ({
      records,
      clients,
      safetyThresholds,
    }));

    if (success) {
      showToast('success', 'Firebase Firestore ক্লাউডে সমস্ত ডেটা সফলভাবে ব্যাকআপ সম্পন্ন হয়েছে!');
    } else {
      showToast('error', 'ক্লাউড ব্যাকআপ করতে ব্যর্থ হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করুন।');
    }
  };

  // 1. Export Local Backup JSON
  const handleExportBackupClick = () => {
    try {
      exportLocalBackup(currentUser?.name || 'Joni Saha (Super Admin)');
      showToast('success', 'লোকাল ব্যাকআপ .json ফাইল সফলভাবে তৈরি ও ডাউনলোড হয়েছে!');
    } catch (err: any) {
      showToast('error', 'ব্যাকআপ ফাইল তৈরিতে সমস্যা হয়েছে: ' + err.message);
    }
  };

  // 2. Select & Parse Restore File
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        const validation = validateBackupPackage(parsed);

        if (validation.valid && validation.package) {
          setStagedBackupPackage(validation.package);
          showToast('success', validation.message);
        } else {
          showToast('error', validation.message || 'অবৈধ ব্যাকআপ ফাইল!');
        }
      } catch {
        showToast('error', 'ফাইলটি সঠিক JSON ফরম্যাটে নেই!');
      }
    };
    reader.readAsText(file);
    // Reset file input value
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 3. Confirm and Apply Staged Restore
  const handleApplyStagedRestore = () => {
    if (!stagedBackupPackage) return;
    setIsRestoring(true);
    setTimeout(() => {
      const res = restoreLocalBackupPackage(stagedBackupPackage);
      setIsRestoring(false);
      if (res.success) {
        showToast('success', res.message);
        setStagedBackupPackage(null);
      } else {
        showToast('error', res.message);
      }
    }, 400);
  };

  // 4. Delete Dummy / Seed Data Handler
  const handleDeleteDummyData = () => {
    if (dummyConfirmPin !== (currentUser?.pin || '1234') && dummyConfirmPin !== (currentUser?.password || 'pass1234@saha')) {
      showToast('error', 'সুপার অ্যাডমিন পিন বা পাসওয়ার্ড সঠিক নয়!');
      return;
    }

    setIsDeletingDummy(true);
    setTimeout(() => {
      const res = deleteDummyData();
      setIsDeletingDummy(false);
      setShowDummyConfirmModal(false);
      setDummyConfirmPin('');
      if (res.success) {
        showToast('success', res.message);
      } else {
        showToast('error', res.message);
      }
    }, 500);
  };

  const handleExecuteWipe = async () => {
    if (wipeConfirmText !== 'DELETE ALL') {
      showToast('error', 'নিশ্চিতকরণের জন্য সঠিকভাবে "DELETE ALL" লিখুন।');
      return;
    }

    if (!wipePassword) {
      showToast('error', 'সুপার অ্যাডমিন পাসওয়ার্ড প্রদান করুন।');
      return;
    }

    setIsWiping(true);
    const res = await executeMasterDataWipe(wipePassword, () => {
      wipeAllShopDataLocally();
    });

    setIsWiping(false);
    if (res.success) {
      showToast('success', res.message);
      setWipeConfirmText('');
      setWipePassword('');
      setTimeout(() => {
        closeSuperAdminModal();
      }, 1500);
    } else {
      showToast('error', res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div
        id="super-admin-control-modal"
        className="w-full max-w-4xl glass-panel rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/15"
      >
        {/* Top Ribbon */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-gradient-to-r from-amber-500/20 via-slate-900/80 to-slate-950/90">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 ring-2 ring-white/20">
              <ShieldAlert className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white tracking-tight">
                  জনি সাহা (Joni Saha) • সুপার অ্যাডমিন কন্ট্রোল হাব
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/25 text-amber-200 border border-amber-400/40">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-300">
                SAHA CHICKEN SHOP 🐥 (সাহা চিকেন সপ 🐥) • অ্যাকাউন্ট ও ক্লাউড ডাটাবেস নিরাপত্তা
              </p>
            </div>
          </div>

          <button
            id="close-super-admin-modal-btn"
            onClick={closeSuperAdminModal}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors border border-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`px-6 py-2.5 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top duration-150 ${
              feedback.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-300 border-b border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-300 border-b border-rose-500/30'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Tab Navigation Bar */}
        <div className="flex items-center gap-2 px-6 py-3 bg-slate-950/60 border-b border-white/10 overflow-x-auto">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'users'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>অ্যাকাউন্ট ডিলিট ও ম্যানেজমেন্ট ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('products_suppliers')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'products_suppliers'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>পণ্য ও সাপ্লায়ার নিয়ন্ত্রণ ({products.length} / {suppliers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('passports')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'passports'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>পাসপোর্ট ও PIN পরিবর্তন</span>
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'rules'
                ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>দোকানের পলিসি ও নিয়ম</span>
          </button>

          <button
            onClick={() => setActiveTab('sync')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'sync'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Firebase ক্লাউড ব্যাকআপ</span>
          </button>

          <button
            id="super-admin-tab-backup-btn"
            onClick={() => setActiveTab('backup')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'backup'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>লোকাল ব্যাকআপ ও রিস্টোর (.JSON)</span>
          </button>

          <button
            onClick={() => setActiveTab('danger')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'danger'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20 font-black'
                : 'text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>ডেটা ওয়াইপ ও ডামি ডেটা ডিলিট</span>
          </button>
        </div>

        {/* Tab Body Contents */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: USERS & ACCOUNT DELETION */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>কর্মী ও ম্যানেজার অ্যাকাউন্ট তালিকা</span>
                    <span className="text-xs text-amber-300/80">({users.length} টি অ্যাকাউন্ট সক্রিয়)</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    সুপার অ্যাডমিন হিসেবে আপনি যেকোনো অ্যাকাউন্ট মুছতে (Delete), স্থগিত বা নতুন তৈরি করতে পারেন
                  </p>
                </div>

                <button
                  id="super-admin-add-user-btn"
                  onClick={() => setIsAddingUser(!isAddingUser)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{isAddingUser ? 'বাতিল' : 'নতুন অ্যাকাউন্ট তৈরি'}</span>
                </button>
              </div>

              {/* Add User Form Drawer */}
              {isAddingUser && (
                <form
                  onSubmit={handleCreateUser}
                  className="p-5 rounded-2xl glass-panel border border-amber-400/30 space-y-4 animate-in slide-in-from-top-2 duration-150"
                >
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>নতুন কর্মী/ম্যানেজার অ্যাকাউন্ট তথ্য</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        ব্যবহারকারীর পূর্ণ নাম *
                      </label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="e.g. সুব্রত সাহা"
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        ইউজারনেম (Login ID) *
                      </label>
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="e.g. subrata_saha"
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        ভূমিকা / রোল (Role) *
                      </label>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as UserRole)}
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs cursor-pointer"
                      >
                        <option value="manager" className="bg-slate-900 text-white">ম্যানেজার (Manager - Full POS & Expenses)</option>
                        <option value="cashier" className="bg-slate-900 text-white">ক্যাশিয়ার (Cashier - Sales & Due Collection)</option>
                        <option value="super_admin" className="bg-slate-900 text-white">সুপার অ্যাডমিন (Super Admin - All Controls)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        মোবাইল নম্বর
                      </label>
                      <input
                        type="text"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        placeholder="017xxxxxxxx"
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        দ্রুত PIN কোড *
                      </label>
                      <input
                        type="text"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="4-digit PIN"
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">
                        লগইন পাসপোর্ট / পাসওয়ার্ড *
                      </label>
                      <input
                        type="text"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingUser(false)}
                      className="px-3.5 py-1.5 rounded-xl glass-btn text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs cursor-pointer shadow-md"
                    >
                      অ্যাকাউন্ট সংরক্ষণ করুন
                    </button>
                  </div>
                </form>
              )}

              {/* Users Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {users.map((user) => {
                  const isCurrent = currentUser?.id === user.id;
                  const isSuper = user.role === 'super_admin';

                  return (
                    <div
                      key={user.id}
                      className="p-4 rounded-2xl glass-card border border-white/10 flex flex-col justify-between gap-3 hover:border-amber-400/30 transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${
                              user.avatarColor || 'from-amber-500 to-orange-600'
                            } flex items-center justify-center text-slate-950 font-black text-sm shadow-md ring-1 ring-white/20`}
                          >
                            {user.role === 'super_admin' ? '👑' : user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">{user.name}</span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                                  বর্তমান লগইন (You)
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 font-mono">@{user.username}</div>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isSuper
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : user.role === 'manager'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          }`}
                        >
                          {isSuper ? 'সুপার অ্যাডমিন' : user.role === 'manager' ? 'ম্যানেজার' : 'ক্যাশিয়ার'}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 space-y-1 bg-slate-950/60 p-2.5 rounded-xl border border-white/5 font-mono">
                        <div className="flex justify-between">
                          <span>লগইন PIN:</span>
                          <strong className="text-amber-400">•••• ({user.pin.slice(-2)})</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>ফোন:</span>
                          <span>{user.phone || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>স্ট্যাটাস:</span>
                          <span
                            className={`font-bold ${
                              user.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {user.status === 'active' ? 'সক্রিয় (Active)' : 'স্থগিত (Suspended)'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <button
                          onClick={() => {
                            setActiveTab('passports');
                            startEditPassport(user);
                          }}
                          className="px-2.5 py-1 rounded-lg glass-btn hover:bg-white/15 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Key className="w-3 h-3 text-amber-400" />
                          <span>পাসপোর্ট / PIN বদলান</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {!isCurrent && (
                            <>
                              <button
                                onClick={() =>
                                  updateUserAccount(user.id, {
                                    status: user.status === 'active' ? 'suspended' : 'active',
                                  })
                                }
                                className={`p-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                                  user.status === 'active'
                                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                                }`}
                                title={user.status === 'active' ? 'স্থগিত করুন' : 'সক্রিয় করুন'}
                              >
                                {user.status === 'active' ? (
                                  <UserX className="w-3.5 h-3.5" />
                                ) : (
                                  <UserCheck className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {!isSuper && (
                                <button
                                  onClick={() => setDeletingUser(user)}
                                  className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-300 hover:text-rose-200 border border-rose-500/30 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                  title="অ্যাকাউন্ট মুছে ফেলুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>ডিলিট</span>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Account Deletion Confirmation Modal */}
              {deletingUser && (
                <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
                  <div className="w-full max-w-sm glass-panel rounded-3xl p-5 border border-rose-500/40 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
                    <div className="flex items-center gap-3 text-rose-400">
                      <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
                        <Trash2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">অ্যাকাউন্ট ডিলিট নিশ্চিতকরণ</h4>
                        <p className="text-xs text-rose-300">সুপার অ্যাডমিন অনুমতি প্রয়োজন</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300">
                      আপনি কি নিশ্চিত যে <strong className="text-white">"{deletingUser.name}"</strong> (@{deletingUser.username}) অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান?
                    </p>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setDeletingUser(null)}
                        className="px-3.5 py-1.5 rounded-xl glass-btn text-slate-300 text-xs font-bold cursor-pointer"
                      >
                        বাতিল
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteUserConfirm}
                        className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer shadow-md shadow-rose-950/50"
                      >
                        হ্যাঁ, মুছে ফেলুন
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: PRODUCTS & SUPPLIERS CONTROL */}
          {activeTab === 'products_suppliers' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Package className="w-4 h-4 text-emerald-400" />
                    <span>পণ্য ও সাপ্লায়ার সুপার-অ্যাডমিন নিয়ন্ত্রণ হাব</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    দোকানের সমস্ত মুরগি ও পণ্য আইটেম, বেস ক্রয়/বিক্রয় রেট এবং সাপ্লায়ার তালিকা সরাসরি যুক্ত ও সম্পাদনা করুন
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={openAddProduct}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/40 transition-all active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ নতুন পণ্য</span>
                  </button>
                  <button
                    onClick={openAddSupplier}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-950/40 transition-all active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ নতুন সাপ্লায়ার</span>
                  </button>
                </div>
              </div>

              {/* Products Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5" />
                    <span>আইটেম ও পণ্য তালিকা ({products.length})</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">ডিফল্ট রেট ও ক্যাটাগরি কনফিগারেশন</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span>{prod.nameBn}</span>
                              <span className="text-[10px] text-slate-400 font-normal">({prod.nameEn})</span>
                            </h5>
                            <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                              {prod.category === 'poultry' ? 'পোল্ট্রি' : prod.category === 'meat' ? 'মাংস' : prod.category === 'feed' ? 'ফিড' : 'অন্যান্য'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditProduct(prod)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 transition-colors"
                              title="সম্পাদনা করুন"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {prod.id !== 'local_chicken' && prod.id !== 'white_chicken' && (
                              <button
                                onClick={() => {
                                  if (confirm(`আপনি কি নিশ্চিত যে "${prod.nameBn}" পণ্যটি ডিলিট করতে চান?`)) {
                                    const res = deleteProductConfig(prod.id);
                                    setFeedback({ type: res.success ? 'success' : 'error', text: res.message });
                                  }
                                }}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/50 text-rose-400 transition-colors"
                                title="মুছে ফেলুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
                          <div className="p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
                            <span className="text-slate-400 block text-[10px]">ক্রয় দর</span>
                            <span className="font-mono font-bold text-amber-400">৳{prod.defaultCostPricePerKg}/কেজি</span>
                          </div>
                          <div className="p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
                            <span className="text-slate-400 block text-[10px]">বিক্রয় দর</span>
                            <span className="font-mono font-bold text-emerald-400">৳{prod.defaultSellingPricePerKg}/কেজি</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suppliers Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>সাপ্লায়ার / ডিলার প্রোফাইল ({suppliers.length})</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">বকেয়া ও সরবরাহকারী রেকর্ড</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {suppliers.map((supp) => (
                    <div
                      key={supp.id}
                      className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h5 className="text-xs font-bold text-white">{supp.name}</h5>
                            {supp.company && (
                              <span className="text-[11px] text-slate-400 block">{supp.company}</span>
                            )}
                            <span className="text-[11px] text-slate-300 font-mono block mt-0.5">
                              📞 {supp.phone || 'মোবাইল নেই'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditSupplier(supp)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 transition-colors"
                              title="সম্পাদনা করুন"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`আপনি কি নিশ্চিত যে "${supp.name}" সাপ্লায়ার প্রোফাইলটি ডিলিট করতে চান?`)) {
                                  const res = deleteSupplierProfile(supp.id);
                                  setFeedback({ type: res.success ? 'success' : 'error', text: res.message });
                                }
                              }}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/50 text-rose-400 transition-colors"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
                          <div className="p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
                            <span className="text-slate-400 block text-[10px]">মোট ক্রয়</span>
                            <span className="font-mono font-bold text-slate-200">৳{supp.totalPurchasesAmount || 0}</span>
                          </div>
                          <div className="p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
                            <span className="text-slate-400 block text-[10px]">বকেয়া ব্যালেন্স</span>
                            <span className={`font-mono font-bold ${supp.currentDueToSupplier > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                              ৳{supp.currentDueToSupplier || 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PASSPORTS & CREDENTIALS */}
          {activeTab === 'passports' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-400" />
                  <span>পাসপোর্ট ও পাসওয়ার্ড মডিফিকেশন হাব</span>
                </h3>
                <p className="text-xs text-slate-400">
                  জনি সাহা (সুপার অ্যাডমিন) সহ যেকোনো ব্যবহারকারীর গোপন পাসওয়ার্ড এবং PIN তাত্ক্ষণিকভাবে পরিবর্তন করুন
                </p>
              </div>

              <div className="space-y-4">
                {users.map((user) => {
                  const isEditingThis = editingUserId === user.id;

                  return (
                    <div
                      key={user.id}
                      className={`p-5 rounded-2xl glass-card border transition-all ${
                        isEditingThis
                          ? 'border-amber-400/60 shadow-xl ring-1 ring-amber-400/30'
                          : 'border-white/10'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-400 font-bold">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white flex items-center gap-2">
                              <span>{user.name}</span>
                              <span className="text-xs font-mono text-slate-400">(@{user.username})</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              ভূমিকা: {user.role === 'super_admin' ? 'সুপার অ্যাডমিন' : user.role === 'manager' ? 'ম্যানেজার' : 'ক্যাশিয়ার'}
                            </div>
                          </div>
                        </div>

                        {!isEditingThis ? (
                          <button
                            onClick={() => startEditPassport(user)}
                            className="px-3 py-1.5 rounded-xl glass-btn hover:bg-white/15 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-white/10"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>পাসওয়ার্ড পরিবর্তন করুন</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingUserId(null)}
                              className="px-3 py-1.5 rounded-xl glass-btn text-slate-300 text-xs font-bold cursor-pointer"
                            >
                              বাতিল
                            </button>
                            <button
                              onClick={() => saveEditedPassport(user.id)}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer shadow-md"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span>আপডেট সেভ করুন</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditingThis ? (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/10 animate-in fade-in duration-150">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-300 mb-1">
                              প্রদর্শিত নাম
                            </label>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-300 mb-1">
                              নতুন পাসওয়ার্ড / পাসপোর্ট
                            </label>
                            <div className="relative">
                              <input
                                type={showSecrets ? 'text' : 'password'}
                                value={editPassword}
                                onChange={(e) => setEditPassword(e.target.value)}
                                className="w-full px-3 py-2 pr-8 rounded-xl glass-input text-xs font-mono"
                              />
                              <button
                                type="button"
                                onClick={() => setShowSecrets(!showSecrets)}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                              >
                                {showSecrets ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-300 mb-1">
                              নতুন ৪-সংখ্যার PIN
                            </label>
                            <input
                              type="text"
                              maxLength={6}
                              value={editPin}
                              onChange={(e) => setEditPin(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/40 px-3 py-2 rounded-xl font-mono border border-white/5">
                          <div>
                            বর্তমান পাসপোর্ট: <span className="text-slate-200">••••••••••</span>
                          </div>
                          <div>
                            PIN: <span className="text-amber-400">•••• ({user.pin.slice(-2)})</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: SYSTEM RULES */}
          {activeTab === 'rules' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-purple-400" />
                  <span>দোকান নিরাপত্তা ও ব্যবসায়িক পলিসি</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Firebase ডেটাবেসে সংরক্ষিত সিস্টেম রুলস এবং ক্যাশিয়ারদের অনুমতি সীমা
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl glass-card border border-white/10 space-y-3">
                  <div className="text-xs font-bold text-white">পোস্ট-লগইন ব্যাকআপ সিস্টেম পলিসি</div>
                  <p className="text-[11px] text-slate-400">
                    সার্ভার অপটিমাইজেশনের জন্য লগইন সফল হওয়ার ২ মিনিট পর ১-বার সম্পূর্ণ ব্যাকআপ নেওয়া হয়
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-mono font-bold border border-amber-500/30">
                      1-Time Backup (2 Min Post Login)
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl glass-card border border-white/10 space-y-3">
                  <div className="text-xs font-bold text-white">সর্বোচ্চ ছাড়ের সীমা (Max Discount Cap)</div>
                  <p className="text-[11px] text-slate-400">
                    বিক্রয়ে একবারে কত টাকা পর্যন্ত ছাড় দেওয়ার অনুমতি থাকবে
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={5000}
                      step={50}
                      value={rules.allowDiscountUpto || 500}
                      onChange={(e) =>
                        updateShopRules({ allowDiscountUpto: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-32 px-3 py-2 rounded-xl glass-input text-xs font-mono text-center font-bold"
                    />
                    <span className="text-xs font-bold text-emerald-300">টাকা (Tk)</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl glass-card border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">ক্যাশিয়ারদের সরাসরি বিক্রয় অনুমতি</div>
                    <p className="text-[11px] text-slate-400">
                      ক্যাশিয়াররা দ্রুত রসিদ তৈরি করতে পারবেন
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.allowStaffQuickSales}
                    onChange={(e) => updateShopRules({ allowStaffQuickSales: e.target.checked })}
                    className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                  />
                </div>

                {/* 1. STAFF DELETE DAY RECORDS POLICY */}
                <div className="p-4 rounded-2xl glass-card border border-amber-500/20 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>ম্যানেজার/স্টাফদের দিন (Daily Records) ডিলিট পলিসি</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      বন্ধ থাকলে <strong className="text-amber-300">শুধুমাত্র সুপার অ্যাডমিন (Joni Saha)</strong> হিসাবের দিন ডিলিট করতে পারবেন
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.allowStaffDeleteDayHistory ?? false}
                    onChange={(e) => updateShopRules({ allowStaffDeleteDayHistory: e.target.checked })}
                    className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                  />
                </div>

                {/* 2. STAFF DELETE CUSTOMER LEDGER POLICY */}
                <div className="p-4 rounded-2xl glass-card border border-amber-500/20 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      <span>ম্যানেজার/স্টাফদের গ্রাহকদের খাতা (Customer Ledger) ডিলিট পলিসি</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      বন্ধ থাকলে <strong className="text-amber-300">শুধুমাত্র সুপার অ্যাডমিন</strong> গ্রাহক খাতা প্রোফাইল ডিলিট করতে পারবেন
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.allowStaffDeleteCustomerLedger ?? false}
                    onChange={(e) => updateShopRules({ allowStaffDeleteCustomerLedger: e.target.checked })}
                    className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                  />
                </div>

                {/* 3. REQUIRE SECURITY PIN FOR DELETION */}
                <div className="p-4 rounded-2xl glass-card border border-rose-500/20 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
                      <span>ডিলিটের সময় সিকিউরিটি PIN ভেরিফিকেশন</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      ভুলবশত ডিলিট ঠেকাতে দিন বা খাতা মোছার আগে ইউজারের ৪-সংখ্যার PIN বাধ্যতামূলক করা হবে
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.requirePinForRecordDeletion ?? true}
                    onChange={(e) => updateShopRules({ requirePinForRecordDeletion: e.target.checked })}
                    className="w-5 h-5 accent-rose-500 rounded cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-2xl glass-card border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">জরুরী দোকান লকডাউন (Emergency Lockdown)</div>
                    <p className="text-[11px] text-slate-400">
                      শুধুমাত্র সুপার অ্যাডমিন ব্যতীত অন্য সব অ্যাকাউন্ট সাময়িক লক থাকবে
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.emergencyLockdown}
                    onChange={(e) => updateShopRules({ emergencyLockdown: e.target.checked })}
                    className="w-5 h-5 accent-rose-500 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: FIREBASE CLOUD BACKUP & 1-TIME 2-MIN SYSTEM */}
          {activeTab === 'sync' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-cyan-400" />
                  <span>Firebase ক্লাউড ডাটাবেস ও মডার্ন ব্যাকআপ সিস্টেম</span>
                </h3>
                <p className="text-xs text-slate-400">
                  সার্ভার লোড না দিয়ে লগইনের ২ মিনিট পর ১-বার স্বয়ংক্রিয় ব্যাকআপ ও অন-ডিমান্ড ব্যাকআপ সুবিধা
                </p>
              </div>

              {/* 1-Time 2-Min Post Login Card */}
              <div className="p-5 rounded-3xl glass-card border border-cyan-500/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-md">
                    {syncState.hasRunPostLoginBackup ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    ) : (
                      <Clock className="w-6 h-6 text-amber-400 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs text-cyan-300 font-bold uppercase tracking-wider flex items-center gap-2">
                      <span>পোস্ট-লগইন ১-বার স্বয়ংক্রিয় ক্লাউড ব্যাকআপ</span>
                      {syncState.hasRunPostLoginBackup ? (
                        <span className="px-2 py-0.2 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          সম্পন্ন (Completed)
                        </span>
                      ) : (
                        <span className="px-2 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          কাউন্টডাউন চলছে
                        </span>
                      )}
                    </div>

                    <div className="text-xl font-black text-white font-mono mt-1">
                      {syncState.hasRunPostLoginBackup ? (
                        <span className="text-emerald-400 flex items-center gap-1.5">
                          <span>✅ ব্যাকআপ সুরক্ষিত (Cloud Synced)</span>
                        </span>
                      ) : (
                        <span>
                          {Math.floor(syncState.nextAutoSyncSeconds / 60)} মিনিট {syncState.nextAutoSyncSeconds % 60} সেকেন্ড পর ব্যাকআপ হবে
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {syncState.lastSyncTimestamp
                        ? `সর্বশেষ সফল ব্যাকআপ: ${new Date(syncState.lastSyncTimestamp).toLocaleTimeString()}`
                        : 'এখনও ক্লাউড ব্যাকআপ সম্পন্ন হয়নি'}
                    </div>
                  </div>
                </div>

                <button
                  id="super-admin-manual-sync-btn"
                  onClick={handleManualSync}
                  disabled={syncState.isSyncing}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
                  <span>{syncState.isSyncing ? 'ব্যাকআপ হচ্ছে...' : 'এখনই ব্যাকআপ করুন (Backup Now)'}</span>
                </button>
              </div>

              {/* Sync Statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-2xl glass-card border border-white/10">
                  <div className="text-xs text-slate-400 font-medium">দৈনিক হিসাব রেকর্ডস</div>
                  <div className="text-xl font-black text-white font-mono mt-1">
                    {Object.keys(records).length} দিন
                  </div>
                  <div className="text-[11px] text-emerald-400 mt-0.5 font-bold">লোকাল ও ক্লাউড সংরক্ষিত</div>
                </div>

                <div className="p-4 rounded-2xl glass-card border border-white/10">
                  <div className="text-xs text-slate-400 font-medium">গ্রাহক খাতা ও বাকি প্রোফাইল</div>
                  <div className="text-xl font-black text-white font-mono mt-1">
                    {clients.length} জন গ্রাহক
                  </div>
                  <div className="text-[11px] text-cyan-400 mt-0.5 font-bold">সকল খাতা ক্লাউড লিঙ্কড</div>
                </div>

                <div className="p-4 rounded-2xl glass-card border border-white/10">
                  <div className="text-xs text-slate-400 font-medium">Firebase ডাটাবেস সংযোগ</div>
                  <div className="text-xl font-black text-emerald-400 font-mono mt-1 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span>সক্রিয় (Active)</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Firestore Database Online</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: LOCAL BACKUP & RESTORE (.JSON FILE SYSTEM) */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-emerald-400" />
                  <span>লোকাল ডেটা ব্যাকআপ ও রিস্টোর সিস্টেম (.JSON File)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  আপনার কম্পিউটারে একটি ক্লিক করে সকল হিসাব, বিক্রয়, স্টক, খরচ ও গ্রাহকদের খাতা ব্যাকআপ ফাইল (.json) হিসেবে সংরক্ষণ ও যেকোনো সময় রিস্টোর করুন।
                </p>
              </div>

              {/* Grid with Export & Import Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 1. EXPORT BACKUP CARD */}
                <div className="p-5 rounded-3xl glass-card border border-emerald-500/30 flex flex-col justify-between space-y-4 shadow-xl">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                        <Download className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">লোকাল ব্যাকআপ ফাইল ডাউনলোড</h4>
                        <span className="text-[11px] text-emerald-300 font-mono">Format: .JSON Package</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      সম্পূর্ণ দোকানের ডেটাবেস আপনার ডিভাইসে নিরাপদ ফাইল হিসেবে সেভ হবে। ইন্টারনেট সংযোগ ছাড়াই কাজ করবে।
                    </p>

                    <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 space-y-1 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>মোট দিনের হিসাব:</span>
                        <strong className="text-white font-mono">{Object.keys(records).length} দিন</strong>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>গ্রাহক ও বাকি খাতা:</span>
                        <strong className="text-white font-mono">{clients.length} জন</strong>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>নিরাপদ স্টক লিমিট:</span>
                        <strong className="text-emerald-400 font-mono">কনফিগারেশন অন্তর্ভুক্ত</strong>
                      </div>
                    </div>
                  </div>

                  <button
                    id="export-local-backup-download-btn"
                    onClick={handleExportBackupClick}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all active:scale-95 cursor-pointer"
                  >
                    <Download className="w-4 h-4 stroke-[2.5]" />
                    <span>ব্যাকআপ ফাইল ডাউনলোড করুন (.JSON)</span>
                  </button>
                </div>

                {/* 2. IMPORT / RESTORE BACKUP CARD */}
                <div className="p-5 rounded-3xl glass-card border border-cyan-500/30 flex flex-col justify-between space-y-4 shadow-xl">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">ফাইল থেকে ডেটা রিস্টোর করুন</h4>
                        <span className="text-[11px] text-cyan-300 font-mono">Upload .JSON Backup</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      পূর্বে সেভ করা ব্যাকআপ ফাইল আপলোড করে সকল দিনের হিসাব এবং খাতা মুহূর্তেই ফিরিয়ে আনুন।
                    </p>

                    {/* Hidden Native File Input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept=".json,application/json"
                      className="hidden"
                    />

                    {/* Drop Zone / Select Button */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="p-4 rounded-2xl border-2 border-dashed border-cyan-500/40 hover:border-cyan-400 bg-cyan-500/5 hover:bg-cyan-500/10 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-all"
                    >
                      <FileJson className="w-8 h-8 text-cyan-400" />
                      <span className="text-xs font-bold text-slate-200">
                        ব্যাকআপ .json ফাইল নির্বাচন করতে এখানে ক্লিক করুন
                      </span>
                      <span className="text-[10px] text-slate-400">অথবা ফাইল ড্র্যাগ করে ছেড়ে দিন</span>
                    </div>

                    {/* Staged File Preview if selected */}
                    {stagedBackupPackage && (
                      <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-cyan-500/40 space-y-2 animate-in zoom-in-95 duration-150">
                        <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                          <span className="flex items-center gap-1.5">
                            <FileCheck className="w-4 h-4 text-emerald-400" />
                            <span>যাচাইকৃত ব্যাকআপ ফাইল</span>
                          </span>
                          <button
                            onClick={() => setStagedBackupPackage(null)}
                            className="text-slate-400 hover:text-rose-400 text-[10px] cursor-pointer"
                          >
                            বাতিল
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-300 grid grid-cols-2 gap-1 font-mono">
                          <div>রেকর্ড দিন: {stagedBackupPackage.summary.totalDaysCount} দিন</div>
                          <div>গ্রাহক সংখ্যা: {stagedBackupPackage.summary.totalClientsCount} জন</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    id="apply-local-restore-btn"
                    onClick={handleApplyStagedRestore}
                    disabled={!stagedBackupPackage || isRestoring}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50 transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 ${isRestoring ? 'animate-spin' : ''}`} />
                    <span>
                      {isRestoring
                        ? 'ডেটা রিস্টোর হচ্ছে...'
                        : stagedBackupPackage
                        ? 'এই ব্যাকআপ ফাইলটি রিস্টোর করুন (Apply Restore)'
                        : 'ফাইল সিলেক্ট করার পর রিস্টোর বোতাম সক্রিয় হবে'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: DANGER ZONE & DUMMY DATA CLEANUP */}
          {activeTab === 'danger' && (
            <div className="space-y-6">
              {/* SECTION 1: DELETE ALL DUMMY DATA (CLEAN FRESH STORE SETUP) */}
              <div className="p-5 rounded-3xl glass-card border border-amber-500/40 space-y-4 shadow-xl">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">সমস্ত ডামি / টেস্ট ডেটা মুছুন (Delete All Dummy Data)</h4>
                      <p className="text-xs text-amber-300/80">
                        টেস্টিং ও ডেমো বিক্রয়, খরচ ও কাল্পনিক গ্রাহক হিসাব মুছে দোকানকে লাইভ বিক্রয়ের জন্য ফ্রেশ করুন
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-2xl border border-white/10">
                  এই বাটনে চাপ দিলে অতীতের সকল ডামি টেস্ট বিক্রয়, ডামি খরচ, ডামি মাল তোলার রেকর্ড এবং ডেমো কাস্টমার প্রোফাইল সম্পূর্ণ মুছে যাবে। আপনার ইউজার অ্যাকাউন্ট (জনি সাহা) এবং স্টকের প্রাইস রেট অপরিবর্তিত থাকবে এবং দোকান ফ্রেশ শূন্য (০) ব্যালেন্সে লাইভ শুরু হবে।
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="password"
                    value={dummyConfirmPin}
                    onChange={(e) => setDummyConfirmPin(e.target.value)}
                    placeholder="সুপার অ্যাডমিন PIN (1234) বা পাসওয়ার্ড"
                    className="flex-1 px-3.5 py-2.5 rounded-xl glass-input text-white text-xs font-mono"
                  />
                  <button
                    id="delete-dummy-data-btn"
                    onClick={handleDeleteDummyData}
                    disabled={!dummyConfirmPin || isDeletingDummy}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-95 disabled:opacity-40"
                  >
                    <Trash2 className={`w-4 h-4 ${isDeletingDummy ? 'animate-spin' : ''}`} />
                    <span>{isDeletingDummy ? 'মুছে ফেলা হচ্ছে...' : 'ডামি ডেটা ডিলিট করুন (Clean Dummy Data)'}</span>
                  </button>
                </div>
              </div>

              {/* SECTION 2: PERMANENT MASTER WIPE ALL DATA */}
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40">
                  <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                    <span>বিপদজনক এলাকা: সমস্ত ডেটা একবারে মুছে ফেলুন (Master Wipe)</span>
                  </div>
                  <p className="text-xs text-rose-300/80 mt-1">
                    এই অপশনে ক্লিক করলে Firebase ক্লাউড ডাটাবেস এবং এই অ্যাপের সমস্ত পূর্ববর্তী দিনের হিসাব, বিক্রয়, স্টক, খরচ ও গ্রাহকদের বাকি খাতা স্থায়ীভাবে মুছে ফেলা হবে।
                  </p>
                </div>

                <div className="p-6 rounded-2xl glass-card border border-rose-500/40 space-y-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">
                      নিশ্চিত করতে নিচে হুবহু <strong className="text-rose-400 font-mono">DELETE ALL</strong> লিখুন:
                    </label>
                    <input
                      type="text"
                      value={wipeConfirmText}
                      onChange={(e) => setWipeConfirmText(e.target.value)}
                      placeholder="Type DELETE ALL here"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-rose-300 font-mono text-sm border-rose-500/40"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">
                      সুপার অ্যাডমিন জনি সাহা (Joni Saha) পাসওয়ার্ড বা PIN লিখুন:
                    </label>
                    <input
                      type="password"
                      value={wipePassword}
                      onChange={(e) => setWipePassword(e.target.value)}
                      placeholder="Enter Super Admin Password or PIN"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-white font-mono text-sm"
                    />
                  </div>

                  <button
                    id="execute-master-wipe-btn"
                    onClick={handleExecuteWipe}
                    disabled={wipeConfirmText !== 'DELETE ALL' || !wipePassword || isWiping}
                    className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm shadow-lg shadow-rose-950/50 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 className={`w-4 h-4 ${isWiping ? 'animate-spin' : ''}`} />
                    <span>
                      {isWiping
                        ? 'ডেটা সম্পূর্ণ মুছে ফেলা হচ্ছে...'
                        : 'সকল ক্লাউড ও লোকাল ডেটা একবারে মুছুন (Permanent Delete All Data)'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

