import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { ThemeSelector } from './ThemeSelector';
import {
  ShoppingBag,
  PlusCircle,
  Smartphone,
  Banknote,
  Calendar,
  AlertTriangle,
  Cloud,
  RefreshCw,
  Crown,
  User,
  ShieldCheck,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { formatCurrency, formatDateDisplay, formatWeight } from '../utils/storage';

export const Navbar: React.FC = () => {
  const {
    currentDaySummary,
    currentDate,
    openQuickSale,
    language,
    hasLowStockAlert,
    lowStockAlerts,
    setActiveTab,
    records,
    clients,
    safetyThresholds,
  } = useShop();

  const {
    currentUser,
    isSuperAdmin,
    openLoginModal,
    openSuperAdminModal,
    logout,
    syncState,
    triggerManualCloudSync,
  } = useAuth();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const lowCount = lowStockAlerts.filter((a) => a.isLow).length;

  const handleManualSyncClick = () => {
    triggerManualCloudSync(() => ({
      records,
      clients,
      safetyThresholds,
    }));
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 shadow-md shadow-amber-950/40 ring-1 ring-amber-400/30 flex-shrink-0">
              <span className="text-xl">🐥</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-base font-black tracking-tight text-white flex items-center gap-1">
                  <span>SAHA CHICKEN SHOP 🐥</span>
                  <span className="text-[11px] font-bold text-amber-300 hidden md:inline">
                    (সাহা চিকেন সপ 🐥)
                  </span>
                </h1>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-amber-400" />
                  {formatDateDisplay(currentDate, language)}
                </span>
                <span className="text-slate-700 hidden sm:inline">•</span>
                <span className="text-emerald-400 font-medium hidden sm:inline">
                  পাইকারি ও খুচরা বিক্রয়
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Firebase 2-Minute Sync Badge */}
            <button
              id="cloud-sync-status-pill"
              onClick={handleManualSyncClick}
              disabled={syncState.isSyncing}
              title="Firebase Cloud Database - ২ মিনিট পরপর স্বয়ংক্রিয় সিঙ্ক"
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-xl bg-slate-900 border border-cyan-500/30 hover:border-cyan-500/60 text-cyan-300 text-xs font-semibold shadow-sm cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-cyan-400 ${syncState.isSyncing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline font-mono text-[11px]">
                {syncState.isSyncing
                  ? 'সিঙ্ক হচ্ছে...'
                  : `সিঙ্ক: ${Math.floor(syncState.nextAutoSyncSeconds / 60)}:${String(
                      syncState.nextAutoSyncSeconds % 60
                    ).padStart(2, '0')}`}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse hidden xs:inline" />
            </button>

            {/* Low Inventory Alert Badge if triggered */}
            {hasLowStockAlert && (
              <button
                id="header-low-stock-alert-badge"
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold animate-pulse cursor-pointer transition-all"
                title={language === 'bn' ? 'স্টক ঘাটতি সতর্কতা' : 'Low Stock Warning'}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">
                  {language === 'bn' ? `স্টক কম (${lowCount})` : `Low Stock (${lowCount})`}
                </span>
              </button>
            )}

            {/* Net PhonePe & Cash Live mini indicators */}
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
              <div className="flex items-center gap-1 text-sky-400" title="Net PhonePe Collected">
                <Smartphone className="w-3.5 h-3.5" />
                <span className="font-semibold">{formatCurrency(currentDaySummary.netPhonePeBalance, language)}</span>
              </div>
              <span className="text-slate-700">|</span>
              <div className="flex items-center gap-1 text-emerald-400" title="Net Cash in Drawer">
                <Banknote className="w-3.5 h-3.5" />
                <span className="font-semibold">{formatCurrency(currentDaySummary.netCashBalance, language)}</span>
              </div>
            </div>

            {/* Quick Sale Primary Button */}
            <button
              id="header-quick-sale-toggle-btn"
              onClick={() => openQuickSale()}
              className="flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-950/40 transition-transform active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              <span className="hidden sm:inline">{language === 'bn' ? 'বিক্রয় রসিদ' : 'New Sale'}</span>
              <span className="sm:hidden">বিক্রয়</span>
            </button>

            {/* Super Admin Control Quick Button */}
            {isSuperAdmin && (
              <button
                id="header-super-admin-btn"
                onClick={() => openSuperAdminModal()}
                className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                title="সুপার অ্যাডমিন কন্ট্রোল প্যানেল"
              >
                <Crown className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline">অ্যাডমিন কন্ট্রোল</span>
              </button>
            )}

            {/* User Account / Profile Dropdown */}
            <div className="relative">
              <button
                id="header-user-profile-btn"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-white text-xs font-medium cursor-pointer transition-all"
              >
                <div
                  className={`w-6 h-6 rounded-lg bg-gradient-to-tr ${
                    currentUser?.avatarColor || 'from-amber-500 to-orange-600'
                  } flex items-center justify-center text-slate-950 font-black text-[10px] shadow-sm`}
                >
                  {currentUser ? currentUser.name.charAt(0) : <User className="w-3.5 h-3.5" />}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[11px] font-bold leading-tight truncate max-w-[80px]">
                    {currentUser ? currentUser.name.split(' ')[0] : 'লগইন'}
                  </span>
                  <span className="text-[9px] text-amber-400 leading-tight">
                    {currentUser?.role === 'super_admin'
                      ? 'Super Admin'
                      : currentUser?.role === 'manager'
                      ? 'Manager'
                      : 'Cashier'}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-500 hidden sm:inline" />
              </button>

              {/* User Dropdown Menu */}
              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onClick={() => setUserDropdownOpen(false)}
                >
                  <div className="p-2 border-b border-slate-800 mb-1">
                    <div className="text-xs font-bold text-white">{currentUser?.name || 'ব্যবহারকারী'}</div>
                    <div className="text-[10px] text-slate-400 font-mono">@{currentUser?.username}</div>
                    <span className="inline-block mt-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {currentUser?.role === 'super_admin'
                        ? '👑 সুপার অ্যাডমিন'
                        : currentUser?.role === 'manager'
                        ? '💼 ম্যানেজার'
                        : '🏪 ক্যাশিয়ার'}
                    </span>
                  </div>

                  {isSuperAdmin && (
                    <button
                      onClick={() => openSuperAdminModal()}
                      className="w-full px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-amber-300 text-xs font-bold flex items-center gap-2 text-left cursor-pointer transition-colors"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>অ্যাডমিন কন্ট্রোল হাব</span>
                    </button>
                  )}

                  <button
                    onClick={() => openLoginModal()}
                    className="w-full px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-2 text-left cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span>অ্যাকাউন্ট পরিবর্তন (Switch)</span>
                  </button>

                  <button
                    onClick={() => logout()}
                    className="w-full px-2.5 py-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 text-xs font-medium flex items-center gap-2 text-left cursor-pointer transition-colors border-t border-slate-800 mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>লগআউট করুন</span>
                  </button>
                </div>
              )}
            </div>

            {/* Theme Switcher */}
            <ThemeSelector />
          </div>
        </div>
      </div>
    </header>
  );
};

