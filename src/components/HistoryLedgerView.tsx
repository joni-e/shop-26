import React, { useState, useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Calendar,
  ArrowRight,
  TrendingUp,
  Smartphone,
  Banknote,
  Scale,
  Layers,
  Users,
  Search,
  Phone,
  MapPin,
  BookOpen,
  Tag,
  ShoppingBag,
  Plus,
  DollarSign,
  Edit,
  Trash2,
  ExternalLink,
  MessageCircle,
  FileText,
  Filter,
  Receipt,
  Truck,
  Snowflake,
  Package,
  Zap,
  Coffee,
  Store,
  Wrench,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Wallet,
  ArrowDownRight,
  CheckCircle2,
  Loader2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { formatDateDisplay, formatCurrency, formatWeight, EXPENSE_CATEGORIES } from '../utils/storage';
import { calculateDailySummary } from '../utils/calculations';
import { ClientProfile, ExpenseCategory, ExpenseItem } from '../types';
import { downloadDailyPOSReportPDF } from '../utils/pdfGenerator';

export const HistoryLedgerView: React.FC = () => {
  const {
    records,
    availableDates,
    setCurrentDate,
    setActiveTab,
    currentDate,
    clients,
    openCollectDue,
    openAddClient,
    openEditClient,
    openClientHistory,
    deleteClientProfile,
    openAddExpense,
    openEditExpense,
    openPosReport,
    language,
  } = useShop();

  const [activeSubTab, setActiveSubTab] = useState<'days' | 'clients'>('days');
  const [clientSearchQuery, setClientSearchQuery] = useState('');
  const [clientFilter, setClientFilter] = useState<'all' | 'due' | 'cleared'>('all');

  // Days tab filters and expanded state
  const [daySearchQuery, setDaySearchQuery] = useState('');
  const [dayFilter, setDayFilter] = useState<'all' | 'with-expenses' | 'with-dues' | 'current'>('all');
  const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>({});
  const [pdfGeneratingDate, setPdfGeneratingDate] = useState<string | null>(null);

  // Toggle expanded state for a day card
  const toggleDateExpanded = (dateStr: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedDates((prev) => ({
      ...prev,
      [dateStr]: !prev[dateStr],
    }));
  };

  const toggleExpandAll = () => {
    const allExpanded = availableDates.every((d) => expandedDates[d]);
    if (allExpanded) {
      setExpandedDates({});
    } else {
      const next: Record<string, boolean> = {};
      availableDates.forEach((d) => {
        next[d] = true;
      });
      setExpandedDates(next);
    }
  };

  // Helper for category icon
  const getExpenseIcon = (catId: ExpenseCategory) => {
    switch (catId) {
      case 'transport':
        return <Truck className="w-3.5 h-3.5" />;
      case 'labor':
        return <Users className="w-3.5 h-3.5" />;
      case 'ice':
        return <Snowflake className="w-3.5 h-3.5" />;
      case 'packaging':
        return <Package className="w-3.5 h-3.5" />;
      case 'electricity':
        return <Zap className="w-3.5 h-3.5" />;
      case 'food':
        return <Coffee className="w-3.5 h-3.5" />;
      case 'rent':
        return <Store className="w-3.5 h-3.5" />;
      case 'maintenance':
        return <Wrench className="w-3.5 h-3.5" />;
      default:
        return <Receipt className="w-3.5 h-3.5" />;
    }
  };

  // Calculate cumulative stats across all historical days
  const cumulativeStats = useMemo(() => {
    let totalRevenue = 0;
    let totalExpenses = 0;
    let totalExpenseCount = 0;
    let totalNetProfit = 0;
    let totalNetCash = 0;
    let totalNetPhonePe = 0;
    let totalWeightSold = 0;
    let totalSalesCount = 0;
    let totalDueCollected = 0;

    availableDates.forEach((dateStr) => {
      const day = records[dateStr];
      if (!day) return;
      const summary = calculateDailySummary(day);
      const dayExpenses = day.expenses || [];

      totalRevenue += summary.totalRevenue;
      totalExpenses += summary.totalExpenses;
      totalExpenseCount += dayExpenses.length;
      totalNetProfit += summary.netOperatingProfit;
      totalNetCash += summary.netCashAfterExpenses;
      totalNetPhonePe += summary.netPhonePeBalance;
      totalWeightSold += summary.totalWeightSoldKg;
      totalSalesCount += day.sales.length;
      totalDueCollected += summary.totalDueCollected;
    });

    const overallMargin = totalRevenue > 0 ? (totalNetProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalExpenses,
      totalExpenseCount,
      totalNetProfit,
      totalNetCash,
      totalNetPhonePe,
      totalWeightSold,
      totalSalesCount,
      totalDueCollected,
      overallMargin,
    };
  }, [records, availableDates]);

  // Filtered days based on search and selected filter
  const filteredDates = useMemo(() => {
    return availableDates.filter((dateStr) => {
      const day = records[dateStr];
      if (!day) return false;
      const summary = calculateDailySummary(day);
      const dayExpenses = day.expenses || [];

      // Search match (date, notes, or expense titles)
      if (daySearchQuery) {
        const q = daySearchQuery.toLowerCase();
        const formattedDate = formatDateDisplay(dateStr, language).toLowerCase();
        const matchesDate = dateStr.includes(q) || formattedDate.includes(q);
        const matchesNotes = day.notes ? day.notes.toLowerCase().includes(q) : false;
        const matchesExpenses = dayExpenses.some(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            (e.vendorName && e.vendorName.toLowerCase().includes(q)) ||
            (e.receiptNo && e.receiptNo.toLowerCase().includes(q))
        );
        if (!matchesDate && !matchesNotes && !matchesExpenses) return false;
      }

      // Filter chips
      if (dayFilter === 'with-expenses') {
        return dayExpenses.length > 0;
      }
      if (dayFilter === 'with-dues') {
        return (day.duePayments && day.duePayments.length > 0) || summary.totalDueCarried > 0;
      }
      if (dayFilter === 'current') {
        return dateStr === currentDate;
      }

      return true;
    });
  }, [availableDates, records, daySearchQuery, dayFilter, currentDate, language]);

  // Handle PDF Export directly from ledger
  const handleDownloadDayPdf = async (dateStr: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const day = records[dateStr];
    if (!day) return;
    try {
      setPdfGeneratingDate(dateStr);
      const summary = calculateDailySummary(day);
      await downloadDailyPOSReportPDF(day, summary, language);
    } catch (err) {
      console.error('Failed to generate PDF for day:', err);
    } finally {
      setPdfGeneratingDate(null);
    }
  };

  // Client filtering
  const filteredClients = clients.filter((c) => {
    if (clientSearchQuery) {
      const q = clientSearchQuery.toLowerCase();
      const match =
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (clientFilter === 'due') {
      return (c.totalDue || 0) > 0;
    }
    if (clientFilter === 'cleared') {
      return (c.totalDue || 0) === 0;
    }
    return true;
  });

  const totalDueAcrossAllClients = clients.reduce((acc, c) => acc + (c.totalDue || 0), 0);
  const clientsWithDueCount = clients.filter((c) => (c.totalDue || 0) > 0).length;

  const handleWhatsAppReminder = (client: ClientProfile) => {
    if (!client.phone) return;
    const cleanPhone = client.phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `নমস্কার ${client.name} মহাশয়, সৌরভ চিকেন শপ থেকে জানানো হচ্ছে আপনার বর্তমান বকেয়া বাকি ৳${client.totalDue || 0} টাকা। অনুগ্রহ করে সুবিধামতো পরিশোধ করবেন। ধন্যবাদ!`
    );
    window.open(
      `https://wa.me/${cleanPhone.startsWith('91') || cleanPhone.startsWith('880') ? cleanPhone : '91' + cleanPhone}?text=${message}`,
      '_blank'
    );
  };

  const allAreExpanded = availableDates.length > 0 && availableDates.every((d) => expandedDates[d]);

  return (
    <div className="space-y-4 pb-24">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            <span>
              {language === 'bn' ? 'দৈনিক হিসাবের ইতিহাস ও গ্রাহক খাতা' : 'Daily Records & Customer Ledger'}
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            {language === 'bn'
              ? 'দৈনিক পূর্ণাঙ্গ আয়-ব্যয়, পরিচালন খরচ, লাভ ও আধুনিক বাকি খাতা ব্যবস্থাপনা'
              : 'Inspect past daily ledgers, expenses, net profits and dynamic client due collection'}
          </p>
        </div>

        {/* Sub-Tab Switcher */}
        <div className="flex rounded-2xl p-1 bg-slate-900 border border-slate-800 self-stretch sm:self-auto">
          <button
            id="history-subtab-days"
            onClick={() => setActiveSubTab('days')}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'days'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'দৈনিক লেজার' : 'Daily Days'}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeSubTab === 'days' ? 'bg-slate-950/20 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {availableDates.length}
            </span>
          </button>

          <button
            id="history-subtab-clients"
            onClick={() => setActiveSubTab('clients')}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'clients'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'গ্রাহক ও বাকি খাতা' : 'Customer & Due Ledger'}</span>
            {totalDueAcrossAllClients > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-rose-950 text-rose-300 border border-rose-500/40 font-mono font-bold">
                ৳{totalDueAcrossAllClients}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeSubTab === 'days' ? (
        /* DAILY LEDGER TAB WITH COMPREHENSIVE EXPENSES */
        <div className="space-y-4">
          {/* Cumulative Overview Ribbon */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {/* Total Turnover */}
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">
                  {language === 'bn' ? 'মোট বিক্রয় (Turnover)' : 'Total Revenue'}
                </span>
                <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-2">
                <div className="text-base sm:text-lg font-black text-amber-400 font-mono">
                  {formatCurrency(cumulativeStats.totalRevenue, language)}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {cumulativeStats.totalSalesCount} টি বিক্রয় • {formatWeight(cumulativeStats.totalWeightSold)}
                </div>
              </div>
            </div>

            {/* Total Operating Expenses */}
            <div className="p-3.5 rounded-2xl bg-amber-950/20 border border-amber-500/30 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-amber-300 font-medium flex items-center gap-1">
                  <Receipt className="w-3 h-3 text-amber-400" />
                  <span>{language === 'bn' ? 'মোট দোকান পরিচালন খরচ' : 'Total Expenses'}</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                  {cumulativeStats.totalExpenseCount} ভাউচার
                </span>
              </div>
              <div className="mt-2">
                <div className="text-base sm:text-lg font-black text-amber-400 font-mono">
                  {formatCurrency(cumulativeStats.totalExpenses, language)}
                </div>
                <div className="text-[10px] text-amber-400/80 mt-0.5">
                  {language === 'bn' ? 'সব দিনের সম্মিলিত ব্যয়' : 'Total operating overhead'}
                </div>
              </div>
            </div>

            {/* Realized True Net Profit */}
            <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-emerald-300 font-medium">
                  {language === 'bn' ? 'খরচ বাদে প্রকৃত নিট লাভ' : 'True Net Profit'}
                </span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                  {cumulativeStats.overallMargin.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2">
                <div className="text-base sm:text-lg font-black text-emerald-400 font-mono">
                  {formatCurrency(cumulativeStats.totalNetProfit, language)}
                </div>
                <div className="text-[10px] text-emerald-500 mt-0.5">
                  {language === 'bn' ? 'দোকান ব্যয় সমন্বয়ের পর' : 'After operating expenses'}
                </div>
              </div>
            </div>

            {/* Net Cash Drawer Accumulated */}
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-emerald-500/20 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">
                  {language === 'bn' ? 'অবশিষ্ট ক্যাশ ড্রয়ার জমা' : 'Net Cash in Drawer'}
                </span>
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Banknote className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-2">
                <div className="text-base sm:text-lg font-black text-emerald-300 font-mono">
                  {formatCurrency(cumulativeStats.totalNetCash, language)}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {language === 'bn' ? 'ক্যাশ খরচ বাদে জমা' : 'Net cash after cash expenses'}
                </div>
              </div>
            </div>

            {/* Total PhonePe / UPI Balance */}
            <div className="col-span-2 lg:col-span-1 p-3.5 rounded-2xl bg-slate-900 border border-sky-500/20 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">PhonePe / UPI জমা</span>
                <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400">
                  <Smartphone className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-2">
                <div className="text-base sm:text-lg font-black text-sky-400 font-mono">
                  {formatCurrency(cumulativeStats.totalNetPhonePe, language)}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {language === 'bn' ? 'অনলাইন ব্যাংক আদায়' : 'Online digital receipts'}
                </div>
              </div>
            </div>
          </div>

          {/* Days Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                id="daily-ledger-search"
                type="text"
                value={daySearchQuery}
                onChange={(e) => setDaySearchQuery(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'তারিখ (যেমন: ২০২৬-০৮-২৪), খরচের বিবরণ বা ভাউচার খুঁজুন...'
                    : 'Search by date, expense purpose, voucher...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800">
              <button
                onClick={() => setDayFilter('all')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  dayFilter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'সব দিন' : 'All'} ({availableDates.length})
              </button>
              <button
                onClick={() => setDayFilter('with-expenses')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  dayFilter === 'with-expenses'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Receipt className="w-3 h-3 text-amber-400" />
                <span>{language === 'bn' ? 'খরচ সহ দিন' : 'With Expenses'}</span>
              </button>
              <button
                onClick={() => setDayFilter('with-dues')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  dayFilter === 'with-dues'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'বাকি লেনদেন' : 'With Dues'}
              </button>
              <button
                onClick={() => setDayFilter('current')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  dayFilter === 'current'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'বর্তমান দিন' : 'Today'}
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleExpandAll}
                className="px-3 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title={allAreExpanded ? 'সব বিস্তারিত বন্ধ করুন' : 'সব বিস্তারিত খুলুন'}
              >
                {allAreExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                <span>{allAreExpanded ? (language === 'bn' ? 'সংক্ষিপ্ত করুন' : 'Collapse') : (language === 'bn' ? 'সব বিস্তারিত' : 'Expand All')}</span>
              </button>

              <button
                id="ledger-add-expense-btn"
                onClick={openAddExpense}
                className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-950/30 transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-slate-950" />
                <span>{language === 'bn' ? 'আজকের খরচ লিখুন' : 'Add Expense'}</span>
              </button>
            </div>
          </div>

          {/* Daily Cards Ledger List */}
          <div className="space-y-3">
            {filteredDates.map((dateStr) => {
              const day = records[dateStr];
              if (!day) return null;
              const summary = calculateDailySummary(day);
              const isSelected = dateStr === currentDate;
              const isExpanded = !!expandedDates[dateStr];
              const dayExpenses: ExpenseItem[] = day.expenses || [];
              const dayDuePayments = day.duePayments || [];

              return (
                <div
                  key={dateStr}
                  id={`history-day-card-${dateStr}`}
                  className={`rounded-3xl border transition-all duration-200 overflow-hidden ${
                    isSelected
                      ? 'bg-slate-900/95 border-amber-400/80 shadow-xl ring-1 ring-amber-400/40'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Card Header & Main Grid */}
                  <div
                    onClick={() => toggleDateExpanded(dateStr)}
                    className="p-4 sm:p-5 cursor-pointer select-none transition-colors hover:bg-slate-900/40"
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      {/* Left: Date & Subtitle & Badges */}
                      <div className="flex items-start sm:items-center gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-bold shrink-0 transition-transform ${
                            isSelected
                              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                              : 'bg-slate-800/90 text-amber-400 border border-slate-700'
                          }`}
                        >
                          <Calendar className="w-5 h-5" />
                          <span className="text-[9px] uppercase tracking-wider mt-0.5">
                            {new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' })}
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm sm:text-base font-bold text-white">
                              {formatDateDisplay(dateStr, language)}
                            </h3>

                            {isSelected && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 shadow-sm flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5" />
                                <span>{language === 'bn' ? 'বর্তমান সক্রিয় দিন' : 'Current Active Day'}</span>
                              </span>
                            )}

                            {/* Expense Badge */}
                            {dayExpenses.length > 0 ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-500/40 flex items-center gap-1 font-mono">
                                <Receipt className="w-3 h-3 text-amber-400" />
                                <span>
                                  খরচ: {formatCurrency(summary.totalExpenses, language)} ({dayExpenses.length} টি)
                                </span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-500 px-2 py-0.5 rounded-full bg-slate-800/50 border border-slate-700/50">
                                কোনো খরচ নেই
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 mt-1">
                            <span className="flex items-center gap-1">
                              <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
                              <span>
                                {day.sales.length} {language === 'bn' ? 'টি বিক্রয়' : 'sales'} (
                                {formatWeight(summary.totalWeightSoldKg)})
                              </span>
                            </span>

                            {dayDuePayments.length > 0 && (
                              <span className="text-emerald-400 font-medium flex items-center gap-1">
                                • <ArrowDownRight className="w-3.5 h-3.5" />
                                <span>
                                  {dayDuePayments.length} টি বাকি আদায় (+
                                  {formatCurrency(summary.totalDueCollected, language)})
                                </span>
                              </span>
                            )}

                            {summary.totalDueCarried > 0 && (
                              <span className="text-rose-400 font-medium">
                                • নতুন বাকি ৳{summary.totalDueCarried}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Key 5 Financial Metric Tiles */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 w-full lg:w-auto text-left sm:text-right">
                        {/* 1. Revenue */}
                        <div className="p-2 sm:p-0 rounded-xl bg-slate-950/40 sm:bg-transparent">
                          <span className="text-[10px] text-slate-400 block">
                            {language === 'bn' ? 'মোট বিক্রয়' : 'Revenue'}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-amber-400 font-mono">
                            {formatCurrency(summary.totalRevenue, language)}
                          </span>
                        </div>

                        {/* 2. Expenses */}
                        <div className="p-2 sm:p-0 rounded-xl bg-amber-950/20 sm:bg-transparent">
                          <span className="text-[10px] text-amber-300 block font-medium flex items-center sm:justify-end gap-1">
                            <Receipt className="w-3 h-3 text-amber-400 hidden sm:inline" />
                            <span>{language === 'bn' ? 'দোকান পরিচালন ব্যয়' : 'Expenses'}</span>
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-amber-400 font-mono">
                            -{formatCurrency(summary.totalExpenses, language)}
                          </span>
                        </div>

                        {/* 3. PhonePe */}
                        <div className="p-2 sm:p-0 rounded-xl bg-slate-950/40 sm:bg-transparent">
                          <span className="text-[10px] text-sky-400 block">PhonePe</span>
                          <span className="text-xs sm:text-sm font-bold text-white font-mono">
                            {formatCurrency(summary.netPhonePeBalance, language)}
                          </span>
                        </div>

                        {/* 4. Net Cash Drawer */}
                        <div className="p-2 sm:p-0 rounded-xl bg-slate-950/40 sm:bg-transparent">
                          <span className="text-[10px] text-emerald-300 block">
                            {language === 'bn' ? 'ক্যাশ ড্রয়ার জমা' : 'Net Cash'}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-emerald-300 font-mono">
                            {formatCurrency(summary.netCashAfterExpenses, language)}
                          </span>
                        </div>

                        {/* 5. True Net Profit */}
                        <div className="col-span-2 sm:col-span-1 p-2 sm:p-0 rounded-xl bg-emerald-950/30 sm:bg-transparent">
                          <span className="text-[10px] text-emerald-400 block font-medium">
                            {language === 'bn' ? 'প্রকৃত নিট লাভ' : 'Net Profit'}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-emerald-400 font-mono flex items-center sm:justify-end gap-1">
                            <span>{formatCurrency(summary.netOperatingProfit, language)}</span>
                            <span className="text-[9px] text-emerald-500/90 font-normal">
                              ({summary.profitMarginPercent.toFixed(0)}%)
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Expand Toggle Indicator & Action Buttons */}
                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => toggleDateExpanded(dateStr, e)}
                          className="px-2.5 py-1 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5 text-amber-400" />
                          <span>
                            {isExpanded
                              ? language === 'bn'
                                ? 'বিস্তারিত লুকান'
                                : 'Hide Details'
                              : language === 'bn'
                              ? `বিস্তারিত খরচ ও লেজার (${dayExpenses.length} টি খরচ)`
                              : `View Expenses & Ledger (${dayExpenses.length})`}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleDownloadDayPdf(dateStr, e)}
                          disabled={pdfGeneratingDate === dateStr}
                          className="px-2.5 py-1 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          title="এই দিনের সম্পূর্ণ আর্থিক PDF রিপোর্ট ডাউনলোড করুন"
                        >
                          {pdfGeneratingDate === dateStr ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                          ) : (
                            <Download className="w-3.5 h-3.5 text-sky-400" />
                          )}
                          <span className="hidden sm:inline">
                            {pdfGeneratingDate === dateStr
                              ? language === 'bn'
                                ? 'তৈরি হচ্ছে...'
                                : 'Generating...'
                              : language === 'bn'
                              ? 'PDF রিপোর্ট'
                              : 'PDF Report'}
                          </span>
                        </button>
                      </div>

                      {/* Open Day Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentDate(dateStr);
                          setActiveTab('daily');
                        }}
                        className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        <span>{language === 'bn' ? 'দিনটিতে যান' : 'Open Day POS'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* EXPANDABLE COMPREHENSIVE EXPENSES & SETTLEMENT DRAWER */}
                  {isExpanded && (
                    <div className="p-4 sm:p-5 bg-slate-950/90 border-t border-slate-800 space-y-4 animate-in slide-in-from-top-2 duration-200">
                      {/* Section 1: Itemized Expenses Breakdown */}
                      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Receipt className="w-4 h-4" />
                            <span>
                              {language === 'bn'
                                ? `দোকান পরিচালন খরচের খাতা (${dayExpenses.length} টি ভাউচার এন্ট্রি)`
                                : `Itemized Expenses Ledger (${dayExpenses.length} entries)`}
                            </span>
                          </h4>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-amber-400 font-mono bg-amber-950/60 px-2.5 py-0.5 rounded-lg border border-amber-500/30">
                              মোট খরচ: {formatCurrency(summary.totalExpenses, language)}
                            </span>

                            {dateStr === currentDate && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openAddExpense();
                                }}
                                className="px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-amber-600"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{language === 'bn' ? 'নতুন খরচ' : 'Add'}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {dayExpenses.length === 0 ? (
                          <div className="py-6 text-center text-xs text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800/80">
                            <Receipt className="w-6 h-6 mx-auto text-slate-600 mb-1.5" />
                            <p>
                              {language === 'bn'
                                ? 'এই দিনে কোনো অতিরিক্ত দোকান পরিচালন খরচ রেকর্ড করা হয়নি।'
                                : 'No operating expenses logged on this day.'}
                            </p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {dayExpenses.map((exp, idx) => {
                              const catConfig = EXPENSE_CATEGORIES.find((c) => c.id === exp.category);
                              const isPhonePe = exp.paymentMethod === 'phonepe';

                              return (
                                <div
                                  key={exp.id || idx}
                                  className="p-3 rounded-2xl bg-slate-950 border border-slate-800/90 flex items-start justify-between gap-3 hover:border-slate-700 transition-colors"
                                >
                                  <div className="flex items-start gap-2.5">
                                    <div
                                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold shrink-0 mt-0.5 ${
                                        isPhonePe
                                          ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                      }`}
                                    >
                                      {getExpenseIcon(exp.category)}
                                    </div>

                                    <div>
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-xs font-bold text-white">{exp.title}</span>
                                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-amber-300 font-medium">
                                          {catConfig?.nameBn || exp.category}
                                        </span>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 mt-1">
                                        {exp.vendorName && (
                                          <span className="text-slate-300">
                                            দোকান/প্রাপক: <strong>{exp.vendorName}</strong>
                                          </span>
                                        )}
                                        {exp.receiptNo && (
                                          <span className="text-slate-500 font-mono">
                                            ভাউচার: #{exp.receiptNo}
                                          </span>
                                        )}
                                        <span className="text-slate-500 flex items-center gap-0.5">
                                          <Clock className="w-2.5 h-2.5" />
                                          <span>
                                            {new Date(exp.timestamp).toLocaleTimeString([], {
                                              hour: '2-digit',
                                              minute: '2-digit',
                                            })}
                                          </span>
                                        </span>
                                      </div>

                                      {exp.notes && (
                                        <p className="text-[10px] text-slate-500 italic mt-0.5 line-clamp-1">
                                          "{exp.notes}"
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <div className="text-xs sm:text-sm font-black text-amber-400 font-mono">
                                      -{formatCurrency(exp.amount, language)}
                                    </div>
                                    <span
                                      className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                        isPhonePe
                                          ? 'bg-sky-950 text-sky-400 border border-sky-500/30'
                                          : 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                      }`}
                                    >
                                      {isPhonePe ? 'PhonePe' : 'ক্যাশ'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Section 2: Detailed Financial Balancing Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Financial P&L Breakdown */}
                        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs space-y-2">
                          <h5 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                            <span>আর্থিক লাভ-ক্ষতি বিবরণী (P&L Matrix)</span>
                          </h5>
                          <div className="space-y-1.5 text-slate-400">
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>মোট পণ্য বিক্রয় মূল্য:</span>
                              <span className="font-bold text-white font-mono">
                                {formatCurrency(summary.totalRevenue, language)}
                              </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>বিক্রিত মালের ক্রয় খরচ (COGS):</span>
                              <span className="font-bold text-rose-400 font-mono">
                                -{formatCurrency(summary.totalCostOfGoodsSold, language)}
                              </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>প্রদত্ত বিশেষ ছাড় (Discount):</span>
                              <span className="font-bold text-purple-400 font-mono">
                                -{formatCurrency(summary.totalDiscountGiven || 0, language)}
                              </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>দৈনিক দোকান পরিচালন খরচ (Expenses):</span>
                              <span className="font-bold text-amber-400 font-mono">
                                -{formatCurrency(summary.totalExpenses, language)}
                              </span>
                            </div>
                            <div className="flex justify-between pt-1 text-sm font-bold text-emerald-400">
                              <span>প্রকৃত নিট লাভ (True Net Profit):</span>
                              <span className="font-mono">{formatCurrency(summary.netOperatingProfit, language)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Cash & Digital Drawer Balancing */}
                        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs space-y-2">
                          <h5 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1">
                            <Wallet className="w-3.5 h-3.5 text-sky-400" />
                            <span>ক্যাশ ড্রয়ার ও ফান্ড নিষ্পত্তি (Drawer Settlement)</span>
                          </h5>
                          <div className="space-y-1.5 text-slate-400">
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>নগদ বিক্রয় প্রাপ্তি (Cash In):</span>
                              <span className="font-bold text-emerald-300 font-mono">
                                +{formatCurrency(summary.totalCashReceived, language)}
                              </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>নগদ বাকি আদায় (Cash Dues Collected):</span>
                              <span className="font-bold text-emerald-300 font-mono">
                                +{formatCurrency(summary.totalDueCash || 0, language)}
                              </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>ক্যাশ থেকে পরিশোধিত খরচ (Cash Expenses):</span>
                              <span className="font-bold text-amber-400 font-mono">
                                -{formatCurrency(summary.cashExpenses || 0, language)}
                              </span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-slate-800">
                              <span>PhonePe মোট জমা (UPI Net):</span>
                              <span className="font-bold text-sky-400 font-mono">
                                {formatCurrency(summary.netPhonePeBalance, language)}
                              </span>
                            </div>
                            <div className="flex justify-between pt-1 text-sm font-bold text-emerald-300">
                              <span>অবশিষ্ট ক্যাশ ড্রয়ার জমা:</span>
                              <span className="font-mono">{formatCurrency(summary.netCashAfterExpenses, language)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: Bottom Quick Action Links */}
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="text-slate-400">
                          {day.notes ? (
                            <span className="italic">নোট: "{day.notes}"</span>
                          ) : (
                            <span className="text-slate-500">এই দিনের হিসাব সঠিকভাবে সংগৃহীত ও সংরক্ষিত।</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setCurrentDate(dateStr);
                              openPosReport();
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 text-amber-400" />
                            <span>{language === 'bn' ? 'পূর্ণাঙ্গ POS প্রতিবেদন' : 'Full POS Report'}</span>
                          </button>

                          <button
                            onClick={() => {
                              setCurrentDate(dateStr);
                              setActiveTab('daily');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <span>{language === 'bn' ? 'দিনটিতে যান' : 'Go to Day POS'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredDates.length === 0 && (
              <div className="p-8 text-center bg-slate-900/40 rounded-3xl border border-slate-800 text-slate-400 text-xs space-y-2">
                <Calendar className="w-8 h-8 mx-auto text-slate-600" />
                <p>
                  {language === 'bn'
                    ? 'কোনো তারিখ পাওয়া যায়নি। ফিল্টার বা সার্চ পরিবর্তন করুন।'
                    : 'No matching daily records found.'}
                </p>
                <button
                  onClick={() => {
                    setDaySearchQuery('');
                    setDayFilter('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>{language === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* CLIENTS & DUE LEDGER VIEW */
        <div className="space-y-4">
          {/* Header Stats for Client Ledger */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">
                  {language === 'bn' ? 'মোট সংরক্ষিত খরিদ্দার' : 'Total Saved Clients'}
                </span>
                <div className="text-xl font-bold text-white mt-1">{clients.length} জন</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/40 flex items-center justify-between">
              <div>
                <span className="text-xs text-rose-300 block font-medium">
                  {language === 'bn' ? 'বাজারে সর্বমোট বাকি (দেনা)' : 'Total Due Outstanding'}
                </span>
                <div className="text-xl font-black text-rose-300 mt-1 font-mono">
                  {formatCurrency(totalDueAcrossAllClients, language)}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">
                  {language === 'bn' ? 'বাকি থাকা গ্রাহক' : 'Clients with Dues'}
                </span>
                <div className="text-xl font-bold text-amber-400 mt-1 font-mono">
                  {clientsWithDueCount} জন
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Tag className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Action Toolbar: Add Client & Collect Due + Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                id="client-ledger-search"
                type="text"
                value={clientSearchQuery}
                onChange={(e) => setClientSearchQuery(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'গ্রাহকের নাম, মোবাইল নম্বর বা ঠিকানা খুঁজুন...'
                    : 'Search client by name, phone or address...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Filter Chips */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-900 p-1 rounded-2xl border border-slate-800">
              <button
                onClick={() => setClientFilter('all')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  clientFilter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'সব' : 'All'} ({clients.length})
              </button>
              <button
                onClick={() => setClientFilter('due')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  clientFilter === 'due'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'বাকি আছে' : 'With Due'} ({clientsWithDueCount})
              </button>
              <button
                onClick={() => setClientFilter('cleared')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  clientFilter === 'cleared'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'পরিশোধিত' : 'Cleared'}
              </button>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                id="top-collect-due-btn"
                onClick={() => openCollectDue()}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/40 transition-all active:scale-95 cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>{language === 'bn' ? 'বাকি টাকা জমা নিন' : 'Collect Due'}</span>
              </button>

              <button
                id="top-add-client-btn"
                onClick={openAddClient}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{language === 'bn' ? 'নতুন গ্রাহক' : 'Add Client'}</span>
              </button>
            </div>
          </div>

          {/* Client Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredClients.map((client) => {
              const hasDue = (client.totalDue || 0) > 0;
              return (
                <div
                  key={client.id}
                  id={`client-card-${client.id}`}
                  className={`p-4 rounded-3xl border transition-all duration-200 ${
                    hasDue
                      ? 'bg-slate-900/95 border-rose-500/30 shadow-lg shadow-rose-950/20 hover:border-rose-500/50'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Top section: Avatar, Name, Phone, Address */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-base shrink-0 ${
                          hasDue
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {client.name.charAt(0)}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-white">{client.name}</h4>
                          {hasDue ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300 bg-rose-950/80 px-2 py-0.5 rounded-full border border-rose-500/40">
                              <BookOpen className="w-2.5 h-2.5" />
                              <span>বকেয়া {formatCurrency(client.totalDue || 0, language)}</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-500/30">
                              বাকি নেই
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400 mt-1">
                          {client.phone && (
                            <a
                              href={`tel:${client.phone}`}
                              className="flex items-center gap-1 hover:text-amber-400 transition-colors"
                            >
                              <Phone className="w-3 h-3 text-slate-500" />
                              <span>{client.phone}</span>
                            </a>
                          )}
                          {client.address && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-500" />
                              <span className="truncate max-w-[140px]">{client.address}</span>
                            </div>
                          )}
                        </div>

                        {client.notes && (
                          <p className="text-[11px] text-slate-500 mt-1 italic line-clamp-1">
                            "{client.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right side due amount */}
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-400 block font-medium">
                        {language === 'bn' ? 'বর্তমান বকেয়া' : 'Current Due'}
                      </span>
                      <span
                        className={`text-base font-black font-mono ${
                          hasDue ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {formatCurrency(client.totalDue || 0, language)}
                      </span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-3.5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {/* Collect Due Button */}
                      {hasDue && (
                        <button
                          id={`collect-due-btn-${client.id}`}
                          onClick={() => openCollectDue(client)}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>{language === 'bn' ? 'বাকি জমা' : 'Collect'}</span>
                        </button>
                      )}

                      {/* View Full Ledger Button */}
                      <button
                        onClick={() => openClientHistory(client)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        title="সম্পূর্ণ লেনদেন ইতিহাস দেখুন"
                      >
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        <span>{language === 'bn' ? 'খাতা লেজার' : 'Ledger'}</span>
                      </button>

                      {/* WhatsApp Reminder if due */}
                      {hasDue && client.phone && (
                        <button
                          onClick={() => handleWhatsAppReminder(client)}
                          className="p-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-400 text-xs transition-colors cursor-pointer"
                          title="WhatsApp এ বাকি তাগাদা পাঠান"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Edit and Delete */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditClient(client)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="গ্রাহকের তথ্য পরিবর্তন"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`আপনি কি "${client.name}" এর খাতা মুছে ফেলতে চান?`)) {
                            deleteClientProfile(client.id);
                          }
                        }}
                        className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="গ্রাহক প্রোফাইল ডিলিট"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredClients.length === 0 && (
              <div className="col-span-full p-8 text-center bg-slate-900/40 rounded-3xl border border-slate-800 text-slate-400 text-xs space-y-2">
                <Users className="w-8 h-8 mx-auto text-slate-600" />
                <p>
                  {language === 'bn'
                    ? 'কোনো গ্রাহক পাওয়া যায়নি। নতুন গ্রাহক যুক্ত করুন।'
                    : 'No clients found. Add a new client.'}
                </p>
                <button
                  onClick={openAddClient}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'bn' ? 'নতুন গ্রাহক যোগ করুন' : 'Add Client'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
