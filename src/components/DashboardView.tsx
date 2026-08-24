import React, { useState, useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Search,
  DollarSign,
  Smartphone,
  Banknote,
  Scale,
  Sparkles,
  Layers,
  ArrowUpRight,
  PieChart,
  BarChart3,
  Download,
  Upload,
  RefreshCw,
  Clock,
  ArrowRight,
  AlertTriangle,
  BellRing,
  ShieldAlert,
  ShieldCheck,
  PlusCircle,
  SlidersHorizontal,
  Package,
} from 'lucide-react';
import { calculateRangeSummary, calculateDailySummary } from '../utils/calculations';
import { formatCurrency, formatWeight, formatDateDisplay, getTodayDateString } from '../utils/storage';

export const DashboardView: React.FC = () => {
  const {
    records,
    currentDate,
    setCurrentDate,
    setActiveTab,
    importBackupData,
    language,
    safetyThresholds,
    lowStockAlerts,
    hasLowStockAlert,
    openSafetyThresholdModal,
    openRestock,
    currentDaySummary,
  } = useShop();

  const todayStr = getTodayDateString();

  // Preset quick ranges or custom 2-date picker
  const [quickRange, setQuickRange] = useState<'today' | 'last7' | 'last30' | 'custom'>('last7');

  // Calculate default 7 days ago
  const defaultSevenDaysAgo = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const [startDate, setStartDate] = useState<string>(defaultSevenDaysAgo);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Handle Quick Range selection
  const handleSelectQuickRange = (range: 'today' | 'last7' | 'last30') => {
    setQuickRange(range);
    const end = todayStr;
    const d = new Date();

    if (range === 'today') {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (range === 'last7') {
      d.setDate(d.getDate() - 6);
      const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      setStartDate(start);
      setEndDate(end);
    } else if (range === 'last30') {
      d.setDate(d.getDate() - 29);
      const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      setStartDate(start);
      setEndDate(end);
    }
  };

  // Calculate range summary dynamically based on the 2 Date Pickers
  const rangeSummary = useMemo(() => {
    return calculateRangeSummary(records, startDate, endDate);
  }, [records, startDate, endDate]);

  // Today specific quick summary
  const todaySummary = useMemo(() => {
    const todayRec = records[todayStr];
    return todayRec ? calculateDailySummary(todayRec) : null;
  }, [records, todayStr]);

  // This Week summary (last 7 days)
  const weekSummary = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return calculateRangeSummary(records, start, todayStr);
  }, [records, todayStr]);

  // Search filtered transactions across the selected range
  const filteredSalesList = useMemo(() => {
    const list: Array<{
      date: string;
      id: string;
      productName: string;
      weight: number;
      amount: number;
      method: string;
      customer?: string;
    }> = [];

    const sortedDates = Object.keys(records)
      .filter((d) => (!startDate || d >= startDate) && (!endDate || d <= endDate))
      .sort()
      .reverse();

    sortedDates.forEach((dateKey) => {
      const day = records[dateKey];
      if (!day) return;
      day.sales.forEach((s) => {
        const matchesSearch =
          !searchQuery ||
          (s.customerName && s.customerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
          s.productNameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.productNameBn.includes(searchQuery) ||
          s.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase());

        if (matchesSearch) {
          list.push({
            date: dateKey,
            id: s.id,
            productName: language === 'bn' ? s.productNameBn : s.productNameEn,
            weight: s.weightKg,
            amount: s.totalAmount,
            method: s.paymentMethod,
            customer: s.customerName,
          });
        }
      });
    });

    return list;
  }, [records, startDate, endDate, searchQuery, language]);

  // Export full JSON backup
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(records, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Chicken_Shop_Backup_${todayStr}.json`;
    link.click();
  };

  // Import JSON backup
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (importBackupData(parsed)) {
          alert(language === 'bn' ? 'ডাটা সফলভাবে রিস্টোর হয়েছে!' : 'Data restored successfully!');
        } else {
          alert('Invalid backup format');
        }
      } catch {
        alert('Failed to parse JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  const isProfitPositive = rangeSummary.totalGrossProfit >= 0;

  return (
    <div className="space-y-6 pb-24">
      {/* AUTOMATED INVENTORY SAFETY NOTIFICATION & INDICATOR BANNER */}
      <section
        id="inventory-safety-alert-banner"
        className={`p-4 sm:p-5 rounded-3xl border transition-all duration-300 shadow-xl ${
          hasLowStockAlert
            ? 'bg-gradient-to-r from-rose-950/80 via-slate-900 to-amber-950/80 border-rose-500/50 shadow-rose-950/30 ring-1 ring-rose-500/20 animate-in fade-in slide-in-from-top-2'
            : 'bg-gradient-to-r from-slate-900/90 via-slate-900/90 to-emerald-950/30 border-slate-800 hover:border-emerald-500/30'
        }`}
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Header & Status Indicator */}
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                hasLowStockAlert
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 ring-2 ring-rose-400/20 animate-pulse'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {hasLowStockAlert ? (
                <ShieldAlert className="w-6 h-6 text-rose-400" />
              ) : (
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  <span>
                    {language === 'bn'
                      ? hasLowStockAlert
                        ? 'মজুত ঘাটতি ও সতর্কতা সংকেত'
                        : 'ইনভেন্টরি নিরাপত্তা স্ট্যাটাস'
                      : hasLowStockAlert
                      ? 'Low Inventory Safety Alert'
                      : 'Inventory Safety Status'}
                  </span>
                </h3>
                {hasLowStockAlert ? (
                  <span className="flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                    <AlertTriangle className="w-3 h-3" />
                    {language === 'bn'
                      ? `${lowStockAlerts.filter((a) => a.isLow).length}টি পণ্যের স্টক কম`
                      : `${lowStockAlerts.filter((a) => a.isLow).length} Item(s) Low`}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {language === 'bn' ? 'সব স্টক পর্যাপ্ত' : 'All Stocks Healthy'}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-400 mt-0.5">
                {language === 'bn'
                  ? hasLowStockAlert
                    ? 'দোকানের বর্তমান মুরগির স্টক নির্ধারিত ন্যূনতম সীমার নিচে নেমে গেছে। অবিলম্বে নতুন চালান তুলুন।'
                    : 'বর্তমানে দেশি ও ব্রয়লার উভয় মুরগির স্টক কনফিগার করা ন্যূনতম সীমার উপরে আছে।'
                  : hasLowStockAlert
                  ? 'Current chicken stock has fallen below configured safety threshold. Restock recommended.'
                  : 'All chicken categories are above minimum configured safety thresholds.'}
              </p>
            </div>
          </div>

          {/* Quick Threshold Configuration Trigger */}
          <button
            id="open-safety-threshold-modal-btn"
            onClick={openSafetyThresholdModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-all active:scale-95 cursor-pointer shrink-0"
            title="Configure Minimum Safety Thresholds"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'bn' ? 'নিরাপত্তা সীমা পরিবর্তন' : 'Configure Safety Limits'}</span>
          </button>
        </div>

        {/* Live Product Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-3.5 border-t border-slate-800/80">
          {lowStockAlerts.map((alert) => {
            const isLocal = alert.productId === 'local_chicken';
            return (
              <div
                key={alert.productId}
                id={`inventory-alert-card-${alert.productId}`}
                className={`p-3.5 rounded-2xl border transition-all ${
                  alert.isLow
                    ? 'bg-rose-950/40 border-rose-500/40 ring-1 ring-rose-500/20'
                    : isLocal
                    ? 'bg-slate-950/60 border-emerald-500/20'
                    : 'bg-slate-950/60 border-blue-500/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        alert.isLow
                          ? 'bg-rose-500/20 text-rose-300'
                          : isLocal
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {isLocal ? <Sparkles className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white">
                          {language === 'bn' ? alert.productNameBn : alert.productNameEn}
                        </span>
                        {alert.isLow && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 border border-rose-500/50">
                            {language === 'bn' ? 'ঘাটতি' : 'Shortage'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>
                          {language === 'bn' ? 'বর্তমান:' : 'Current:'}{' '}
                          <strong className={alert.isLow ? 'text-rose-400 font-bold' : 'text-white'}>
                            {formatWeight(alert.currentStockKg)}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          {language === 'bn' ? 'সীমা:' : 'Min:'} {formatWeight(alert.thresholdKg)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Restock action button */}
                  {alert.isLow ? (
                    <button
                      id={`alert-restock-btn-${alert.productId}`}
                      onClick={() => openRestock(alert.productId)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-slate-950 text-xs font-bold shadow-md shadow-rose-950/40 transition-transform active:scale-95 cursor-pointer shrink-0"
                    >
                      <PlusCircle className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
                      <span>{language === 'bn' ? 'চালান তুলুন' : 'Restock'}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-400 font-semibold px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1 shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'নিরাপদ' : 'Safe'}
                    </span>
                  )}
                </div>

                {/* Shortage indicator text if below threshold */}
                {alert.isLow && (
                  <div className="mt-2 pt-2 border-t border-rose-500/20 flex items-center justify-between text-[11px] text-rose-300">
                    <span>
                      {language === 'bn'
                        ? `ন্যূনতম সীমা পূরণ করতে প্রয়োজন:`
                        : `Required to reach safety limit:`}
                    </span>
                    <strong className="text-rose-200 font-mono font-bold">
                      +{formatWeight(alert.shortageKg)}
                    </strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 1: HEADER & RANGE FILTER CONTROLS */}
      <section className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-400" />
              <span>{language === 'bn' ? 'লাভ-ক্ষতি ও ব্যবসা অ্যানালিটিক্স' : 'Profit & Loss Dashboard'}</span>
            </h2>
            <p className="text-xs text-slate-400">
              {language === 'bn' ? 'দৈনিক, সাপ্তাহিক ও কাস্টম তারিখ ভিত্তিক স্বয়ংক্রিয় হিসাব' : 'Daily, weekly & custom range profit calculations'}
            </p>
          </div>

          {/* Quick Filter Presets */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-950 border border-slate-800">
            <button
              onClick={() => handleSelectQuickRange('today')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                quickRange === 'today' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'আজ' : 'Today'}
            </button>
            <button
              onClick={() => handleSelectQuickRange('last7')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                quickRange === 'last7' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? '৭ দিন (সাপ্তাহিক)' : '7 Days'}
            </button>
            <button
              onClick={() => handleSelectQuickRange('last30')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                quickRange === 'last30' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? '৩০ দিন (মাসিক)' : '30 Days'}
            </button>
          </div>
        </div>

        {/* TWO DATE PICKERS (FROM DATE AND TO DATE) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
              {language === 'bn' ? 'শুরুর তারিখ (From Date):' : 'From Date:'}
            </label>
            <input
              id="dashboard-start-date"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setQuickRange('custom');
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
              {language === 'bn' ? 'শেষ তারিখ (To Date):' : 'To Date:'}
            </label>
            <input
              id="dashboard-end-date"
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setQuickRange('custom');
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          {/* Search Bar Across Range */}
          <div className="sm:col-span-2">
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
              {language === 'bn' ? 'লেনদেন বা কাস্টমার সার্চ করুন:' : 'Search Transactions / Customer:'}
            </label>
            <div className="relative">
              <input
                id="dashboard-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'bn' ? 'নাম, ফোন পে, বা নোট খুঁজুন...' : 'Search by name, phonepe, or note...'}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: PROFIT / LOSS SUMMARY CARDS (TODAY, WEEKLY, SELECTED RANGE) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Today's Profit Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{language === 'bn' ? 'আজকের মোট লাভ' : "Today's Profit"}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-bold border border-amber-500/20">
              Daily
            </span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-2">
            {todaySummary ? formatCurrency(todaySummary.grossProfit, language) : '৳0'}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
            <span>{language === 'bn' ? 'বিক্রয়:' : 'Sales:'} {todaySummary ? formatCurrency(todaySummary.totalRevenue, language) : '৳0'}</span>
            <span>{todaySummary ? formatWeight(todaySummary.totalWeightSoldKg) : '0 kg'}</span>
          </div>
        </div>

        {/* 7 Days (Weekly) Profit Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{language === 'bn' ? 'সাপ্তাহিক লাভ (৭ দিন)' : 'Weekly Profit (7 Days)'}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 font-bold border border-emerald-500/20">
              Weekly
            </span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-2">
            {formatCurrency(weekSummary.totalGrossProfit, language)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
            <span>{language === 'bn' ? 'মোট বিক্রয়:' : 'Total Sales:'} {formatCurrency(weekSummary.totalRevenue, language)}</span>
            <span>{formatWeight(weekSummary.totalWeightSoldKg)}</span>
          </div>
        </div>

        {/* Selected Range Net Profit Card */}
        <div
          className={`p-4 rounded-2xl border shadow-lg ${
            isProfitPositive
              ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border-emerald-500/40'
              : 'bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/40 border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">
              {language === 'bn' ? 'নির্বাচিত রেঞ্জের মোট লাভ' : 'Selected Range Net Profit'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {rangeSummary.daysCount} {language === 'bn' ? 'দিন' : 'days'}
            </span>
          </div>
          <div
            className={`text-2xl font-extrabold mt-2 ${
              isProfitPositive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCurrency(rangeSummary.totalGrossProfit, language)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
            <span>{language === 'bn' ? 'রেঞ্জ বিক্রয়:' : 'Range Revenue:'} {formatCurrency(rangeSummary.totalRevenue, language)}</span>
            <span>{formatWeight(rangeSummary.totalWeightSoldKg)}</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: DETAILED FINANCIAL AGGREGATIONS */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Range Revenue */}
        <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[11px] text-slate-400 block">{language === 'bn' ? 'মোট বিক্রয় আয়' : 'Gross Revenue'}</span>
          <div className="text-base sm:text-lg font-bold text-amber-400 mt-1">
            {formatCurrency(rangeSummary.totalRevenue, language)}
          </div>
          <span className="text-[10px] text-slate-500">{rangeSummary.totalSalesTransactions} {language === 'bn' ? 'টি মোট বিক্রয়' : 'transactions'}</span>
        </div>

        {/* Cost of Goods Sold */}
        <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[11px] text-slate-400 block">{language === 'bn' ? 'মুরগির ক্রয় মূল্য' : 'Cost of Goods'}</span>
          <div className="text-base sm:text-lg font-bold text-slate-300 mt-1">
            {formatCurrency(rangeSummary.totalCostOfGoodsSold, language)}
          </div>
          <span className="text-[10px] text-slate-500">{language === 'bn' ? 'বিক্রিত মালের খরচ' : 'Purchase cost'}</span>
        </div>

        {/* Total Discounts Granted */}
        <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-500/20">
          <span className="text-[11px] text-purple-400 block font-medium">
            {language === 'bn' ? 'রেঞ্জ মোট ছাড়' : 'Total Discounts'}
          </span>
          <div className="text-base sm:text-lg font-bold text-purple-300 mt-1">
            {formatCurrency(rangeSummary.totalDiscountGiven || 0, language)}
          </div>
          <span className="text-[10px] text-slate-500">{language === 'bn' ? 'হিসাবে কর্তন' : 'Daily discounts'}</span>
        </div>

        {/* Total Due Carried */}
        <div className="p-3.5 rounded-2xl bg-rose-950/30 border border-rose-500/20">
          <span className="text-[11px] text-rose-400 block font-medium">
            {language === 'bn' ? 'বাকি খাতায় জমার অঙ্ক' : 'Total Due Carried'}
          </span>
          <div className="text-base sm:text-lg font-bold text-rose-300 mt-1">
            {formatCurrency(rangeSummary.totalDueCarried || 0, language)}
          </div>
          <span className="text-[10px] text-slate-500">{language === 'bn' ? 'গ্রাহকদের দেনা' : 'Receivables'}</span>
        </div>

        {/* Net PhonePe Collected */}
        <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/20">
          <span className="text-[11px] text-sky-400 flex items-center gap-1 font-medium">
            <Smartphone className="w-3 h-3" />
            PhonePe {language === 'bn' ? 'নেট আদায়' : 'Net Received'}
          </span>
          <div className="text-base sm:text-lg font-bold text-white mt-1">
            {formatCurrency(rangeSummary.netPhonePeBalance, language)}
          </div>
          {rangeSummary.totalPhonePeDeductedReturns > 0 ? (
            <span className="text-[10px] text-rose-400">
              -{formatCurrency(rangeSummary.totalPhonePeDeductedReturns, language)} ফেরত কাটা
            </span>
          ) : (
            <span className="text-[10px] text-slate-500">অনলাইন পেমেন্ট</span>
          )}
        </div>

        {/* Net Cash in Drawer */}
        <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/20">
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
            <Banknote className="w-3 h-3" />
            {language === 'bn' ? 'নগদ ক্যাশ আদায়' : 'Net Cash Received'}
          </span>
          <div className="text-base sm:text-lg font-bold text-white mt-1">
            {formatCurrency(rangeSummary.netCashBalance, language)}
          </div>
          <span className="text-[10px] text-slate-500">{language === 'bn' ? 'ক্যাশ বাক্সে জমা' : 'Cash Drawer'}</span>
        </div>
      </section>

      {/* SECTION 4: PRODUCT BREAKDOWN (LOCAL CHICKEN VS WHITE CHICKEN) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Local Chicken Breakdown */}
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-emerald-500/30 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">{language === 'bn' ? 'লোকাল মুরগি অ্যানালিটিক্স' : 'Local Chicken Analytics'}</h4>
                <p className="text-[11px] text-slate-400">{language === 'bn' ? 'দেশি জাতের পারফরম্যান্স' : 'Desi Breed Performance'}</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-400 font-mono">
              {formatWeight(rangeSummary.localChicken.weightSoldKg)}
            </span>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">{language === 'bn' ? 'মোট বিক্রয়:' : 'Total Sales:'}</span>
              <span className="font-bold text-white">{formatCurrency(rangeSummary.localChicken.revenue, language)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">{language === 'bn' ? 'ক্রয় মূল্য (খরচ):' : 'Total Cost:'}</span>
              <span className="text-slate-300">{formatCurrency(rangeSummary.localChicken.cost, language)}</span>
            </div>
            <div className="flex justify-between text-xs pt-1 border-t border-slate-800">
              <span className="text-emerald-400 font-semibold">{language === 'bn' ? 'মোট লাভ:' : 'Net Profit:'}</span>
              <span className="font-extrabold text-emerald-400 font-mono text-sm">
                {formatCurrency(rangeSummary.localChicken.profit, language)}
              </span>
            </div>
          </div>
        </div>

        {/* White Chicken Breakdown */}
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-blue-500/30 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">{language === 'bn' ? 'সাদা মুরগি (পোল্ট্রি) অ্যানালিটিক্স' : 'White Chicken Analytics'}</h4>
                <p className="text-[11px] text-slate-400">{language === 'bn' ? 'ব্রয়লার পারফরম্যান্স ও ফোন পে ফেরত' : 'Broiler & PhonePe Refund Tracker'}</p>
              </div>
            </div>
            <span className="text-xs font-bold text-blue-400 font-mono">
              {formatWeight(rangeSummary.whiteChicken.weightSoldKg)}
            </span>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">{language === 'bn' ? 'মোট বিক্রয়:' : 'Total Sales:'}</span>
              <span className="font-bold text-white">{formatCurrency(rangeSummary.whiteChicken.revenue, language)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">{language === 'bn' ? 'ক্রয় মূল্য (খরচ):' : 'Total Cost:'}</span>
              <span className="text-slate-300">{formatCurrency(rangeSummary.whiteChicken.cost, language)}</span>
            </div>
            {rangeSummary.whiteChicken.phonepeDeductions > 0 && (
              <div className="flex justify-between text-xs text-rose-400">
                <span>{language === 'bn' ? 'ফোন পে থেকে ফেরত কর্তন:' : 'PhonePe Return Deductions:'}</span>
                <span className="font-bold">-{formatCurrency(rangeSummary.whiteChicken.phonepeDeductions, language)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs pt-1 border-t border-slate-800">
              <span className="text-blue-400 font-semibold">{language === 'bn' ? 'মোট লাভ:' : 'Net Profit:'}</span>
              <span className="font-extrabold text-blue-400 font-mono text-sm">
                {formatCurrency(rangeSummary.whiteChicken.profit, language)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: DAILY TREND VISUAL BARS */}
      {rangeSummary.dailyTrend.length > 0 && (
        <section className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-400" />
              <span>{language === 'bn' ? 'তারিখ ভিত্তিক বিক্রয় ও লাভ ট্রেন্ড' : 'Daily Sales & Profit Trend'}</span>
            </h4>
            <span className="text-xs text-slate-400">
              {rangeSummary.dailyTrend.length} {language === 'bn' ? 'দিনের রেকর্ড' : 'days recorded'}
            </span>
          </div>

          <div className="space-y-3">
            {rangeSummary.dailyTrend.map((day) => {
              const maxRev = Math.max(...rangeSummary.dailyTrend.map((d) => d.revenue), 1000);
              const barPercent = Math.min(100, Math.round((day.revenue / maxRev) * 100));

              return (
                <div
                  key={day.date}
                  className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 w-full sm:w-48">
                    <button
                      onClick={() => {
                        setCurrentDate(day.date);
                        setActiveTab('daily');
                      }}
                      className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>{formatDateDisplay(day.date, language)}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex-1 w-full flex items-center gap-3">
                    <div className="flex-1 h-3 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${barPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto text-xs">
                    <span className="text-slate-300 font-medium">
                      {formatWeight(day.weightKg)}
                    </span>
                    <span className="font-bold text-white">
                      {formatCurrency(day.revenue, language)}
                    </span>
                    <span className="font-bold text-emerald-400">
                      {formatCurrency(day.profit, language)} লাভ
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 6: SEARCH RESULT TABLE */}
      <section className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-amber-400" />
            <span>{language === 'bn' ? 'রেঞ্জের ফিল্টারকৃত লেনদেন তালিকা' : 'Filtered Sales in Selected Range'}</span>
          </h4>
          <span className="text-xs text-slate-400">
            {filteredSalesList.length} {language === 'bn' ? 'টি এন্ট্রি' : 'entries'}
          </span>
        </div>

        {filteredSalesList.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">
            {language === 'bn' ? 'এই ফিল্টারে কোনো লেনদেন পাওয়া যায়নি।' : 'No transactions matched the search query.'}
          </p>
        ) : (
          <div className="max-h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {filteredSalesList.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-slate-400 font-mono text-[10px]">{item.date}</span>
                  <span className="font-semibold text-white">{item.productName}</span>
                  <span className="text-slate-400">({formatWeight(item.weight)})</span>
                  {item.customer && <span className="text-amber-300 font-medium">• {item.customer}</span>}
                </div>

                <div className="flex items-center gap-2">
                  <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                    {item.method}
                  </span>
                  <span className="font-bold text-amber-400 font-mono">
                    {formatCurrency(item.amount, language)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 7: BACKUP & DATA EXPORT */}
      <section className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <Download className="w-4 h-4 text-amber-400" />
          <span>{language === 'bn' ? 'অফলাইন ব্যাকআপ ও ডাটা সুরক্ষা' : 'Offline Backup & Data Safety'}</span>
        </h4>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'bn' ? 'ব্যাকআপ ডাউনলোড (JSON)' : 'Download Backup (JSON)'}</span>
          </button>

          <label className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span>{language === 'bn' ? 'ডাটা রিস্টোর করুন' : 'Restore Backup'}</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>
        </div>
      </section>
    </div>
  );
};
