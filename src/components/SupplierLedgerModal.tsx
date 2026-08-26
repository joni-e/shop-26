import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Building2,
  X,
  TrendingUp,
  RotateCcw,
  Banknote,
  Calendar,
  ArrowUpRight,
  Printer,
  Trash2,
  Phone,
  MapPin,
  FileText,
  Search,
  Wallet,
  Sparkles,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { formatCurrency, formatDateBangla } from '../utils/storage';

export const SupplierLedgerModal: React.FC = () => {
  const {
    isSupplierLedgerOpen,
    selectedSupplierForLedger,
    closeSupplierLedger,
    supplierTransactions,
    openSupplierPayment,
    openEditSupplier,
    openRestock,
    openReturn,
    deleteSupplierTransaction,
    products,
    language,
  } = useShop();

  const [filterType, setFilterType] = useState<'all' | 'purchase' | 'payment' | 'advance' | 'return_credit'>('all');
  const [searchTx, setSearchTx] = useState('');

  if (!isSupplierLedgerOpen || !selectedSupplierForLedger) return null;

  const supplier = selectedSupplierForLedger;

  // Filter transactions for this supplier
  const allSupplierTx = supplierTransactions.filter(
    (t) => t.supplierId === supplier.id || (t.supplierName && t.supplierName.toLowerCase() === supplier.name.toLowerCase())
  );

  const transactions = allSupplierTx
    .filter((t) => {
      const isPurchase = t.type === 'purchase' || (t.type as string) === 'restock_purchase';
      const isPayment = t.type === 'payment' || (t.type as string) === 'payment_made';
      const isAdvance = t.type === 'advance_payment' || t.type === 'advance_adjustment';
      const isReturn = t.type === 'return_credit';

      if (filterType === 'purchase' && !isPurchase) return false;
      if (filterType === 'payment' && !isPayment) return false;
      if (filterType === 'advance' && !isAdvance) return false;
      if (filterType === 'return_credit' && !isReturn) return false;

      if (searchTx) {
        const q = searchTx.toLowerCase();
        const prod = (t.productName || '').toLowerCase();
        const notes = (t.notes || '').toLowerCase();
        const rcpt = (t.receiptNo || '').toLowerCase();
        return prod.includes(q) || notes.includes(q) || rcpt.includes(q) || t.date.includes(q);
      }

      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Metrics
  const totalPurchases = allSupplierTx
    .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
    .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

  const totalPaid = allSupplierTx
    .filter((t) => t.type === 'payment' || (t.type as string) === 'payment_made' || ((t.type === 'purchase' || (t.type as string) === 'restock_purchase') && (t.paidAmount || 0) > 0))
    .reduce((sum, t) => sum + (t.type === 'payment' || (t.type as string) === 'payment_made' ? (t.totalAmount || (t as any).amount || 0) : (t.paidAmount || 0)), 0);

  const totalAdvanceGiven = allSupplierTx
    .filter((t) => t.type === 'advance_payment')
    .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

  const totalReturnCredits = allSupplierTx
    .filter((t) => t.type === 'return_credit')
    .reduce((sum, t) => sum + (t.totalAmount || (t as any).amount || 0), 0);

  const totalWeightSuppliedKg = allSupplierTx
    .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
    .reduce((sum, t) => sum + (t.weightKg || 0), 0);

  const totalPiecesSupplied = allSupplierTx
    .filter((t) => t.type === 'purchase' || (t.type as string) === 'restock_purchase')
    .reduce((sum, t) => sum + (t.quantityPcs || 0), 0);

  const currentDue = supplier.currentDueToSupplier !== undefined ? supplier.currentDueToSupplier : 0;
  const currentAdvance = supplier.currentAdvanceBalance !== undefined ? supplier.currentAdvanceBalance : 0;
  const hasDue = currentDue > 0;
  const hasAdvance = currentAdvance > 0;

  const handlePrint = () => {
    window.print();
  };

  const getProductName = (prodId?: string, fallbackName?: string) => {
    if (fallbackName) return fallbackName;
    if (!prodId) return '';
    const p = products.find((x) => x.id === prodId);
    return p ? (language === 'bn' ? p.nameBn : p.nameEn) : prodId;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Profile Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/90">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 shadow-inner shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-extrabold text-white tracking-tight">{supplier.name}</h3>
                {supplier.farmName && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {supplier.farmName}
                  </span>
                )}
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    hasDue
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {hasDue
                    ? (language === 'bn' ? `বকেয়া: ৳${currentDue}` : `Due: ৳${currentDue}`)
                    : (language === 'bn' ? 'বকেয়ামুক্ত ✓' : 'Settled ✓')}
                </span>

                {hasAdvance && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {language === 'bn' ? `অগ্রিম জমা: ৳${currentAdvance}` : `Advance: ৳${currentAdvance}`}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
                {supplier.phone && (
                  <span className="flex items-center gap-1 text-slate-300">
                    <Phone className="w-3 h-3 text-amber-400" />
                    {supplier.phone}
                  </span>
                )}
                {supplier.address && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    {supplier.address}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              title="Print Supplier Statement"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={closeSupplierLedger}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Aggregate KPI Summary Bar */}
        <div className="p-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5 bg-slate-950/60 border-b border-slate-800">
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'মোট সরবরাহকৃত মুরগি:' : 'Total Chickens:'}</span>
            <div className="text-sm font-bold text-white font-mono">{totalWeightSuppliedKg.toFixed(1)} KG</div>
            <span className="text-[10px] text-amber-300 font-mono font-semibold">({totalPiecesSupplied} {language === 'bn' ? 'পিস মুরগি' : 'pcs'})</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'মোট ক্রয় লেনদেন:' : 'Total Purchases:'}</span>
            <div className="text-sm font-bold text-blue-400 font-mono">{formatCurrency(totalPurchases, language)}</div>
            <span className="text-[10px] text-slate-500">{allSupplierTx.filter(t => t.type === 'purchase' || (t.type as string) === 'restock_purchase').length} {language === 'bn' ? 'টি চালান' : 'batches'}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'পরিশোধিত অর্থ:' : 'Total Paid Out:'}</span>
            <div className="text-sm font-bold text-emerald-400 font-mono">{formatCurrency(totalPaid, language)}</div>
            <span className="text-[10px] text-slate-500">{language === 'bn' ? 'নগদ ও ব্যাংক' : 'Settled'}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] text-amber-300/80 font-semibold block">{language === 'bn' ? 'বর্তমান অগ্রিম জমা:' : 'Advance Balance:'}</span>
            <div className="text-sm font-bold text-amber-400 font-mono">{formatCurrency(currentAdvance, language)}</div>
            <span className="text-[10px] text-slate-500">{language === 'bn' ? 'মোট অগ্রিম: ৳' + totalAdvanceGiven : 'Given: ৳' + totalAdvanceGiven}</span>
          </div>

          <div className="p-3 rounded-2xl bg-gradient-to-br from-rose-950/40 to-slate-900 border border-rose-500/30 col-span-2 sm:col-span-1">
            <span className="text-[10px] text-rose-300 font-semibold block">{language === 'bn' ? 'বর্তমান মোট বকেয়া:' : 'Current Net Due:'}</span>
            <div className="text-base font-extrabold text-rose-400 font-mono">{formatCurrency(currentDue, language)}</div>
            <span className="text-[10px] text-rose-300/70">{hasDue ? (language === 'bn' ? 'মহাজন পাবে' : 'Payable') : (language === 'bn' ? 'পরিশোধিত' : 'Zero Due')}</span>
          </div>
        </div>

        {/* Quick Profile Actions & Filter Bar */}
        <div className="px-5 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/70">
          {/* Quick Action Triggers */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => openRestock()}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-950/40 cursor-pointer active:scale-95 transition-all"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? '+ নতুন চালান এন্ট্রি' : '+ Restock Batch'}</span>
            </button>

            <button
              onClick={() => openSupplierPayment(supplier)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer active:scale-95 transition-all"
            >
              <Banknote className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? '💵 টাকা পরিশোধ / অগ্রিম' : '💵 Pay Due / Advance'}</span>
            </button>

            <button
              onClick={() => openReturn()}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-950/40 cursor-pointer active:scale-95 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? '↩️ মাল ফেরত' : '↩️ Return Stock'}</span>
            </button>

            <button
              onClick={() => openEditSupplier(supplier)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
            >
              {language === 'bn' ? '✏️ প্রোফাইল এডিট' : '✏️ Edit Profile'}
            </button>
          </div>

          {/* Type Filter Buttons */}
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'সকল' : 'All'} ({allSupplierTx.length})
            </button>
            <button
              onClick={() => setFilterType('purchase')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterType === 'purchase'
                  ? 'bg-blue-500 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'চালান' : 'Batches'}
            </button>
            <button
              onClick={() => setFilterType('payment')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterType === 'payment'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'পেমেন্ট' : 'Payments'}
            </button>
            <button
              onClick={() => setFilterType('advance')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterType === 'advance'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'অগ্রিম' : 'Advance'}
            </button>
            <button
              onClick={() => setFilterType('return_credit')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterType === 'return_credit'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'ফেরত' : 'Returns'}
            </button>
          </div>
        </div>

        {/* Search Bar for transactions */}
        <div className="px-5 py-2.5 bg-slate-950/40 border-b border-slate-800">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={language === 'bn' ? 'রসিদ নং, মুরগির ধরন, নোট বা তারিখ দিয়ে খুঁজুন...' : 'Search receipt #, chicken type, notes or date...'}
              value={searchTx}
              onChange={(e) => setSearchTx(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Daily Transactions Ledger Feed */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-slate-600 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-semibold text-slate-400">
                {language === 'bn' ? 'এই সাপ্লায়ারের কোনো লেনদেনের রেকর্ড মেলেনি।' : 'No transaction records found.'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'bn' ? 'উপরে "+ নতুন চালান" বা "টাকা পরিশোধ" দিয়ে সরাসরি লেনদেন এন্ট্রি করুন।' : 'Use top action buttons to record transactions.'}
              </p>
            </div>
          ) : (
            transactions.map((tx) => {
              const isPurchase = tx.type === 'purchase' || (tx.type as string) === 'restock_purchase';
              const isPayment = tx.type === 'payment' || (tx.type as string) === 'payment_made';
              const isAdvance = tx.type === 'advance_payment';
              const isAdvanceAdj = tx.type === 'advance_adjustment';
              const isReturn = tx.type === 'return_credit';
              const amountVal = tx.totalAmount || (tx as any).amount || 0;

              return (
                <div
                  key={tx.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                    isPurchase
                      ? 'bg-slate-950/80 border-slate-800 hover:border-blue-500/40'
                      : isAdvance
                      ? 'bg-slate-950/80 border-slate-800 hover:border-amber-500/40'
                      : isAdvanceAdj
                      ? 'bg-slate-950/80 border-slate-800 hover:border-purple-500/40'
                      : isPayment
                      ? 'bg-slate-950/80 border-slate-800 hover:border-emerald-500/40'
                      : 'bg-slate-950/80 border-slate-800 hover:border-sky-500/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isPurchase
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : isAdvance
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : isAdvanceAdj
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          : isPayment
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                      }`}
                    >
                      {isPurchase && <TrendingUp className="w-4 h-4" />}
                      {isAdvance && <Sparkles className="w-4 h-4" />}
                      {isAdvanceAdj && <Wallet className="w-4 h-4" />}
                      {isPayment && <ArrowUpRight className="w-4 h-4" />}
                      {isReturn && <RotateCcw className="w-4 h-4" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white">
                          {isPurchase
                            ? (language === 'bn' ? `চালান ক্রয়: ${getProductName(tx.productId, tx.productName)}` : `Restock: ${getProductName(tx.productId, tx.productName)}`)
                            : isAdvance
                            ? (language === 'bn' ? `অগ্রিম টাকা প্রদান (${tx.paymentMethod === 'phonepe' ? 'PhonePe' : tx.paymentMethod === 'bank' ? 'Bank' : 'ক্যাশ'})` : `Advance Given (${tx.paymentMethod})`)
                            : isAdvanceAdj
                            ? (language === 'bn' ? 'অগ্রিম ব্যালেন্স থেকে বকেয়া সমন্বয়' : 'Advance Adjustment')
                            : isPayment
                            ? (language === 'bn' ? `বকেয়া পরিশোধ (${tx.paymentMethod === 'phonepe' ? 'PhonePe' : tx.paymentMethod === 'bank' ? 'Bank' : tx.paymentMethod === 'advance' ? 'অগ্রিম সমন্বয়' : 'নগদ ক্যাশ'})` : `Payment Made (${tx.paymentMethod})`)
                            : (language === 'bn' ? `মাল ফেরত সমন্বয় (${getProductName(tx.productId, tx.productName)})` : `Return Credit (${getProductName(tx.productId, tx.productName)})`)}
                        </span>
                        <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3" />
                          {formatDateBangla(tx.date, language)}
                        </span>
                        {tx.receiptNo && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                            {tx.receiptNo}
                          </span>
                        )}
                      </div>

                      {/* Sub-details (Weight, Quantity Pcs, Rate, etc.) */}
                      <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        {tx.weightKg ? (
                          <span>
                            {language === 'bn' ? 'ওজন:' : 'Weight:'}{' '}
                            <strong className="text-slate-200">{tx.weightKg.toFixed(2)} KG</strong>
                          </span>
                        ) : null}
                        {tx.quantityPcs ? (
                          <span className="text-amber-300 font-semibold">
                            {language === 'bn' ? 'মুরগির সংখ্যা:' : 'Qty:'}{' '}
                            <strong className="text-amber-300">{tx.quantityPcs} {language === 'bn' ? 'পিস' : 'pcs'}</strong>
                          </span>
                        ) : null}
                        {tx.rate ? (
                          <span>
                            {language === 'bn' ? 'দর:' : 'Rate:'}{' '}
                            <strong className="text-slate-200">৳{tx.rate}/KG</strong>
                          </span>
                        ) : null}
                        {tx.notes && <span className="italic text-slate-500">"{tx.notes}"</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto border-t sm:border-t-0 border-slate-900 pt-2 sm:pt-0">
                    <div className="text-right">
                      <div className={`text-sm font-bold font-mono ${isAdvance ? 'text-amber-400' : 'text-white'}`}>
                        {formatCurrency(amountVal, language)}
                      </div>
                      {isPurchase && (
                        <div className="text-[10px] text-slate-400">
                          {language === 'bn' ? 'পরিশোধ:' : 'Paid:'} <span className="text-emerald-400">৳{tx.paidAmount || 0}</span> •{' '}
                          {language === 'bn' ? 'বকেয়া:' : 'Due:'} <span className="text-rose-400">৳{tx.dueAmount || 0}</span>
                        </div>
                      )}
                      {tx.balanceAfter !== undefined && (
                        <div className="text-[10px] text-slate-500">
                          {language === 'bn' ? 'বকেয়া জের:' : 'Due Balance:'} ৳{tx.balanceAfter}
                        </div>
                      )}
                      {tx.advanceBalanceAfter !== undefined && (
                        <div className="text-[10px] text-amber-300/80">
                          {language === 'bn' ? 'অগ্রিম জের:' : 'Advance Bal:'} ৳{tx.advanceBalanceAfter}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        if (window.confirm(language === 'bn' ? 'আপনি কি এই লেনদেনের রেকর্ডটি মুছে ফেলতে চান?' : 'Delete this transaction record?')) {
                          deleteSupplierTransaction(tx.id);
                        }
                      }}
                      title="Delete record"
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
