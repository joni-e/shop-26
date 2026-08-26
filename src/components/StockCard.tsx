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
  Building2,
  Layers,
  Calculator,
  Hash,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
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
    suppliers,
    openAddSupplier,
    openSupplierLedger,
    language,
    safetyThresholds,
  } = useShop();

  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [sellingPriceInput, setSellingPriceInput] = useState(summary.sellingPricePerKg.toString());
  const [costPriceInput, setCostPriceInput] = useState(summary.costPricePerKg.toString());
  const [openingStockInput, setOpeningStockInput] = useState(summary.openingKg.toString());
  const [openingQuantityPcsInput, setOpeningQuantityPcsInput] = useState((summary.openingPcs || 0).toString());
  const [supplierIdInput, setSupplierIdInput] = useState(summary.supplierId || '');
  const [customSupplierNameInput, setCustomSupplierNameInput] = useState(summary.supplierName || '');

  const isWhiteChicken = summary.productId === 'white_chicken';
  const isLocalChicken = summary.productId === 'local_chicken';

  const currentSafetyThreshold = safetyThresholds[summary.productId] ?? (isLocalChicken ? 10 : 25);

  const stockPercentage = summary.totalInKg > 0 
    ? Math.max(0, Math.min(100, Math.round((summary.currentStockKg / summary.totalInKg) * 100))) 
    : 0;

  const isLowStock = summary.currentStockKg <= currentSafetyThreshold;

  // Selected supplier details
  const selectedSupplierObj = suppliers.find((s) => s.id === (summary.supplierId || supplierIdInput));
  const activeSupplierDisplay = summary.supplierName || selectedSupplierObj?.name || (isLocalChicken ? 'লোকাল দেশি খামার' : 'প্রধান ব্রয়লার মহাজন');

  // Live dynamic calculation for the editing preview
  const liveCostRate = parseFloat(costPriceInput) || summary.costPricePerKg || 0;
  const liveSellRate = parseFloat(sellingPriceInput) || summary.sellingPricePerKg || 0;
  const liveOpeningKg = parseFloat(openingStockInput) || 0;
  const liveOpeningPcs = parseInt(openingQuantityPcsInput, 10) || 0;
  const liveOpeningValue = Math.round(liveOpeningKg * liveCostRate);

  // Dynamic daily requirement & return calculations
  const totalRestockKg = summary.restockedKg || 0;
  const totalRestockPcs = summary.restockedPcs || 0;
  const totalRestockCost = summary.totalRestockCost || Math.round(totalRestockKg * liveCostRate);
  
  const liveGrossStockKg = liveOpeningKg + totalRestockKg;
  const liveGrossStockPcs = liveOpeningPcs + totalRestockPcs;
  const liveGrossStockValue = liveOpeningValue + totalRestockCost;

  const totalReturnKg = summary.returnedKg || 0;
  const totalReturnPcs = summary.returnedPcs || 0;
  const totalReturnCost = summary.totalReturnAmount || Math.round(totalReturnKg * liveCostRate);

  const liveNetStockKg = Math.max(0, liveGrossStockKg - totalReturnKg);
  const liveNetStockPcs = Math.max(0, liveGrossStockPcs - totalReturnPcs);
  const liveNetStockValue = Math.max(0, liveGrossStockValue - totalReturnCost);

  const handleOpenEdit = () => {
    setSellingPriceInput(summary.sellingPricePerKg.toString());
    setCostPriceInput(summary.costPricePerKg.toString());
    setOpeningStockInput(summary.openingKg.toString());
    setOpeningQuantityPcsInput((summary.openingPcs || 0).toString());
    setSupplierIdInput(summary.supplierId || (suppliers[0]?.id || ''));
    setCustomSupplierNameInput(summary.supplierName || '');
    setIsEditingPrice(true);
  };

  const handleSavePriceUpdates = (e: React.FormEvent) => {
    e.preventDefault();
    const sell = parseFloat(sellingPriceInput) || summary.sellingPricePerKg;
    const cost = parseFloat(costPriceInput) || summary.costPricePerKg;
    const openingKg = parseFloat(openingStockInput) || summary.openingKg;
    const openingPcs = parseInt(openingQuantityPcsInput, 10) || 0;

    let finalSupplierName = customSupplierNameInput.trim();
    if (supplierIdInput && supplierIdInput !== 'custom') {
      const match = suppliers.find((s) => s.id === supplierIdInput);
      if (match) finalSupplierName = match.name;
    }

    updateDayStockConfig(summary.productId, {
      sellingPricePerKg: sell,
      costPricePerKg: cost,
      openingStockKg: openingKg,
      openingQuantityPcs: openingPcs,
      supplierId: supplierIdInput && supplierIdInput !== 'custom' ? supplierIdInput : undefined,
      supplierName: finalSupplierName || undefined,
      totalStockValue: Math.round(openingKg * cost),
    });

    setIsEditingPrice(false);
  };

  return (
    <div
      id={`stock-card-${summary.productId}`}
      className={`relative overflow-hidden rounded-3xl border transition-all duration-200 shadow-xl ${
        isLocalChicken
          ? 'bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-emerald-950/30 border-emerald-500/30 hover:border-emerald-500/50 shadow-emerald-950/20'
          : 'bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-blue-950/30 border-blue-500/30 hover:border-blue-500/50 shadow-blue-950/20'
      }`}
    >
      {/* Top Header */}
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
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-slate-400">
                  {language === 'bn' ? (isLocalChicken ? 'দেশি জাতের জীবন্ত মুরগি' : 'সাদা ফার্মের ব্রয়লার মুরগি') : summary.nameEn}
                </p>
                {/* Active Supplier Tag */}
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/80 text-amber-300 border border-slate-700/80 truncate max-w-[140px]">
                  <Building2 className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate">{activeSupplierDisplay}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Rate & Price Edit Trigger */}
          <button
            id={`edit-price-btn-${summary.productId}`}
            onClick={handleOpenEdit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 shadow-sm transition-all cursor-pointer hover:border-amber-400 active:scale-95"
            title="দৈনিক দর, মুরগির সংখ্যা ও সাপ্লায়ার এডিট করুন"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'bn' ? 'দর ও স্টক এডিট' : 'Edit Stock & Rate'}</span>
          </button>
        </div>

        {/* Live Rates & Murgi Count Bar */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80">
          <div className="p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block">
              {language === 'bn' ? 'বিক্রয় দর (প্রতি কেজি)' : 'Selling Rate / KG'}
            </span>
            <span className="text-sm sm:text-base font-bold text-amber-400 font-mono">
              {formatCurrency(summary.sellingPricePerKg, language)}
              <span className="text-xs font-normal text-slate-400">/kg</span>
            </span>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block">
              {language === 'bn' ? 'কেনা দর (প্রতি কেজি)' : 'Cost Rate / KG'}
            </span>
            <span className="text-sm sm:text-base font-semibold text-slate-300 font-mono">
              {formatCurrency(summary.costPricePerKg, language)}
              <span className="text-xs font-normal text-slate-500">/kg</span>
            </span>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[11px] text-amber-300 block font-semibold flex items-center gap-1">
              <Hash className="w-3 h-3 text-amber-400" />
              {language === 'bn' ? 'মুরগির সংখ্যা (পিস)' : 'Chicken Count'}
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono">
                {summary.currentStockPcs || 0}
              </span>
              <span className="text-[10px] text-slate-400">
                {language === 'bn' ? `পিস (শুরু: ${summary.openingPcs || 0})` : `pcs (init: ${summary.openingPcs || 0})`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Rate & Stock Drawer / Expanded Form */}
      {isEditingPrice && (
        <form
          onSubmit={handleSavePriceUpdates}
          className="mx-4 mb-4 p-4 rounded-2xl bg-slate-950 border-2 border-amber-500/40 space-y-3.5 shadow-2xl animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between text-xs font-bold text-amber-400 pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-amber-400" />
              <span>
                {language === 'bn'
                  ? `${summary.nameBn} - দৈনিক স্টক, মুরগির সংখ্যা ও সাপ্লায়ার সমন্বয়`
                  : `Edit ${summary.nameEn} Daily Stock & Supplier Ledger`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingPrice(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Core Numeric Inputs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'বিক্রয় দর (৳/KG):' : 'Sell Rate (৳):'} <span className="text-amber-400">*</span>
              </label>
              <input
                type="number"
                step="any"
                required
                value={sellingPriceInput}
                onChange={(e) => setSellingPriceInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm font-mono font-bold text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'কেনা দর (৳/KG):' : 'Cost Rate (৳):'} <span className="text-amber-400">*</span>
              </label>
              <input
                type="number"
                step="any"
                required
                value={costPriceInput}
                onChange={(e) => setCostPriceInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm font-mono font-bold text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'শুরুর ওজন (KG):' : 'Opening (KG):'} <span className="text-emerald-400">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={openingStockInput}
                onChange={(e) => setOpeningStockInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm font-mono font-bold text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'মুরগির সংখ্যা (পিস):' : 'Murgi Qty (Pcs):'} <span className="text-amber-400">*</span>
              </label>
              <input
                type="number"
                step="1"
                placeholder="যেমন: ৩০"
                value={openingQuantityPcsInput}
                onChange={(e) => setOpeningQuantityPcsInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm font-mono font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Supplier Name & Selection Section */}
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'bn' ? 'সাপ্লায়ার / খামারীর নাম (Supplier Name):' : 'Supplier / Vendor Profile:'}</span>
              </label>
              <button
                type="button"
                onClick={openAddSupplier}
                className="text-[10px] text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2 cursor-pointer"
              >
                + {language === 'bn' ? 'নতুন সাপ্লায়ার যোগ' : 'Add New'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={supplierIdInput}
                onChange={(e) => {
                  setSupplierIdInput(e.target.value);
                  if (e.target.value && e.target.value !== 'custom') {
                    const match = suppliers.find((s) => s.id === e.target.value);
                    if (match) setCustomSupplierNameInput(match.name);
                  }
                }}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="">-- {language === 'bn' ? 'নিয়মিত সাপ্লায়ার নির্বাচন' : 'Select Registered Supplier'} --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.farmName ? `(${s.farmName})` : ''} {s.currentDueToSupplier ? `• বকেয়া: ৳${s.currentDueToSupplier}` : ''}
                  </option>
                ))}
                <option value="custom">+ {language === 'bn' ? 'অন্য নাম সরাসরি লিখুন' : 'Enter Custom Name'}</option>
              </select>

              <input
                type="text"
                placeholder={language === 'bn' ? 'সাপ্লায়ার বা খামারের নাম লিখুন' : 'Enter supplier or farm name'}
                value={customSupplierNameInput}
                onChange={(e) => setCustomSupplierNameInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Dynamic Real-Time Calculations Card (with Returns Deduction) */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-amber-300 pb-1.5 border-b border-slate-800">
              <span className="flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-amber-400" />
                {language === 'bn' ? 'দৈনিক লাইভ চাহিদা ও রিটার্ন সমন্বিত হিসাব' : 'Dynamic Stock Value & Return Calculations'}
              </span>
              <span className="text-[10px] text-slate-400 font-normal">
                {liveGrossStockKg.toFixed(2)} KG • {liveGrossStockPcs} {language === 'bn' ? 'পিস' : 'pcs'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'প্রারম্ভিক স্টক মূল্য:' : 'Opening Value:'}</span>
                <span className="text-xs sm:text-sm font-bold text-white font-mono">{formatCurrency(liveOpeningValue, language)}</span>
                <span className="text-[9px] text-slate-500 block">{liveOpeningKg} kg × ৳{liveCostRate}</span>
              </div>

              <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'আজকের নতুন চালান:' : 'Today Restocks:'}</span>
                <span className="text-xs sm:text-sm font-bold text-emerald-400 font-mono">+{formatCurrency(totalRestockCost, language)}</span>
                <span className="text-[9px] text-slate-500 block">+{totalRestockKg.toFixed(1)} kg ({totalRestockPcs} pcs)</span>
              </div>

              <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] text-rose-300 block">{language === 'bn' ? 'ফেরত মুরগি সমন্বয়:' : 'Return Deduction:'}</span>
                <span className="text-xs sm:text-sm font-bold text-rose-400 font-mono">-{formatCurrency(totalReturnCost, language)}</span>
                <span className="text-[9px] text-rose-300/70 block">-{totalReturnKg.toFixed(1)} kg ({totalReturnPcs} pcs)</span>
              </div>

              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-950/50 to-slate-950 border border-amber-500/40">
                <span className="text-[10px] text-amber-300 font-semibold block">{language === 'bn' ? 'নীট স্টক ব্যয়:' : 'Net Requirement:'}</span>
                <span className="text-xs sm:text-sm font-extrabold text-amber-400 font-mono">{formatCurrency(liveNetStockValue, language)}</span>
                <span className="text-[9px] text-amber-300/80 block">{liveNetStockKg.toFixed(1)} kg ({liveNetStockPcs} pcs)</span>
              </div>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-amber-950/40 active:scale-98"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{language === 'bn' ? 'দৈনিক স্টক ও দর সংরক্ষণ করুন' : 'Save Stock, Pieces & Rate'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditingPrice(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
          </div>
        </form>
      )}

      {/* Stock Weight & Pieces Status Highlight */}
      <div className="px-4 sm:px-5 py-3 bg-slate-950/50 border-y border-slate-800/80">
        <div className="flex items-end justify-between mb-2">
          <div>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              {language === 'bn' ? 'দোকানে বর্তমান অবশিষ্ট স্টক' : 'Current Remaining Stock'}
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight font-mono ${
                  isLowStock ? 'text-rose-400' : 'text-white'
                }`}
              >
                {formatWeight(summary.currentStockKg)}
              </span>
              <span className="text-xs font-bold text-amber-300 px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20 font-mono">
                {summary.currentStockPcs || 0} {language === 'bn' ? 'টি মুরগি' : 'birds'}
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
            <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono">
              {formatWeight(summary.soldKg)}
              <span className="text-xs font-normal text-slate-400 ml-1">
                ({summary.soldPcs || 0} {language === 'bn' ? 'পিস' : 'pcs'})
              </span>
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

        {/* Detailed Stock Lifecycle Breakdown */}
        <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 mt-1.5 gap-y-1">
          <span>
            {language === 'bn' ? 'শুরুর স্টক:' : 'Opening:'} <strong className="text-slate-200">{formatWeight(summary.openingKg)}</strong> ({summary.openingPcs || 0} pcs)
          </span>
          <span>
            + {language === 'bn' ? 'চালান:' : 'Restocked:'} <strong className="text-emerald-300">{formatWeight(summary.restockedKg)}</strong> ({summary.restockedPcs || 0} pcs)
          </span>
          {summary.returnedKg > 0 && (
            <span className="text-rose-400 font-medium">
              - {language === 'bn' ? 'ফেরত:' : 'Returned:'} {formatWeight(summary.returnedKg)} ({summary.returnedPcs || 0} pcs)
            </span>
          )}
        </div>
      </div>

      {/* Dynamic Stock Value & Return Requirement Summary Banner */}
      <div className="px-4 sm:px-5 py-2.5 bg-slate-900/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] gap-2">
        <div className="flex items-center gap-1.5 text-slate-300">
          <span className="text-slate-400">{language === 'bn' ? 'মোট ক্রয়মান:' : 'Gross Cost:'}</span>
          <strong className="text-white font-mono">{formatCurrency(summary.totalGrossStockValue || Math.round(summary.totalInKg * summary.costPricePerKg), language)}</strong>
        </div>

        {summary.totalReturnAmount ? (
          <div className="flex items-center gap-1 text-rose-400">
            <span>{language === 'bn' ? 'ফেরত সমন্বয়:' : 'Returns:'}</span>
            <strong className="font-mono">-{formatCurrency(summary.totalReturnAmount, language)}</strong>
          </div>
        ) : null}

        <div className="flex items-center gap-1.5 text-amber-300">
          <span className="text-slate-400">{language === 'bn' ? 'নীট অর্থমূল্য:' : 'Net Stock Value:'}</span>
          <strong className="text-amber-400 font-bold font-mono">
            {formatCurrency(summary.netStockRequirementCost || Math.max(0, (summary.totalGrossStockValue || 0) - (summary.totalReturnAmount || 0)), language)}
          </strong>
        </div>
      </div>

      {/* Financial Breakdown & PhonePe Return Deduction Tracker */}
      <div className="p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {/* PhonePe Card */}
          <div
            className={`p-2.5 rounded-2xl border transition-all ${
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
              <div className="text-sm sm:text-base font-bold text-white font-mono">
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
          <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center justify-between text-[11px] text-emerald-400 font-medium">
              <span className="flex items-center gap-1">
                <Banknote className="w-3.5 h-3.5" />
                {language === 'bn' ? 'নগদ ক্যাশ (Cash)' : 'Cash In Hand'}
              </span>
            </div>
            <div className="mt-1">
              <div className="text-sm sm:text-base font-bold text-white font-mono">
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
            className={`py-2 px-2 rounded-2xl text-xs font-bold text-slate-950 shadow-md transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer ${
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
            className="py-2 px-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>{language === 'bn' ? 'নতুন স্টক' : 'Restock'}</span>
          </button>

          {/* Return Button */}
          <button
            id={`return-btn-${summary.productId}`}
            onClick={() => openReturn(summary.productId)}
            className="py-2 px-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>{language === 'bn' ? 'ফেরত নিন' : 'Return'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
