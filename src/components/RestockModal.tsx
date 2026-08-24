import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductId } from '../types';
import { TrendingUp, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../utils/storage';

export const RestockModal: React.FC = () => {
  const { isRestockOpen, closeRestock, selectedProductForRestock, currentDaySummary, saveRestock, language } = useShop();

  const [productId, setProductId] = useState<ProductId>(selectedProductForRestock || 'white_chicken');
  const [weightKg, setWeightKg] = useState<string>('');
  const [costPricePerKg, setCostPricePerKg] = useState<string>('');
  const [supplierName, setSupplierName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  React.useEffect(() => {
    if (isRestockOpen) {
      setProductId(selectedProductForRestock || 'white_chicken');
      setWeightKg('');
      setCostPricePerKg('');
      setSupplierName('');
      setNotes('');
      setErrorMessage('');
    }
  }, [isRestockOpen, selectedProductForRestock]);

  if (!isRestockOpen) return null;

  const currentSummary = currentDaySummary.stocks[productId];
  const defaultCostRate = currentSummary ? currentSummary.costPricePerKg : 155;
  const activeCost = parseFloat(costPricePerKg) || defaultCostRate;
  const numWeight = parseFloat(weightKg) || 0;
  const totalCost = Math.round(numWeight * activeCost);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numWeight <= 0) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে নতুন স্টকের সঠিক ওজন (KG) লিখুন।' : 'Please enter valid stock weight.');
      return;
    }

    saveRestock({
      productId,
      weightKg: numWeight,
      costPricePerKg: activeCost,
      totalCost,
      supplierName: supplierName.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'bn' ? 'নতুন স্টক যোগ করুন (Restock)' : 'Add New Daily Stock'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'bn' ? 'দোকানে নতুন চালান বা সরবরাহ স্টক যোগ করুন' : 'Record incoming chicken batch in shop stock'}
              </p>
            </div>
          </div>
          <button onClick={closeRestock} className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Select Product */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {language === 'bn' ? 'স্টক যোগের আইটেম:' : 'Select Item to Restock:'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setProductId('white_chicken')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  productId === 'white_chicken'
                    ? 'bg-blue-500/20 border-blue-500 text-blue-300 ring-1 ring-blue-400/30'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {language === 'bn' ? 'সাদা মুরগি (White)' : 'White Chicken'}
              </button>
              <button
                type="button"
                onClick={() => setProductId('local_chicken')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  productId === 'local_chicken'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-400/30'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {language === 'bn' ? 'লোকাল মুরগি (Local)' : 'Local Chicken'}
              </button>
            </div>
          </div>

          {/* Weight & Cost Rate */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'স্টক ওজন (KG):' : 'Stock Weight (KG):'} <span className="text-emerald-400">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={weightKg}
                onChange={(e) => {
                  setWeightKg(e.target.value);
                  setErrorMessage('');
                }}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-base focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'কেনা দর (৳/KG):' : 'Cost Rate (৳/KG):'}
              </label>
              <input
                type="number"
                value={costPricePerKg}
                onChange={(e) => setCostPricePerKg(e.target.value)}
                placeholder={defaultCostRate.toString()}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-base focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Total Cost */}
          <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 flex items-center justify-between">
            <span className="text-xs text-slate-400">{language === 'bn' ? 'মোট ক্রয় মূল্য (বিনিয়োগ):' : 'Total Purchase Value:'}</span>
            <span className="text-lg font-bold text-emerald-400 font-mono">
              {formatCurrency(totalCost, language)}
            </span>
          </div>

          {/* Supplier Name & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'সাপ্লায়ার / ফার্মের নাম:' : 'Supplier / Farm Name:'}
              </label>
              <input
                type="text"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder="যেমন: মায়ের দোয়া পোল্ট্রি"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'চালান নোট:' : 'Batch Note:'}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="সকালের চালান"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="p-2 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={closeRestock}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{language === 'bn' ? 'স্টক যোগ করুন' : 'Save Stock'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
