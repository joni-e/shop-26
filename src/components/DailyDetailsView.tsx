import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { StockCard } from './StockCard';
import { SaleCard } from './SaleCard';
import {
  Search,
  Filter,
  Plus,
  TrendingUp,
  RotateCcw,
  ShoppingBag,
  Download,
  Calendar,
  Layers,
  Sparkles,
  Smartphone,
  Banknote,
  Scale,
  Trash2,
  FileText,
  Loader2,
  Printer,
  Receipt,
  DollarSign,
  ArrowDownRight,
  TrendingDown,
  Edit2,
  Truck,
  Users,
  Snowflake,
  Package,
  Zap,
  Coffee,
  Store,
  Wrench,
  Tag,
  Wallet,
} from 'lucide-react';
import { formatCurrency, formatWeight, formatDateDisplay, EXPENSE_CATEGORIES } from '../utils/storage';
import { exportSalesToCSV } from '../utils/calculations';
import { downloadDailyPOSReportPDF } from '../utils/pdfGenerator';
import { PaymentMethod, ProductId, ExpenseCategory, ExpenseItem } from '../types';

export const DailyDetailsView: React.FC = () => {
  const {
    currentDayRecord,
    currentDaySummary,
    currentDate,
    openQuickSale,
    openRestock,
    openReturn,
    openCollectDue,
    openDueReceipt,
    openPosReport,
    openAddExpense,
    openEditExpense,
    deleteRestock,
    deleteReturn,
    deleteDuePayment,
    deleteExpense,
    language,
  } = useShop();

  const [activeSubTab, setActiveSubTab] = useState<'sales' | 'dues' | 'expenses' | 'restocks' | 'returns'>('sales');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProduct, setFilterProduct] = useState<'all' | ProductId>('all');
  const [filterPayment, setFilterPayment] = useState<'all' | PaymentMethod>('all');
  const [filterExpenseCategory, setFilterExpenseCategory] = useState<'all' | ExpenseCategory>('all');
  const [filterExpensePayment, setFilterExpensePayment] = useState<'all' | 'cash' | 'phonepe'>('all');
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);

  const duePayments = currentDayRecord.duePayments || [];
  const expenses = currentDayRecord.expenses || currentDayRecord.dailyExpenses || [];

  // Listen to external triggers (like bottom right toggle)
  useEffect(() => {
    const handleSwitchSubTab = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === 'expenses') {
        setActiveSubTab('expenses');
      } else if (customEvent.detail === 'sales') {
        setActiveSubTab('sales');
      } else if (customEvent.detail === 'dues') {
        setActiveSubTab('dues');
      }
    };
    window.addEventListener('switch-daily-subtab', handleSwitchSubTab);
    return () => window.removeEventListener('switch-daily-subtab', handleSwitchSubTab);
  }, []);

  // Filter sales
  const filteredSales = currentDayRecord.sales.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      (s.customerName && s.customerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.customerPhone && s.customerPhone.includes(searchQuery)) ||
      s.productNameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.productNameBn.includes(searchQuery) ||
      (s.notes && s.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesProduct = filterProduct === 'all' || s.productId === filterProduct;
    const matchesPayment = filterPayment === 'all' || s.paymentMethod === filterPayment;

    return matchesSearch && matchesProduct && matchesPayment;
  });

  // Filter expenses
  const filteredExpenses = expenses.filter((e) => {
    const matchesSearch =
      !searchQuery ||
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.vendorName && e.vendorName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (e.receiptNo && e.receiptNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (e.notes && e.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = filterExpenseCategory === 'all' || e.category === filterExpenseCategory;
    const matchesPayment = filterExpensePayment === 'all' || e.paymentMethod === filterExpensePayment;

    return matchesSearch && matchesCategory && matchesPayment;
  });

  const getExpenseIcon = (catId: ExpenseCategory) => {
    switch (catId) {
      case 'transport':
        return <Truck className="w-4 h-4" />;
      case 'labor':
        return <Users className="w-4 h-4" />;
      case 'ice':
        return <Snowflake className="w-4 h-4" />;
      case 'packaging':
        return <Package className="w-4 h-4" />;
      case 'electricity':
        return <Zap className="w-4 h-4" />;
      case 'food':
        return <Coffee className="w-4 h-4" />;
      case 'rent':
        return <Store className="w-4 h-4" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4" />;
      default:
        return <Receipt className="w-4 h-4" />;
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setIsPdfGenerating(true);
      await downloadDailyPOSReportPDF(currentDayRecord, currentDaySummary, language);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const handleExportCSV = () => {
    const csv = exportSalesToCSV(currentDayRecord.sales, currentDate);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Chicken_Sales_${currentDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* SECTION 1: TWO CORE PRODUCT STOCK CARDS (LOCAL & WHITE CHICKEN) */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span>{language === 'bn' ? 'আজকের স্টক ও লাইভ দর' : 'Daily Stocks & Live Rates'}</span>
            </h2>
            <p className="text-xs text-slate-400">
              {formatDateDisplay(currentDate, language)}
            </p>
          </div>

          {/* Top Main PDF & Report Buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="download-daily-pos-pdf-btn"
              onClick={handleDownloadPDF}
              disabled={isPdfGenerating}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg shadow-amber-950/40 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              title="Download professional PDF statement with complete calculations"
            >
              {isPdfGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
              ) : (
                <Download className="w-4 h-4 stroke-[2.5]" />
              )}
              <span>
                {isPdfGenerating
                  ? language === 'bn'
                    ? 'PDF তৈরি হচ্ছে...'
                    : 'Generating PDF...'
                  : language === 'bn'
                  ? 'ডাউনলোড PDF রিপোর্ট'
                  : 'Download PDF Report'}
              </span>
            </button>

            <button
              id="open-pos-preview-btn"
              onClick={openPosReport}
              className="px-3 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="পূর্ণাঙ্গ হিসাব বিবরণী প্রিভিউ"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span className="hidden md:inline">{language === 'bn' ? 'বিবরণী দেখুন' : 'View Statement'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <StockCard summary={currentDaySummary.stocks.local_chicken} />
          <StockCard summary={currentDaySummary.stocks.white_chicken} />
        </div>
      </section>

      {/* SECTION 2: DAY KPI SUMMARY BAR */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {/* Total Sales Value */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">
            {language === 'bn' ? 'মোট বিক্রয়' : 'Total Revenue'}
          </span>
          <div className="text-base sm:text-lg font-extrabold text-amber-400 mt-0.5 font-mono">
            {formatCurrency(currentDaySummary.totalRevenue, language)}
          </div>
          <span className="text-[10px] text-slate-500">
            {currentDayRecord.sales.length} {language === 'bn' ? 'টি রসিদ' : 'orders'}
          </span>
        </div>

        {/* Total Sold Weight */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/80">
          <span className="text-[11px] text-slate-400 block font-medium">
            {language === 'bn' ? 'বিক্রিত ওজন' : 'Sold Weight'}
          </span>
          <div className="text-base sm:text-lg font-bold text-white mt-0.5 font-mono">
            {formatWeight(currentDaySummary.totalWeightSoldKg)}
          </div>
          <span className="text-[10px] text-slate-500">{language === 'bn' ? 'লোকাল + সাদা' : 'Local + White'}</span>
        </div>

        {/* Total Cash In Hand Net */}
        <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
            <Banknote className="w-3.5 h-3.5" />
            {language === 'bn' ? 'ক্যাশ ব্যালেন্স' : 'Net Cash Drawer'}
          </span>
          <div className="text-base sm:text-lg font-black text-emerald-300 mt-0.5 font-mono">
            {formatCurrency(currentDaySummary.netCashAfterExpenses ?? currentDaySummary.netCashBalance, language)}
          </div>
          <span className="text-[10px] text-slate-400">খরচ পরবর্তী ড্রয়ার</span>
        </div>

        {/* Net PhonePe Collected */}
        <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/30">
          <span className="text-[11px] text-sky-400 flex items-center gap-1 font-semibold">
            <Smartphone className="w-3.5 h-3.5" />
            PhonePe {language === 'bn' ? 'ব্যালেন্স' : 'Net'}
          </span>
          <div className="text-base sm:text-lg font-black text-sky-300 mt-0.5 font-mono">
            {formatCurrency(currentDaySummary.netPhonePeAfterExpenses ?? currentDaySummary.netPhonePeBalance, language)}
          </div>
          <span className="text-[10px] text-slate-400">অনলাইন আদায়</span>
        </div>

        {/* Daily Expenses Tracked */}
        <div
          onClick={() => setActiveSubTab('expenses')}
          className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 cursor-pointer hover:border-amber-500/60 transition-all"
        >
          <span className="text-[11px] text-amber-400 flex items-center gap-1 font-semibold">
            <Receipt className="w-3.5 h-3.5" />
            {language === 'bn' ? 'আজকের খরচ' : 'Daily Expenses'}
          </span>
          <div className="text-base sm:text-lg font-black text-amber-300 mt-0.5 font-mono">
            {formatCurrency(currentDaySummary.totalExpenses || 0, language)}
          </div>
          <span className="text-[10px] text-amber-400/80">
            {expenses.length} {language === 'bn' ? 'টি এন্ট্রি' : 'entries'}
          </span>
        </div>

        {/* Today Due Collected */}
        <div className="p-3.5 rounded-2xl bg-teal-950/30 border border-teal-500/30">
          <span className="text-[11px] text-teal-400 flex items-center gap-1 font-semibold">
            <ArrowDownRight className="w-3.5 h-3.5" />
            {language === 'bn' ? 'আজকের বাকি আদায়' : 'Due Collected'}
          </span>
          <div className="text-base sm:text-lg font-black text-teal-300 mt-0.5 font-mono">
            +{formatCurrency(currentDaySummary.totalDueCollected || 0, language)}
          </div>
          <span className="text-[10px] text-teal-400/80">{duePayments.length} {language === 'bn' ? 'টি এন্ট্রি' : 'payments'}</span>
        </div>
      </section>

      {/* SECTION 3: TABBED RECORDS (SALES, DUES, EXPENSES, RESTOCKS, RETURNS) */}
      <section className="space-y-4">
        {/* Navigation Sub-Tabs */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
          <div className="flex rounded-2xl p-1 bg-slate-900 border border-slate-800 flex-wrap gap-1">
            <button
              id="subtab-sales-btn"
              onClick={() => setActiveSubTab('sales')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'sales'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'বিক্রয় তালিকা' : 'Sales Records'} ({currentDayRecord.sales.length})
            </button>

            <button
              id="subtab-dues-btn"
              onClick={() => setActiveSubTab('dues')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                activeSubTab === 'dues'
                  ? 'bg-teal-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'বাকি আদায়' : 'Due Collected'}</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-slate-950 text-teal-300">
                {duePayments.length}
              </span>
            </button>

            <button
              id="subtab-expenses-btn"
              onClick={() => setActiveSubTab('expenses')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                activeSubTab === 'expenses'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-amber-400/90 hover:text-amber-300 hover:bg-amber-500/10'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'দৈনিক খরচ' : 'Daily Expenses'}</span>
              <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                activeSubTab === 'expenses' ? 'bg-slate-950 text-amber-400' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {expenses.length}
              </span>
            </button>

            <button
              id="subtab-restocks-btn"
              onClick={() => setActiveSubTab('restocks')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'restocks'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'নতুন চালান' : 'Restocks'} ({currentDayRecord.restocks.length})
            </button>

            <button
              id="subtab-returns-btn"
              onClick={() => setActiveSubTab('returns')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'returns'
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'মুরগি ফেরত' : 'Returns'} ({currentDayRecord.returns.length})
            </button>
          </div>

          {/* Action Tools: Quick Add */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            {activeSubTab === 'sales' && currentDayRecord.sales.length > 0 && (
              <button
                id="export-csv-btn"
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium transition-all cursor-pointer"
                title="Export day sales to CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">CSV</span>
              </button>
            )}

            {activeSubTab === 'sales' && (
              <button
                id="daily-add-sale-btn"
                onClick={() => openQuickSale()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{language === 'bn' ? 'নতুন বিক্রয়' : '+ New Sale'}</span>
              </button>
            )}

            {activeSubTab === 'dues' && (
              <button
                id="daily-collect-due-btn"
                onClick={() => openCollectDue()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{language === 'bn' ? 'বাকি জমা এন্ট্রি' : '+ Collect Due'}</span>
              </button>
            )}

            {activeSubTab === 'expenses' && (
              <button
                id="daily-add-expense-top-btn"
                onClick={() => openAddExpense()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-xs font-extrabold shadow-md shadow-amber-950/40 transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{language === 'bn' ? 'নতুন খরচ যোগ' : '+ Add Expense'}</span>
              </button>
            )}

            {activeSubTab === 'restocks' && (
              <button
                onClick={() => openRestock()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{language === 'bn' ? 'স্টক চালান যোগ' : '+ Add Stock'}</span>
              </button>
            )}

            {activeSubTab === 'returns' && (
              <button
                onClick={() => openReturn()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{language === 'bn' ? 'মুরগি ফেরত নিন' : '+ Record Return'}</span>
              </button>
            )}
          </div>
        </div>

        {/* SUBTAB 1: SALES LIST */}
        {activeSubTab === 'sales' && (
          <div className="space-y-4">
            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="sales-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'গ্রাহকের নাম, মোবাইল বা নোট দিয়ে খুঁজুন...'
                      : 'Search by customer, note or item...'
                  }
                  className="w-full pl-9 pr-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              {/* Product Filter */}
              <div className="flex items-center gap-2">
                <select
                  value={filterProduct}
                  onChange={(e) => setFilterProduct(e.target.value as 'all' | ProductId)}
                  className="px-3 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="all">{language === 'bn' ? 'সকল মুরগি (All)' : 'All Products'}</option>
                  <option value="local_chicken">{language === 'bn' ? 'লোকাল মুরগি' : 'Local Chicken'}</option>
                  <option value="white_chicken">{language === 'bn' ? 'সাদা মুরগি' : 'White Chicken'}</option>
                </select>

                {/* Payment Filter */}
                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value as 'all' | PaymentMethod)}
                  className="px-3 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  <option value="all">{language === 'bn' ? 'সকল পেমেন্ট' : 'All Payments'}</option>
                  <option value="cash">Cash (নগদ)</option>
                  <option value="phonepe">PhonePe (ফোন পে)</option>
                </select>
              </div>
            </div>

            {/* Sales Card Grid */}
            {filteredSales.length === 0 ? (
              <div className="p-8 rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-500 mx-auto flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-semibold text-slate-300">
                  {searchQuery || filterProduct !== 'all' || filterPayment !== 'all'
                    ? language === 'bn'
                      ? 'কোন ফলাফল পাওয়া যায়নি।'
                      : 'No sales match the filter.'
                    : language === 'bn'
                    ? 'এই দিনে এখনও কোন বিক্রয় রেকর্ড করা হয়নি।'
                    : 'No sales recorded for this date yet.'}
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {language === 'bn'
                    ? 'নতুন বিক্রয় শুরু করতে নিচের বাটনে চাপুন।'
                    : 'Click the button below to record your first sale for this day.'}
                </p>
                <button
                  onClick={() => openQuickSale()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-lg transition-transform active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{language === 'bn' ? 'প্রথম বিক্রয় যোগ করুন' : 'Record First Sale'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredSales.map((sale) => (
                  <SaleCard key={sale.id} sale={sale} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 2: DUE COLLECTIONS OF THE DAY */}
        {activeSubTab === 'dues' && (
          <div className="space-y-3">
            {duePayments.length === 0 ? (
              <div className="p-8 rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 text-center space-y-2">
                <DollarSign className="w-8 h-8 text-teal-500 mx-auto" />
                <p className="text-xs text-slate-400">
                  {language === 'bn'
                    ? 'আজকের দিনে কোনো বাকি আদায় এন্ট্রি করা হয়নি।'
                    : 'No due collections recorded today.'}
                </p>
                <button
                  onClick={() => openCollectDue()}
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-bold shadow-md cursor-pointer"
                >
                  {language === 'bn' ? '+ বাকি জমা এন্ট্রি দিন' : '+ Collect Due Payment'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {duePayments.map((dp) => (
                  <div
                    key={dp.id}
                    className="p-3.5 rounded-2xl bg-slate-900 border border-teal-500/30 flex items-center justify-between gap-3 hover:border-teal-500/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
                        <Banknote className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <span>{dp.clientName}</span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {new Date(dp.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              dp.paymentMethod === 'phonepe'
                                ? 'bg-sky-500/20 text-sky-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {dp.paymentMethod === 'phonepe' ? 'PhonePe' : 'Cash'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {dp.clientPhone ? `${dp.clientPhone} • ` : ''}
                          পূর্বের বাকি ৳{dp.previousDue} • অবশিষ্ট ৳{dp.remainingDue}
                          {dp.notes && ` (${dp.notes})`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="text-xs sm:text-sm font-extrabold text-teal-400 font-mono block">
                          +{formatCurrency(dp.amount, language)}
                        </span>
                        <span className="text-[10px] text-slate-500">জমা প্রাপ্তি</span>
                      </div>
                      <button
                        onClick={() => openDueReceipt(dp)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                        title="রসিদ দেখুন"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('আপনি কি এই বাকি জমার রেকর্ডটি মুছে ফেলতে চান?')) {
                            deleteDuePayment(dp.id, currentDate);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-500 hover:text-rose-400 hover:bg-slate-700 cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB: DAILY EXPENSES TRACKER */}
        {activeSubTab === 'expenses' && (
          <div className="space-y-4">
            {/* Expense Metric Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Total Expenses */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/40 shadow-lg">
                <div className="flex items-center justify-between text-xs text-amber-400 font-semibold mb-1">
                  <span className="flex items-center gap-1.5">
                    <Receipt className="w-4 h-4" />
                    <span>{language === 'bn' ? 'আজকের মোট খরচ' : 'Total Expenses'}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-[10px] font-mono">
                    {expenses.length} {language === 'bn' ? 'টি' : 'entries'}
                  </span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-amber-300 font-mono">
                  {formatCurrency(currentDaySummary.totalExpenses || 0, language)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {language === 'bn' ? 'দোকানের সকল পরিচালন ব্যয়' : 'All daily operational costs'}
                </div>
              </div>

              {/* Cash Drawer Expenses */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30">
                <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold mb-1">
                  <span className="flex items-center gap-1.5">
                    <Banknote className="w-4 h-4" />
                    <span>{language === 'bn' ? 'ক্যাশ থেকে খরচ' : 'Cash Drawer Paid'}</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {expenses.filter((e) => e.paymentMethod === 'cash').length} টি
                  </span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-emerald-300 font-mono">
                  {formatCurrency(currentDaySummary.cashExpenses || 0, language)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                  <span>অবশিষ্ট ড্রয়ার ক্যাশ:</span>
                  <span className="font-bold text-white font-mono">
                    {formatCurrency(currentDaySummary.netCashAfterExpenses ?? currentDaySummary.netCashBalance, language)}
                  </span>
                </div>
              </div>

              {/* PhonePe Expenses */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-sky-500/30">
                <div className="flex items-center justify-between text-xs text-sky-400 font-semibold mb-1">
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" />
                    <span>{language === 'bn' ? 'PhonePe থেকে খরচ' : 'PhonePe / Online Paid'}</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {expenses.filter((e) => e.paymentMethod === 'phonepe').length} টি
                  </span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-sky-300 font-mono">
                  {formatCurrency(currentDaySummary.phonepeExpenses || 0, language)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                  <span>অবশিষ্ট অনলাইন নেট:</span>
                  <span className="font-bold text-white font-mono">
                    {formatCurrency(currentDaySummary.netPhonePeAfterExpenses ?? currentDaySummary.netPhonePeBalance, language)}
                  </span>
                </div>
              </div>
            </div>

            {/* Category Breakdown Bar (Pills with sub-totals) */}
            {expenses.length > 0 && (
              <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
                <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'bn' ? 'ক্যাটাগরি ভিত্তিক খরচের সারসংক্ষেপ:' : 'Category Breakdown:'}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {EXPENSE_CATEGORIES.map((cat) => {
                    const catExpenses = expenses.filter((e) => e.category === cat.id);
                    if (catExpenses.length === 0) return null;
                    const catTotal = catExpenses.reduce((sum, e) => sum + e.amount, 0);
                    const isSelected = filterExpenseCategory === cat.id;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          setFilterExpenseCategory(isSelected ? 'all' : cat.id)
                        }
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-md'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className={isSelected ? 'text-slate-950' : cat.colorClass}>
                          {getExpenseIcon(cat.id)}
                        </span>
                        <span>{language === 'bn' ? cat.nameBn : cat.nameEn}</span>
                        <span
                          className={`ml-1 px-1.5 py-0.2 rounded-md font-mono text-[10px] ${
                            isSelected ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-400 font-bold'
                          }`}
                        >
                          {formatCurrency(catTotal, language)}
                        </span>
                      </button>
                    );
                  })}
                  {filterExpenseCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setFilterExpenseCategory('all')}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 cursor-pointer"
                    >
                      {language === 'bn' ? 'সব দেখুন' : 'Show All'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Search & Filter Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'খরচের বিবরণ, দোকানদার বা ভাউচার নম্বর দিয়ে খুঁজুন...'
                      : 'Search expense title, vendor, or voucher...'
                  }
                  className="w-full pl-9 pr-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Payment Filter */}
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setFilterExpensePayment('all')}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    filterExpensePayment === 'all'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {language === 'bn' ? 'সকল মাধ্যম' : 'All'}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterExpensePayment('cash')}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                    filterExpensePayment === 'cash'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>ক্যাশ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterExpensePayment('phonepe')}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                    filterExpensePayment === 'phonepe'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>PhonePe</span>
                </button>
              </div>
            </div>

            {/* Expenses List View */}
            {filteredExpenses.length === 0 ? (
              <div className="p-8 rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <Receipt className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {expenses.length === 0
                      ? language === 'bn'
                        ? 'আজকের দিনে কোনো খরচ লিপিবদ্ধ করা হয়নি'
                        : 'No expenses recorded today'
                      : language === 'bn'
                      ? 'ফিল্টারে কোনো খরচ পাওয়া যায়নি'
                      : 'No expenses matching your filter'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    {language === 'bn'
                      ? 'বরফ কেনা, পরিবহন ভ্যান ভাড়া, কর্মচারী মজুরি বা বিদ্যুৎ বিল সহজেই ট্র্যাক করুন।'
                      : 'Record and track shop daily expenses to get accurate net operating profit.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => openAddExpense()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-xs font-extrabold shadow-lg shadow-amber-950/40 cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>{language === 'bn' ? 'নতুন খরচ যোগ করুন' : 'Add New Expense'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredExpenses.map((exp) => {
                  const catMeta = EXPENSE_CATEGORIES.find((c) => c.id === exp.category) || {
                    id: 'other' as ExpenseCategory,
                    nameBn: 'অন্যান্য',
                    nameEn: 'General',
                    iconName: 'Receipt',
                    colorClass: 'text-slate-400',
                    bgClass: 'bg-slate-500/20 border-slate-500/30',
                  };

                  return (
                    <div
                      key={exp.id}
                      className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                    >
                      {/* Left: Icon & Info */}
                      <div className="flex items-start sm:items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${catMeta.bgClass} ${catMeta.colorClass}`}
                        >
                          {getExpenseIcon(exp.category)}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-bold text-white">
                              {exp.title}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                                exp.paymentMethod === 'cash'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                              }`}
                            >
                              {exp.paymentMethod === 'cash' ? (
                                <>
                                  <Banknote className="w-3 h-3" />
                                  <span>ক্যাশ ড্রয়ার</span>
                                </>
                              ) : (
                                <>
                                  <Smartphone className="w-3 h-3" />
                                  <span>PhonePe</span>
                                </>
                              )}
                            </span>

                            <span className="text-[10px] text-slate-500 font-mono">
                              {new Date(exp.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-slate-400 flex-wrap">
                            <span className="text-amber-400/90 font-medium">
                              {language === 'bn' ? catMeta.nameBn : catMeta.nameEn}
                            </span>
                            {exp.vendorName && (
                              <span>• প্রাপক: {exp.vendorName}</span>
                            )}
                            {exp.receiptNo && (
                              <span className="font-mono text-slate-500">
                                • ভাউচার #{exp.receiptNo}
                              </span>
                            )}
                            {exp.notes && (
                              <span className="text-slate-500 italic">
                                ({exp.notes})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Amount & Actions */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 pl-13 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
                        <div className="text-left sm:text-right">
                          <span className="text-sm sm:text-base font-extrabold text-amber-400 font-mono block">
                            -{formatCurrency(exp.amount, language)}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {exp.paymentMethod === 'cash' ? 'ক্যাশ ব্যয়' : 'অনলাইন ব্যয়'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditExpense(exp)}
                            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white transition-all cursor-pointer"
                            title="Edit expense"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (confirm('আপনি কি এই খরচের রেকর্ডটি মুছে ফেলতে চান?')) {
                                deleteExpense(exp.id);
                              }
                            }}
                            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
                            title="Delete expense"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 3: RESTOCKS LIST */}
        {activeSubTab === 'restocks' && (
          <div className="space-y-3">
            {currentDayRecord.restocks.length === 0 ? (
              <div className="p-8 rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 text-center space-y-2">
                <TrendingUp className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  {language === 'bn'
                    ? 'আজ কোন অতিরিক্ত স্টক চালান যোগ করা হয়নি।'
                    : 'No extra restock batches added today.'}
                </p>
                <button
                  onClick={() => openRestock()}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  {language === 'bn' ? '+ নতুন চালান যোগ করুন' : '+ Add Stock Batch'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {currentDayRecord.restocks.map((r) => (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <span>
                            {r.productId === 'local_chicken'
                              ? language === 'bn'
                                ? 'লোকাল মুরগি চালান'
                                : 'Local Chicken Batch'
                              : language === 'bn'
                              ? 'সাদা মুরগি চালান'
                              : 'White Chicken Batch'}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {new Date(r.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {r.supplierName ? `${r.supplierName} • ` : ''}
                          <span>
                            {formatWeight(r.weightKg)} @ ৳{r.costPricePerKg}/kg
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs font-bold text-emerald-400 font-mono block">
                          {formatCurrency(r.totalCost, language)}
                        </span>
                        <span className="text-[10px] text-slate-500">বিনিয়োগ</span>
                      </div>
                      <button
                        onClick={() => deleteRestock(r.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete batch"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 4: RETURNS LIST WITH PHONEPE DEDUCTIONS */}
        {activeSubTab === 'returns' && (
          <div className="space-y-3">
            {currentDayRecord.returns.length === 0 ? (
              <div className="p-8 rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 text-center space-y-2">
                <RotateCcw className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  {language === 'bn' ? 'আজ কোনো মুরগি ফেরত আসেনি।' : 'No chicken returns recorded today.'}
                </p>
                <button
                  onClick={() => openReturn()}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  {language === 'bn' ? '+ ফেরত এন্ট্রি দিন' : '+ Record Return'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {currentDayRecord.returns.map((ret) => (
                  <div
                    key={ret.id}
                    className="p-3.5 rounded-2xl bg-slate-900 border border-rose-500/30 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                        <RotateCcw className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <span>
                            {ret.productId === 'local_chicken'
                              ? language === 'bn'
                                ? 'লোকাল মুরগি ফেরত'
                                : 'Local Chicken Return'
                              : language === 'bn'
                              ? 'সাদা মুরগি ফেরত'
                              : 'White Chicken Return'}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-500/30 font-semibold">
                            {ret.deductFrom === 'phonepe' ? 'PhonePe কর্তন' : 'Cash কর্তন'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {ret.customerName ? `${ret.customerName} • ` : ''}
                          <span>
                            {formatWeight(ret.weightKg)} @ ৳{ret.refundRatePerKg}/kg
                          </span>
                          {ret.reason && ` (${ret.reason})`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs font-bold text-rose-400 font-mono block">
                          -{formatCurrency(ret.totalRefundAmount, language)}
                        </span>
                        <span className="text-[10px] text-slate-500">ফেরত পরিশোধ</span>
                      </div>
                      <button
                        onClick={() => deleteReturn(ret.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete return record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
