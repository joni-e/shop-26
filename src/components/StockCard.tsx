import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductId, StockSummary } from '../types';
import {
  Package,
  TrendingUp,
  RotateCcw,
  Smartphone,
  Banknote,
  Edit3,
  Plus,
  Scale,
  Check,
  Percent,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatWeight } from '../utils/storage';

interface StockCardProps {
  summary: StockSummary;
}

export const StockCard: React.FC<StockCardProps> = ({ summary }) => {
  const {
    openQuickSale,
    openRestock,
    openReturn,
    updateDayStockConfig,
    language,
    safetyThresholds,
    openSafetyThresholdModal,
  } = useShop();

  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [sellingPriceInput, setSellingPriceInput] = useState(summary.sellingPricePerKg.toString());
  const [costPriceInput, setCostPriceInput] = useState(summary.costPricePerKg.toString());
  const [openingStockInput, setOpeningStockInput] = useState(summary.openingKg.toString());

  const isWhiteChicken = summary.productId === 'white_chicken';
  const isLocalChicken = summary.productId === 'local_chicken';

  const currentSafetyThreshold = safetyThresholds[summary.productId] ?? (isLocalChicken ? 10 : 25);

  const stockPercentage = summary.totalInKg > 0 
    ? Math.max(0, Math.min(100, Math.round((summary.currentStockKg / summary.totalInKg) * 100))) 
    : 0;

  const isLowStock = summary.currentStockKg <= currentSafetyThreshold;

  const handleSavePriceUpdates = (e: React.FormEvent) => {
    e.preventDefault();
    const sell = parseFloat(sellingPriceInput) || summary.sellingPricePerKg;
    const cost = parseFloat(costPriceInput) || summary.costPricePerKg;
    const opening = parseFloat(openingStockInput) || summary.openingKg;

    updateDayStockConfig(summary.productId, {
      sellingPricePerKg: sell,
      costPricePerKg: cost,
      openingStockKg: opening,
    });

    setIsEditingPrice(false);
  };

  return (
    <div
      id={`stock-card-${summary.productId}`}
      className={`relative overflow-hidden rounded-2xl border transition-all duration-200 shadow-xl ${
        isLocalChicken
          ? 'bg-gradient-to-b from-slate-900/90 via-slate-900/90 to-emerald-950/30 border-emerald-500/30 hover:border-emerald-500/50 shadow-emerald-950/20'
          : 'bg-gradient-to-b from-slate-900/90 via-slate-900/90 to-blue-950/30 border-blue-500/30 hover:border-blue-500/50 shadow-blue-950/20'
      }`}
    >
      {/* Decorative Glow Header Pill */}
      <div className="p-4 sm:p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${
                isLocalChicken
                  ? 'bg-gradient-to-tr from-emerald-500 to-teal-600 shadow-emerald-500/20 ring-2 ring-emerald-400/20'
                  : 'bg-gradient-to-tr from-blue-500 to-indigo-600 shadow-blue-500/20 ring-2 ring-blue-400/20'
              }`}
            >
              {isLocalChicken ? <Sparkles className="w-6 h-6" /> : <Package className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {language === 'bn' ? summary.nameBn : summary.nameEn}
                </h3>
                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                    isLocalChicken
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                      : 'bg-blue-500/10 text-blue-300 border border-blue-500/20'
                  }`}
                >
                  {isLocalChicken ? 'Desi' : 'Broiler'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'bn' ? (isLocalChicken ? 'দেশি জাতের জীবন্ত মুরগি' : 'সাদা ফার্মের ব্রয়লার মুরগি') : summary.nameEn}
              </p>
            </div>
          </div>

          {/* Quick Rate & Price Edit Trigger */}
          <button
            id={`edit-price-btn-${summary.productId}`}
            onClick={() => {
              setSellingPriceInput(summary.sellingPricePerKg.toString());
              setCostPriceInput(summary.costPricePerKg.toString());
              setOpeningStockInput(summary.openingKg.toString());
              setIsEditingPrice(!isEditingPrice);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-all cursor-pointer"
            title="Update Daily Price & Opening Stock"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{language === 'bn' ? 'দর পরিবর্তন' : 'Edit Rate'}</span>
          </button>
        </div>

        {/* Live Rates Display */}
        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block">
              {language === 'bn' ? 'বিক্রয় দর (প্রতি কেজি)' : 'Selling Rate / KG'}
            </span>
            <span className="text-sm sm:text-base font-bold text-amber-400">
              {formatCurrency(summary.sellingPricePerKg, language)}
              <span className="text-xs font-normal text-slate-400">/kg</span>
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block">
              {language === 'bn' ? 'কেনা দর (প্রতি কেজি)' : 'Cost Rate / KG'}
            </span>
            <span className="text-sm sm:text-base font-semibold text-slate-300">
              {formatCurrency(summary.costPricePerKg, language)}
              <span className="text-xs font-normal text-slate-500">/kg</span>
            </span>
          </div>
        </div>
      </div>

      {/* Edit Rate Inline Form Dropdown */}
      {isEditingPrice && (
        <form
          onSubmit={handleSavePriceUpdates}
          className="mx-4 mb-3 p-3 rounded-xl bg-slate-950 border border-amber-500/40 space-y-2.5 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 pb-1 border-b border-slate-800">
            <span>{language === 'bn' ? 'দৈনিক দর ও প্রারম্ভিক স্টক আপডেট' : 'Update Today Price & Stock'}</span>
            <button
              type="button"
              onClick={() => setIsEditingPrice(false)}
              className="text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'বিক্রয় দর (৳)' : 'Sell Rate (৳)'}
              </label>
              <input
                type="number"
                step="any"
                value={sellingPriceInput}
                onChange={(e) => setSellingPriceInput(e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'কেনা দর (৳)' : 'Cost Rate (৳)'}
              </label>
              <input
                type="number"
                step="any"
                value={costPriceInput}
                onChange={(e) => setCostPriceInput(e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'শুরুর স্টক (KG)' : 'Opening (KG)'}
              </label>
              <input
                type="number"
                step="any"
                value={openingStockInput}
                onChange={(e) => setOpeningStockInput(e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'সংরক্ষণ করুন' : 'Save Changes'}</span>
          </button>
        </form>
      )}

      {/* Stock Weight Status Highlight */}
      <div className="px-4 sm:px-5 py-3 bg-slate-950/40 border-y border-slate-800/80">
        <div className="flex items-end justify-between mb-2">
          <div>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              {language === 'bn' ? 'দোকানে বর্তমান অবশিষ্ট স্টক' : 'Current Remaining Stock'}
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                  isLowStock ? 'text-rose-400' : 'text-white'
                }`}
              >
                {formatWeight(summary.currentStockKg)}
              </span>
              {isLowStock && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse">
                  {language === 'bn' ? 'স্টক কম' : 'Low Stock'}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">{language === 'bn' ? 'মোট বিক্রি' : 'Sold'}</span>
            <span className="text-sm sm:text-base font-bold text-emerald-400">
              {formatWeight(summary.soldKg)}
            </span>
          </div>
        </div>

        {/* Visual Stock Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              isLowStock
                ? 'bg-rose-500'
                : isLocalChicken
                ? 'bg-emerald-500'
                : 'bg-blue-500'
            }`}
            style={{ width: `${stockPercentage}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>
            {language === 'bn' ? 'শুরুর স্টক:' : 'Opening:'} {formatWeight(summary.openingKg)}
          </span>
          <span>
            + {language === 'bn' ? 'নতুন স্টক:' : 'Restocked:'} {formatWeight(summary.restockedKg)}
          </span>
          {summary.returnedKg > 0 && (
            <span className="text-rose-400 font-medium">
              - {language === 'bn' ? 'ফেরত:' : 'Returned:'} {formatWeight(summary.returnedKg)}
            </span>
          )}
        </div>
      </div>

      {/* Financial Breakdown & PhonePe Return Deduction Tracker */}
      <div className="p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {/* PhonePe Card */}
          <div
            className={`p-2.5 rounded-xl border transition-all ${
              isWhiteChicken
                ? 'bg-sky-950/30 border-sky-500/30 ring-1 ring-sky-500/10'
                : 'bg-slate-950/60 border-slate-800/80'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-sky-400 font-medium">
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5" />
                PhonePe (ফোন পে)
              </span>
              {isWhiteChicken && summary.phonepeDeductedReturns > 0 && (
                <span className="text-[10px] text-rose-400 font-bold">
                  -{formatCurrency(summary.phonepeDeductedReturns, language)} ফেরত
                </span>
              )}
            </div>

            <div className="mt-1">
              <div className="text-sm sm:text-base font-bold text-white">
                {formatCurrency(summary.netPhonepeAmount, language)}
              </div>
              {summary.phonepeDeductedReturns > 0 ? (
                <span className="text-[10px] text-slate-400 block">
                  (মোট প্রাপ্ত: {formatCurrency(summary.phonepeReceived, language)} - ফেরত কাটা)
                </span>
              ) : (
                <span className="text-[10px] text-slate-400 block">
                  {language === 'bn' ? 'নেট ফোন পে ব্যালেন্স' : 'Net PhonePe Received'}
                </span>
              )}
            </div>
          </div>

          {/* Cash Card */}
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center justify-between text-[11px] text-emerald-400 font-medium">
              <span className="flex items-center gap-1">
                <Banknote className="w-3.5 h-3.5" />
                {language === 'bn' ? 'নগদ ক্যাশ (Cash)' : 'Cash In Hand'}
              </span>
            </div>
            <div className="mt-1">
              <div className="text-sm sm:text-base font-bold text-white">
                {formatCurrency(summary.netCashAmount, language)}
              </div>
              <span className="text-[10px] text-slate-400 block">
                {language === 'bn' ? 'নগদ আদায়' : 'Total Cash Received'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons Row: Quick Sale, Restock, Return */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {/* Sell Button */}
          <button
            id={`quick-sell-btn-${summary.productId}`}
            onClick={() => openQuickSale(summary.productId)}
            className={`py-2 px-2 rounded-xl text-xs font-bold text-slate-950 shadow-md transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer ${
              isLocalChicken
                ? 'bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500'
                : 'bg-gradient-to-r from-blue-400 to-indigo-400 hover:from-blue-500 hover:to-indigo-500'
            }`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>{language === 'bn' ? 'বিক্রয় করুন' : 'Sell'}</span>
          </button>

          {/* Restock Button */}
          <button
            id={`restock-btn-${summary.productId}`}
            onClick={() => openRestock(summary.productId)}
            className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>{language === 'bn' ? 'নতুন স্টক' : 'Restock'}</span>
          </button>

          {/* Return Button */}
          <button
            id={`return-btn-${summary.productId}`}
            onClick={() => openReturn(summary.productId)}
            className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>{language === 'bn' ? 'ফেরত নিন' : 'Return'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
