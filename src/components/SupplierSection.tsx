import React, { useState, useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import { SupplierProfile, SupplierTransaction } from '../types';
import {
  Building2,
  Plus,
  Search,
  Filter,
  Phone,
  MapPin,
  TrendingUp,
  RotateCcw,
  Banknote,
  BookOpen,
  Edit2,
  Trash2,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Truck,
  Hash,
  Scale,
  DollarSign,
  Wallet,
  Sparkles,
  Calculator,
  Printer,
  ChevronRight,
  BarChart3,
  Layers,
  Percent,
} from 'lucide-react';
import { formatCurrency, formatDateBangla, getTodayDateString } from '../utils/storage';

export const SupplierSection: React.FC = () => {
  const {
    suppliers,
    supplierTransactions,
    openAddSupplier,
    openEditSupplier,
    deleteSupplierProfile,
    openSupplierLedger,
    openSupplierPayment,
    openRestock,
    openReturn,
    addSupplierTransaction,
    products,
    language,
    currentDate,
  } = useShop();

  // Sub-navigation view modes
  const [sectionView, setSectionView] = useState<'profiles' | 'daily_calculator' | 'matrix'>('profiles');

  // Search & Filters for Profiles view
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'due' | 'advance' | 'clear'>('all');

  // Daily Calculator Section state
  const [calcDate, setCalcDate] = useState(currentDate || getTodayDateString());
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('all');
  const [calcSearchQuery, setCalcSearchQuery] = useState('');

  // Quick Daily Calculator Form State
  const [quickSupplierId, setQuickSupplierId] = useState(suppliers[0]?.id || '');
  const [quickProductId, setQuickProductId] = useState(products[0]?.id || '');
  const [quickPcs, setQuickPcs] = useState('');
  const [quickWeightKg, setQuickWeightKg] = useState('');
  const [quickRatePerKg, setQuickRatePerKg] = useState('');
  const [quickPaidAmount, setQuickPaidAmount] = useState('');
  const [quickPaymentMethod, setQuickPaymentMethod] = useState<'cash' | 'bkash' | 'bank' | 'advance'>('cash');
  const [quickNotes, setQuickNotes] = useState('');
  const [calcSuccessMsg, setCalcSuccessMsg] = useState('');

  // Calculated values for quick form
  const parsedWeight = parseFloat(quickWeightKg) || 0;
  const parsedRate = parseFloat(quickRatePerKg) || 0;
  const parsedPcs = parseInt(quickPcs, 10) || 0;
  const quickTotalCost = Math.round(parsedWeight * parsedRate);
  const parsedPaid = parseFloat(quickPaidAmount) || 0;
  const quickRemainingDue = Math.max(0, quickTotalCost - parsedPaid);
  const quickAvgWeightPerBird = parsedPcs > 0 && parsedWeight > 0 ? (parsedWeight / parsedPcs).toFixed(2) : '0.00';

  // Overall Global Calculations across all suppliers
  const totalDueToAllSuppliers = suppliers.reduce((sum, s) => sum + (s.currentDueToSupplier || 0), 0);
  const totalAdvanceWithSuppliers = suppliers.reduce((sum, s) => sum + (s.currentAdvanceBalance || 0), 0);

  const totalSupplierPurchases = supplierTransactions
    .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
    .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

  const totalSupplierPaid = supplierTransactions
    .filter(
      (t) =>
        t.type === 'payment' ||
        (t.type as string) === 'payment_made' ||
        ((t.type === 'purchase' || (t.type as string) === 'restock_purchase') && (t.paidAmount || 0) > 0)
    )
    .reduce(
      (sum, t) =>
        sum +
        (t.type === 'payment' || (t.type as string) === 'payment_made'
          ? t.totalAmount || (t as any).amount || 0
          : t.paidAmount || 0),
      0
    );

  const totalAdvanceGivenAll = supplierTransactions
    .filter((t) => t.type === 'advance_payment')
    .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

  const totalReturnCredits = supplierTransactions
    .filter((t) => t.type === 'return_credit')
    .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

  const totalWeightSuppliedKg = supplierTransactions
    .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
    .reduce((sum, t) => sum + (t.weightKg || 0), 0);

  const totalPiecesSupplied = supplierTransactions
    .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
    .reduce((sum, t) => sum + (t.quantityPcs || 0), 0);

  // Filtered suppliers for Profiles Tab
  const filteredSuppliers = suppliers.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.farmName && s.farmName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.phone && s.phone.includes(searchQuery));

    if (!matchesSearch) return false;

    if (filterStatus === 'due') return (s.currentDueToSupplier || 0) > 0;
    if (filterStatus === 'advance') return (s.currentAdvanceBalance || 0) > 0;
    if (filterStatus === 'clear') return (s.currentDueToSupplier || 0) <= 0 && (s.currentAdvanceBalance || 0) <= 0;
    return true;
  });

  // Daily Calculations & Filtered Transactions for Daily Section
  const dailyTransactions = useMemo(() => {
    return supplierTransactions.filter((t) => {
      const matchDate = !calcDate || t.date === calcDate;
      const matchSupplier =
        selectedSupplierId === 'all' ||
        t.supplierId === selectedSupplierId ||
        (t.supplierName &&
          suppliers.find((s) => s.id === selectedSupplierId)?.name.toLowerCase() ===
            t.supplierName.toLowerCase());

      if (!matchDate || !matchSupplier) return false;

      if (calcSearchQuery) {
        const q = calcSearchQuery.toLowerCase();
        const supName = (t.supplierName || '').toLowerCase();
        const prodName = (t.productName || '').toLowerCase();
        const notes = (t.notes || '').toLowerCase();
        return supName.includes(q) || prodName.includes(q) || notes.includes(q);
      }

      return true;
    });
  }, [supplierTransactions, calcDate, selectedSupplierId, calcSearchQuery, suppliers]);

  // Aggregate stats for the selected date & filter in Daily Calculator
  const dailyMetrics = useMemo(() => {
    const purchases = dailyTransactions.filter(
      (t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase'
    );
    const payments = dailyTransactions.filter(
      (t) => t.type === 'payment' || (t.type as string) === 'payment_made'
    );
    const advances = dailyTransactions.filter((t) => t.type === 'advance_payment');
    const advanceAdjustments = dailyTransactions.filter((t) => t.type === 'advance_adjustment');
    const returns = dailyTransactions.filter((t) => t.type === 'return_credit');

    const totalWeight = purchases.reduce((sum, t) => sum + (t.weightKg || 0), 0);
    const totalPcs = purchases.reduce((sum, t) => sum + (t.quantityPcs || 0), 0);
    const totalPurchaseCost = purchases.reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);
    const directPaidInPurchases = purchases.reduce((sum, t) => sum + (t.paidAmount || 0), 0);
    const separatePaymentsPaid = payments.reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);
    const totalPaidToday = directPaidInPurchases + separatePaymentsPaid;
    const totalAdvanceGivenToday = advances.reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);
    const totalAdvanceAdjustedToday = advanceAdjustments.reduce(
      (sum, t) => sum + (t.totalAmount || (t as any).amount || 0),
      0
    );
    const totalReturnCreditToday = returns.reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

    const netDueAddedToday = Math.max(
      0,
      totalPurchaseCost - totalPaidToday - totalAdvanceAdjustedToday - totalReturnCreditToday
    );

    const avgRatePerKg = totalWeight > 0 ? (totalPurchaseCost / totalWeight).toFixed(2) : '0.00';
    const avgWeightPerBird = totalPcs > 0 && totalWeight > 0 ? (totalWeight / totalPcs).toFixed(2) : '0.00';

    return {
      totalWeight,
      totalPcs,
      totalPurchaseCost,
      totalPaidToday,
      totalAdvanceGivenToday,
      totalAdvanceAdjustedToday,
      totalReturnCreditToday,
      netDueAddedToday,
      avgRatePerKg,
      avgWeightPerBird,
      purchasesCount: purchases.length,
      paymentsCount: payments.length,
      advancesCount: advances.length,
    };
  }, [dailyTransactions]);

  // Handler for Quick Daily Transaction Calculation & Save
  const handleSaveQuickTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSupplierId) {
      alert(language === 'bn' ? 'অনুগ্রহ করে সাপ্লায়ার নির্বাচন করুন।' : 'Please select a supplier.');
      return;
    }
    if (parsedWeight <= 0 || parsedRate <= 0) {
      alert(language === 'bn' ? 'ওজন এবং দর সঠিকভাবে দিন।' : 'Please enter valid weight and rate.');
      return;
    }

    const targetSupplier = suppliers.find((s) => s.id === quickSupplierId);
    const targetProduct = products.find((p) => p.id === quickProductId);

    const supplierName = targetSupplier?.name || 'Supplier';
    const productName = targetProduct
      ? language === 'bn'
        ? targetProduct.nameBn
        : targetProduct.nameEn
      : 'Chicken';

    addSupplierTransaction({
      supplierId: quickSupplierId,
      supplierName: supplierName,
      type: 'purchase',
      date: calcDate,
      totalAmount: quickTotalCost,
      paidAmount: parsedPaid,
      dueAmount: quickRemainingDue,
      weightKg: parsedWeight,
      quantityPcs: parsedPcs > 0 ? parsedPcs : undefined,
      rate: parsedRate,
      productId: quickProductId,
      productName: productName,
      paymentMethod: quickPaymentMethod,
      notes: quickNotes.trim() || undefined,
    });

    setCalcSuccessMsg(
      language === 'bn'
        ? `✓ সফলভাবে ${supplierName}-এর চালানের হিসাব (৳${quickTotalCost}) সংরক্ষিত ও আপডেট হয়েছে!`
        : `✓ Successfully recorded batch for ${supplierName} (৳${quickTotalCost})!`
    );

    // Reset inputs
    setQuickWeightKg('');
    setQuickRatePerKg('');
    setQuickPcs('');
    setQuickPaidAmount('');
    setQuickNotes('');

    setTimeout(() => {
      setCalcSuccessMsg('');
    }, 4000);
  };

  const getProductName = (prodId?: string, fallback?: string) => {
    if (fallback) return fallback;
    if (!prodId) return '';
    const p = products.find((x) => x.id === prodId);
    return p ? (language === 'bn' ? p.nameBn : p.nameEn) : prodId;
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner & Quick Navigation Bar */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/20 p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                <Building2 className="w-5 h-5" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {language === 'bn' ? 'সাপ্লায়ার ও মহাজন হিসাব হাব' : 'Supplier & Vendor Hub'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              {language === 'bn'
                ? 'মুরগির চালান ক্রয়, মুরগির সংখ্যা (পিস), ওজন, দর, দৈনিক লেনদেন হিসাব ও ডেডিকেটেড প্রোফাইল খতিয়ান'
                : 'Dedicated supplier profiles, chicken count (pcs), weight batches, daily calculations & ledger'}
            </p>
          </div>

          {/* Top Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="top-restock-btn"
              onClick={() => openRestock()}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-950/50 transition-all active:scale-95 cursor-pointer"
            >
              <TrendingUp className="w-4 h-4" />
              <span>{language === 'bn' ? '+ নতুন চালান এন্ট্রি' : '+ New Batch Restock'}</span>
            </button>

            <button
              id="add-new-supplier-btn"
              onClick={openAddSupplier}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-xs font-extrabold shadow-lg shadow-amber-950/40 transition-all active:scale-95 cursor-pointer ring-2 ring-amber-400/30"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{language === 'bn' ? '+ নতুন সাপ্লায়ার যোগ' : '+ Add New Supplier'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Switcher Tabs inside Section */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            id="view-profiles-tab"
            onClick={() => setSectionView('profiles')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              sectionView === 'profiles'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>{language === 'bn' ? 'সাপ্লায়ার প্রোফাইল সমূহ' : 'Supplier Profiles'}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-900 text-amber-300 text-[10px]">
              {suppliers.length}
            </span>
          </button>

          <button
            id="view-daily-calc-tab"
            onClick={() => setSectionView('daily_calculator')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              sectionView === 'daily_calculator'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Calculator className="w-4 h-4 text-emerald-400" />
            <span>{language === 'bn' ? 'দৈনিক লেনদেন হিসাব ও ক্যালকুলেটর' : 'Daily Calculations & Calculator'}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px]">
              {language === 'bn' ? 'স্মার্ট হিসাব' : 'Live Calc'}
            </span>
          </button>

          <button
            id="view-matrix-tab"
            onClick={() => setSectionView('matrix')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              sectionView === 'matrix'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span>{language === 'bn' ? 'মহাজন তুলনা ও খতিয়ান ম্যাট্রিক্স' : 'Vendor Ledger Matrix'}</span>
          </button>
        </div>
      </div>

      {/* Global KPI Summary Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* Total Birds & Weight */}
        <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{language === 'bn' ? 'মোট সরবরাহকৃত মুরগি' : 'Total Birds & Weight'}</span>
            <Scale className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg sm:text-xl font-black text-white font-mono">
            {totalWeightSuppliedKg.toFixed(1)} <span className="text-xs font-normal text-slate-400">KG</span>
          </div>
          <span className="text-xs text-amber-300 font-mono font-semibold">
            {totalPiecesSupplied} {language === 'bn' ? 'পিস মুরগি' : 'birds/pcs'}
          </span>
        </div>

        {/* Total Purchases Volume */}
        <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{language === 'bn' ? 'মোট চালান ক্রয়মূল্য' : 'Total Purchases'}</span>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-lg sm:text-xl font-black text-blue-400 font-mono">
            {formatCurrency(totalSupplierPurchases, language)}
          </div>
          <span className="text-xs text-slate-400">
            {supplierTransactions.filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase').length}{' '}
            {language === 'bn' ? 'টি চালান' : 'batches'}
          </span>
        </div>

        {/* Total Paid Out */}
        <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{language === 'bn' ? 'পরিশোধিত অর্থ' : 'Total Paid Out'}</span>
            <Banknote className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg sm:text-xl font-black text-emerald-400 font-mono">
            {formatCurrency(totalSupplierPaid, language)}
          </div>
          <span className="text-xs text-slate-400">{language === 'bn' ? 'নগদ ও অনলাইন' : 'Settled amount'}</span>
        </div>

        {/* Total Advance Balances */}
        <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span className="text-amber-300 font-semibold">{language === 'bn' ? 'মোট অগ্রিম জমা' : 'Advance Balances'}</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg sm:text-xl font-black text-amber-400 font-mono">
            {formatCurrency(totalAdvanceWithSuppliers, language)}
          </div>
          <span className="text-xs text-slate-400">
            {suppliers.filter((s) => (s.currentAdvanceBalance || 0) > 0).length}{' '}
            {language === 'bn' ? 'জন মহাজনে অগ্রিম' : 'vendors with advance'}
          </span>
        </div>

        {/* Net Current Payable Due */}
        <div className="p-4 rounded-3xl bg-gradient-to-br from-rose-950/40 to-slate-900 border border-rose-500/30 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-rose-300 text-xs mb-1 font-semibold">
            <span>{language === 'bn' ? 'বর্তমান মোট বকেয়া পাওনা' : 'Net Total Due'}</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-lg sm:text-xl font-black text-rose-400 font-mono">
            {formatCurrency(totalDueToAllSuppliers, language)}
          </div>
          <span className="text-xs text-rose-300/80">
            {suppliers.filter((s) => (s.currentDueToSupplier || 0) > 0).length}{' '}
            {language === 'bn' ? 'জন মহাজনের বাকি' : 'vendors payable'}
          </span>
        </div>
      </div>

      {/* VIEW 1: SUPPLIER PROFILES DIRECTORY */}
      {sectionView === 'profiles' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Search, Filter & Quick Add Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  language === 'bn'
                    ? 'সাপ্লায়ারের নাম, ফার্ম বা ফোন নম্বর দিয়ে খুঁজুন...'
                    : 'Search supplier name, farm or phone...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0 flex-wrap">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterStatus === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'সকল' : 'All'} ({suppliers.length})
              </button>
              <button
                onClick={() => setFilterStatus('due')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterStatus === 'due' ? 'bg-rose-500 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'বকেয়া আছে' : 'Has Due'} ({suppliers.filter((s) => (s.currentDueToSupplier || 0) > 0).length})
              </button>
              <button
                onClick={() => setFilterStatus('advance')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterStatus === 'advance'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'অগ্রিম জমা আছে' : 'Advance'} ({suppliers.filter((s) => (s.currentAdvanceBalance || 0) > 0).length})
              </button>
              <button
                onClick={() => setFilterStatus('clear')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterStatus === 'clear' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'bn' ? 'পরিশোধিত' : 'Cleared'}
              </button>
            </div>
          </div>

          {/* Supplier Profile Cards Grid */}
          {filteredSuppliers.length === 0 ? (
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-10 text-center space-y-3">
              <Building2 className="w-12 h-12 text-slate-600 mx-auto opacity-60" />
              <h4 className="text-base font-bold text-slate-300">
                {language === 'bn' ? 'কোনো সাপ্লায়ার প্রোফাইল পাওয়া যায়নি' : 'No supplier profiles found'}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {language === 'bn'
                  ? 'নতুন মুরগির ফার্ম বা মহাজনের হিসাব ও লেনদেন রাখতে নিচে "নতুন সাপ্লায়ার যোগ" বাটনে ক্লিক করুন।'
                  : 'Click below to register supplier details and start tracking batches & ledger.'}
              </p>
              <button
                onClick={openAddSupplier}
                className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg inline-flex items-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{language === 'bn' ? 'নতুন সাপ্লায়ার যোগ করুন' : 'Add New Supplier'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSuppliers.map((supplier) => {
                const due = supplier.currentDueToSupplier || 0;
                const advance = supplier.currentAdvanceBalance || 0;
                const hasDue = due > 0;
                const hasAdvance = advance > 0;

                // Calculate supplier specific total transactions
                const supplierTx = supplierTransactions.filter(
                  (t) =>
                    t.supplierId === supplier.id ||
                    (t.supplierName && t.supplierName.toLowerCase() === supplier.name.toLowerCase())
                );
                const totalPurchased = supplierTx
                  .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
                  .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

                const totalWeight = supplierTx
                  .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
                  .reduce((sum, t) => sum + (t.weightKg || 0), 0);

                const totalPcs = supplierTx
                  .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
                  .reduce((sum, t) => sum + (t.quantityPcs || 0), 0);

                return (
                  <div
                    key={supplier.id}
                    className="rounded-3xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 p-5 transition-all flex flex-col justify-between gap-4 group shadow-lg shadow-black/20"
                  >
                    {/* Top: Name, Farm, Phone & Due Status */}
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="cursor-pointer" onClick={() => openSupplierLedger(supplier)}>
                          <h4 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors flex items-center gap-1.5">
                            <span>{supplier.name}</span>
                          </h4>
                          {supplier.farmName && (
                            <span className="inline-block mt-0.5 text-xs text-amber-400/90 font-medium">
                              {supplier.farmName}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                              hasDue
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            {hasDue
                              ? language === 'bn'
                                ? `বকেয়া: ৳${due}`
                                : `Due: ৳${due}`
                              : language === 'bn'
                              ? 'বকেয়ামুক্ত ✓'
                              : 'Settled ✓'}
                          </span>

                          {hasAdvance && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              {language === 'bn' ? `অগ্রিম: ৳${advance}` : `Adv: ৳${advance}`}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1 text-xs text-slate-400">
                        {supplier.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-500" />
                            <span>{supplier.phone}</span>
                          </div>
                        )}
                        {supplier.address && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-500" />
                            <span className="truncate max-w-[220px]">{supplier.address}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Mid: Stats pill with Pieces & Weight */}
                    <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">
                          {language === 'bn' ? 'মোট সরবরাহ:' : 'Total Supplied:'}
                        </span>
                        <span className="font-mono font-bold text-white">
                          {totalWeight.toFixed(1)} KG{' '}
                          <span className="text-amber-300 font-normal">
                            ({totalPcs} {language === 'bn' ? 'পিস' : 'pcs'})
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-900 pt-1">
                        <span className="text-[10px] text-slate-400">
                          {language === 'bn' ? 'মোট ক্রয় লেনদেন:' : 'Total Purchases:'}
                        </span>
                        <span className="font-mono font-bold text-blue-400">৳{totalPurchased || 0}</span>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-900 pt-1">
                        <span className="text-[10px] text-slate-400">
                          {language === 'bn' ? 'বর্তমান বকেয়া বাকি:' : 'Net Due:'}
                        </span>
                        <span className={`font-mono font-bold ${hasDue ? 'text-rose-400' : 'text-emerald-400'}`}>
                          ৳{due}
                        </span>
                      </div>
                      {hasAdvance && (
                        <div className="flex items-center justify-between border-t border-slate-900 pt-1">
                          <span className="text-[10px] text-amber-300">
                            {language === 'bn' ? 'অগ্রিম টাকা জমা:' : 'Advance Balance:'}
                          </span>
                          <span className="font-mono font-bold text-amber-400">৳{advance}</span>
                        </div>
                      )}
                    </div>

                    {/* Bottom: Action buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/60">
                      <button
                        onClick={() => openSupplierLedger(supplier)}
                        className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                        <span>{language === 'bn' ? 'ডেডিকেটেড প্রোফাইল' : 'Profile Ledger'}</span>
                      </button>

                      <button
                        onClick={() => openSupplierPayment(supplier)}
                        className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-emerald-950/40 cursor-pointer"
                      >
                        <Banknote className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'টাকা পরিশোধ / অগ্রিম' : 'Pay / Advance'}</span>
                      </button>
                    </div>

                    {/* Edit/Delete row */}
                    <div className="flex items-center justify-end gap-2 text-slate-500 text-[11px] pt-1">
                      <button
                        onClick={() => openEditSupplier(supplier)}
                        className="hover:text-slate-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>{language === 'bn' ? 'সম্পাদনা' : 'Edit'}</span>
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => {
                          if (
                            window.confirm(
                              language === 'bn'
                                ? `আপনি কি "${supplier.name}" সাপ্লায়ারকে মুছে ফেলতে চান?`
                                : `Delete supplier "${supplier.name}"?`
                            )
                          ) {
                            deleteSupplierProfile(supplier.id);
                          }
                        }}
                        className="hover:text-rose-400 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{language === 'bn' ? 'মুছুন' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: DEDICATED DAILY TRANSACTIONS & CALCULATION MATRIX SECTION */}
      {sectionView === 'daily_calculator' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Section Header with Date & Supplier Picker */}
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-amber-400" />
                <span>{language === 'bn' ? 'দৈনিক সাপ্লায়ার চালান ও লেনদেন ক্যালকুলেটর' : 'Daily Supplier Restock & Transaction Engine'}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'তারিখভিত্তিক চালান, পিস, মোট ওজন, দর, তাৎক্ষণিক হিসাব এবং বকেয়া/অগ্রিম হিসাব'
                  : 'Daily calculations breakdown of bird quantities, weight, rates, payments and live balance storage'}
              </p>
            </div>

            {/* Filter Controls: Date & Supplier */}
            <div className="flex items-center gap-2 flex-wrap">
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">
                  {language === 'bn' ? 'তারিখ নির্বাচন:' : 'Date:'}
                </label>
                <input
                  type="date"
                  value={calcDate}
                  onChange={(e) => setCalcDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">
                  {language === 'bn' ? 'সাপ্লায়ার ফিল্টার:' : 'Supplier:'}
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="all">{language === 'bn' ? 'সকল সাপ্লায়ার' : 'All Suppliers'}</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.farmName ? `(${s.farmName})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => window.print()}
                className="mt-3.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                title="Print Report"
              >
                <Printer className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'bn' ? 'প্রিন্ট' : 'Print'}</span>
              </button>
            </div>
          </div>

          {/* Daily Calculation Aggregate Metrics Board */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {/* Birds (Pcs) */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'মুরগির সংখ্যা (পিস):' : 'Total Birds (Pcs):'}
              </span>
              <div className="text-lg font-black text-amber-400 font-mono">
                {dailyMetrics.totalPcs} <span className="text-xs font-normal text-slate-400">পিস</span>
              </div>
              <span className="text-[10px] text-slate-500">
                গড় {dailyMetrics.avgWeightPerBird} KG / পিস
              </span>
            </div>

            {/* Total Weight KG */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'চালানের মোট ওজন:' : 'Total Weight:'}
              </span>
              <div className="text-lg font-black text-white font-mono">
                {dailyMetrics.totalWeight.toFixed(1)} <span className="text-xs font-normal text-slate-400">KG</span>
              </div>
              <span className="text-[10px] text-blue-400 font-mono">
                গড় দর: ৳{dailyMetrics.avgRatePerKg}/KG
              </span>
            </div>

            {/* Total Purchase Amount */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'মোট চালানের মূল্য:' : 'Total Invoiced:'}
              </span>
              <div className="text-lg font-black text-blue-400 font-mono">
                {formatCurrency(dailyMetrics.totalPurchaseCost, language)}
              </div>
              <span className="text-[10px] text-slate-500">
                {dailyMetrics.purchasesCount} {language === 'bn' ? 'টি চালান' : 'batches'}
              </span>
            </div>

            {/* Total Paid Today */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'আজ পরিশোধিত টাকা:' : 'Total Paid Today:'}
              </span>
              <div className="text-lg font-black text-emerald-400 font-mono">
                {formatCurrency(dailyMetrics.totalPaidToday, language)}
              </div>
              <span className="text-[10px] text-emerald-500/80">নগদ ও অনলাইন</span>
            </div>

            {/* Advance Adjusted */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'অগ্রিম সমন্বয়:' : 'Advance Adjusted:'}
              </span>
              <div className="text-lg font-black text-purple-400 font-mono">
                {formatCurrency(dailyMetrics.totalAdvanceAdjustedToday, language)}
              </div>
              <span className="text-[10px] text-slate-500">পূর্বের জমা থেকে</span>
            </div>

            {/* Net Due Added */}
            <div className="p-3.5 rounded-2xl bg-rose-950/30 border border-rose-500/30">
              <span className="text-[11px] text-rose-300 font-semibold block mb-1">
                {language === 'bn' ? 'আজকের নিট বাকি:' : 'Net Due Added:'}
              </span>
              <div className="text-lg font-black text-rose-400 font-mono">
                {formatCurrency(dailyMetrics.netDueAddedToday, language)}
              </div>
              <span className="text-[10px] text-rose-300/70">মহাজনের বকেয়া</span>
            </div>
          </div>

          {/* Quick Daily Restock Calculation & Database Entry Form */}
          <div className="rounded-3xl bg-slate-900 border border-amber-500/30 p-5 sm:p-6 shadow-xl relative">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    {language === 'bn' ? 'দ্রুত চালান হিসাব ও ডাটাবেজে সংরক্ষণ ফর্ম' : 'Quick Batch Calculation & Direct Save'}
                  </h4>
                  <span className="text-xs text-slate-400">
                    {language === 'bn' ? 'ওজন ও দর দিলে মোট মূল্য ও বকেয়া হিসাব স্বয়ংক্রিয়ভাবে হবে' : 'Auto calculates total cost & net balance into database'}
                  </span>
                </div>
              </div>

              {calcSuccessMsg && (
                <div className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/30 animate-pulse">
                  {calcSuccessMsg}
                </div>
              )}
            </div>

            <form onSubmit={handleSaveQuickTransaction} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Select Supplier */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    {language === 'bn' ? 'মহাজন / সাপ্লায়ার:' : 'Supplier:'} <span className="text-amber-400">*</span>
                  </label>
                  <select
                    required
                    value={quickSupplierId}
                    onChange={(e) => setQuickSupplierId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="">{language === 'bn' ? '-- সাপ্লায়ার নির্বাচন করুন --' : '-- Select Supplier --'}</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.farmName ? `(${s.farmName})` : ''} • (বাকি: ৳{s.currentDueToSupplier || 0})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Product Type */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    {language === 'bn' ? 'মুরগির ধরন:' : 'Chicken Type:'}
                  </label>
                  <select
                    value={quickProductId}
                    onChange={(e) => setQuickProductId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {language === 'bn' ? p.nameBn : p.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pieces Count */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    {language === 'bn' ? 'মুরগির সংখ্যা (পিস):' : 'Bird Count (Pcs):'}
                  </label>
                  <input
                    type="number"
                    placeholder="যেমন: ১৫০"
                    value={quickPcs}
                    onChange={(e) => setQuickPcs(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Weight, Rate, Total Cost Calculation Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
                {/* Weight KG */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
                    <span>{language === 'bn' ? 'মোট ওজন (কেজি):' : 'Total Weight (KG):'}</span>
                    <span className="text-amber-400 font-bold">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="যেমন: ৩২০.৫০"
                    value={quickWeightKg}
                    onChange={(e) => setQuickWeightKg(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-base font-bold focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Rate per KG */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
                    <span>{language === 'bn' ? 'দর / রেট (৳/কেজি):' : 'Rate (৳/KG):'}</span>
                    <span className="text-amber-400 font-bold">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="যেমন: ১৬৫"
                    value={quickRatePerKg}
                    onChange={(e) => setQuickRatePerKg(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-base font-bold focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Auto Calculated Total Cost */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    {language === 'bn' ? 'মোট হিসাবকৃত বিল (৳):' : 'Calculated Total (৳):'}
                  </label>
                  <div className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-blue-500/40 text-blue-400 font-mono text-base font-black flex items-center justify-between">
                    <span>৳{quickTotalCost.toLocaleString()}</span>
                    {parsedPcs > 0 && parsedWeight > 0 && (
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({quickAvgWeightPerBird} kg/pc)
                      </span>
                    )}
                  </div>
                </div>

                {/* Paid Amount */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    {language === 'bn' ? 'নগদ/অনলাইন পরিশোধ (৳):' : 'Paid Amount (৳):'}
                  </label>
                  <input
                    type="number"
                    step="1"
                    placeholder="0"
                    value={quickPaidAmount}
                    onChange={(e) => setQuickPaidAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-emerald-300 font-mono text-base font-bold focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Payment Method & Remaining Due Calculation Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    {language === 'bn' ? 'পরিশোধের মাধ্যম:' : 'Payment Method:'}
                  </label>
                  <select
                    value={quickPaymentMethod}
                    onChange={(e) => setQuickPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="cash">{language === 'bn' ? 'নগদ ক্যাশ (Cash)' : 'Cash'}</option>
                    <option value="bkash">{language === 'bn' ? 'বিকাশ / নগদ (MFS)' : 'bKash / Nagad'}</option>
                    <option value="bank">{language === 'bn' ? 'ব্যাংক ট্রান্সফার (Bank)' : 'Bank Transfer'}</option>
                    <option value="advance">{language === 'bn' ? 'অগ্রিম টাকা থেকে সমন্বয়' : 'Adjust from Advance'}</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    {language === 'bn' ? 'চালান নোট / রসিদ নং:' : 'Batch Note / Memo:'}
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: মেমো #১০৪৫"
                    value={quickNotes}
                    onChange={(e) => setQuickNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Live Remaining Balance Calculation Preview */}
                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">
                      {language === 'bn' ? 'এই চালানের বাকি:' : 'Batch Remaining Due:'}
                    </span>
                    <span
                      className={`text-base font-black font-mono ${
                        quickRemainingDue > 0 ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      ৳{quickRemainingDue.toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-950/50 flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-950" />
                    <span>{language === 'bn' ? 'হিসাব সংরক্ষণ করুন' : 'Save To Database'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Daily Filtered Transactions Breakdown Table */}
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm sm:text-base font-bold text-white">
                  {language === 'bn' ? `তারিখের বিস্তারিত লেনদেন খতিয়ান (${calcDate})` : `Date Ledger Details (${calcDate})`}
                </h4>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={language === 'bn' ? 'লেনদেন খুঁজুন...' : 'Search transactions...'}
                  value={calcSearchQuery}
                  onChange={(e) => setCalcSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {dailyTransactions.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/40 rounded-2xl border border-slate-800">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                <p className="text-xs text-slate-400 font-semibold">
                  {language === 'bn'
                    ? `${calcDate} তারিখে কোনো সাপ্লায়ার লেনদেন পাওয়া যায়নি।`
                    : `No transactions found for ${calcDate}.`}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {language === 'bn'
                    ? 'উপরের দ্রুত চালান হিসাব ফর্ম ব্যবহার করে নতুন চালান যুক্ত করুন।'
                    : 'Use the quick calculation form above to record a new restock.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="p-3">{language === 'bn' ? 'সাপ্লায়ার / মহাজন' : 'Supplier'}</th>
                      <th className="p-3">{language === 'bn' ? 'লেনদেনের ধরন' : 'Type'}</th>
                      <th className="p-3">{language === 'bn' ? 'সংখ্যা ও ওজন' : 'Pcs & Weight'}</th>
                      <th className="p-3">{language === 'bn' ? 'দর / রেট' : 'Rate'}</th>
                      <th className="p-3">{language === 'bn' ? 'মোট চালান মূল্য' : 'Total Amount'}</th>
                      <th className="p-3">{language === 'bn' ? 'পরিশোধিত' : 'Paid'}</th>
                      <th className="p-3">{language === 'bn' ? 'বকেয়া বাকি' : 'Due'}</th>
                      <th className="p-3 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {dailyTransactions.map((tx) => {
                      const sup = suppliers.find((s) => s.id === tx.supplierId);
                      const isPurchase = tx.type === 'purchase' || (tx.type as string) === 'restock_purchase';
                      const isPayment = tx.type === 'payment' || (tx.type as string) === 'payment_made';
                      const isAdvance = tx.type === 'advance_payment';
                      const isAdvanceAdj = tx.type === 'advance_adjustment';
                      const isReturn = tx.type === 'return_credit';

                      const totalAmt = tx.totalAmount || (tx as any).amount || 0;

                      return (
                        <tr key={tx.id} className="hover:bg-slate-950/50 transition-colors">
                          <td className="p-3">
                            <div className="font-bold text-white">{tx.supplierName || sup?.name || 'Supplier'}</div>
                            {sup?.farmName && <div className="text-[10px] text-amber-400">{sup.farmName}</div>}
                          </td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                isPurchase
                                  ? 'bg-blue-500/20 text-blue-300'
                                  : isPayment
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : isAdvance
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : isAdvanceAdj
                                  ? 'bg-purple-500/20 text-purple-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {isPurchase
                                ? language === 'bn'
                                  ? 'চালান ক্রয়'
                                  : 'Purchase'
                                : isPayment
                                ? language === 'bn'
                                  ? 'টাকা পরিশোধ'
                                  : 'Payment'
                                : isAdvance
                                ? language === 'bn'
                                  ? 'অগ্রিম প্রদান'
                                  : 'Advance'
                                : isAdvanceAdj
                                ? language === 'bn'
                                  ? 'অগ্রিম সমন্বয়'
                                  : 'Adv. Adjust'
                                : language === 'bn'
                                ? 'রিটার্ন'
                                : 'Return'}
                            </span>
                          </td>
                          <td className="p-3 font-mono">
                            {isPurchase ? (
                              <div>
                                <span className="font-bold text-white">{tx.weightKg || 0} KG</span>
                                {tx.quantityPcs && (
                                  <span className="text-slate-400 text-[10px] ml-1">({tx.quantityPcs} পিস)</span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-500">-</span>
                            )}
                          </td>
                          <td className="p-3 font-mono">
                            {isPurchase && tx.rate ? `৳${tx.rate}` : '-'}
                          </td>
                          <td className="p-3 font-mono font-bold text-white">
                            ৳{totalAmt.toLocaleString()}
                          </td>
                          <td className="p-3 font-mono text-emerald-400">
                            {isPurchase ? `৳${(tx.paidAmount || 0).toLocaleString()}` : isPayment ? `৳${totalAmt.toLocaleString()}` : '-'}
                          </td>
                          <td className="p-3 font-mono text-rose-400 font-bold">
                            {isPurchase ? `৳${((tx.dueAmount !== undefined ? tx.dueAmount : totalAmt - (tx.paidAmount || 0))).toLocaleString()}` : '-'}
                          </td>
                          <td className="p-3 text-right">
                            {sup && (
                              <button
                                onClick={() => openSupplierLedger(sup)}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-[11px] font-semibold cursor-pointer"
                              >
                                {language === 'bn' ? 'খতিয়ান' : 'Ledger'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: VENDOR COMPARISON & LEDGER MATRIX */}
      {sectionView === 'matrix' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
            <h3 className="text-base sm:text-lg font-bold text-white mb-1 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span>{language === 'bn' ? 'সকল মহাজন ও সাপ্লায়ার তুলনামূলক হিসাব খতিয়ান' : 'Supplier Ledger & Balance Matrix'}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {language === 'bn'
                ? 'একনজরে প্রত্যেক সাপ্লায়ারের মোট সরবরাহকৃত মুরগি, ক্রয়মূল্য, পরিশোধ, বকেয়া এবং অগ্রিম ব্যালেন্স'
                : 'Comprehensive side-by-side ledger summary of total volumes, payments, outstanding dues & advance'}
            </p>
          </div>

          <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-4">{language === 'bn' ? 'সাপ্লায়ার / ফার্ম' : 'Supplier & Farm'}</th>
                    <th className="p-4">{language === 'bn' ? 'মোট পিস' : 'Total Birds'}</th>
                    <th className="p-4">{language === 'bn' ? 'মোট ওজন (KG)' : 'Total Weight (KG)'}</th>
                    <th className="p-4">{language === 'bn' ? 'মোট ক্রয়মূল্য (৳)' : 'Total Purchases (৳)'}</th>
                    <th className="p-4">{language === 'bn' ? 'পরিশোধিত (৳)' : 'Total Paid (৳)'}</th>
                    <th className="p-4">{language === 'bn' ? 'অগ্রিম জমা (৳)' : 'Advance (৳)'}</th>
                    <th className="p-4">{language === 'bn' ? 'বর্তমান বকেয়া (৳)' : 'Current Due (৳)'}</th>
                    <th className="p-4 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {suppliers.map((s) => {
                    const sTx = supplierTransactions.filter(
                      (t) => t.supplierId === s.id || (t.supplierName && t.supplierName.toLowerCase() === s.name.toLowerCase())
                    );
                    const sWeight = sTx
                      .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
                      .reduce((sum, t) => sum + (t.weightKg || 0), 0);
                    const sPcs = sTx
                      .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
                      .reduce((sum, t) => sum + (t.quantityPcs || 0), 0);
                    const sPurchases = sTx
                      .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
                      .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);
                    const sPaid = sTx
                      .filter((t) => t.type === 'payment' || (t.type as string) === 'payment_made' || ((t.type === 'purchase' || (t.type as string) === 'restock_purchase') && (t.paidAmount || 0) > 0))
                      .reduce((sum, t) => sum + (t.type === 'payment' || (t.type as string) === 'payment_made' ? (t.totalAmount || (t as any).amount || 0) : (t.paidAmount || 0)), 0);

                    const due = s.currentDueToSupplier || 0;
                    const adv = s.currentAdvanceBalance || 0;

                    return (
                      <tr key={s.id} className="hover:bg-slate-950/60 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-white text-sm">{s.name}</div>
                          {s.farmName && <div className="text-xs text-amber-400 font-medium">{s.farmName}</div>}
                          {s.phone && <div className="text-[11px] text-slate-500 font-mono">{s.phone}</div>}
                        </td>
                        <td className="p-4 font-mono font-semibold text-slate-300">
                          {sPcs} {language === 'bn' ? 'পিস' : 'pcs'}
                        </td>
                        <td className="p-4 font-mono font-bold text-white">
                          {sWeight.toFixed(1)} KG
                        </td>
                        <td className="p-4 font-mono font-bold text-blue-400">
                          ৳{sPurchases.toLocaleString()}
                        </td>
                        <td className="p-4 font-mono font-bold text-emerald-400">
                          ৳{sPaid.toLocaleString()}
                        </td>
                        <td className="p-4 font-mono font-bold text-amber-400">
                          ৳{adv.toLocaleString()}
                        </td>
                        <td className="p-4 font-mono font-black text-sm">
                          <span className={due > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                            ৳{due.toLocaleString()}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openSupplierLedger(s)}
                              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs cursor-pointer"
                            >
                              {language === 'bn' ? 'খতিয়ান' : 'Ledger'}
                            </button>
                            <button
                              onClick={() => openSupplierPayment(s)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-md shadow-emerald-950/40"
                            >
                              {language === 'bn' ? 'পেমেন্ট' : 'Pay'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
