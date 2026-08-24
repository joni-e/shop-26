import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductId } from '../types';
import { RotateCcw, X, Smartphone, Banknote, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../utils/storage';

export const ReturnModal: React.FC = () => {
  const { isReturnOpen, closeReturn, selectedProductForReturn, currentDaySummary, saveReturn, language } = useShop();

  const [productId, setProductId] = useState<ProductId>(selectedProductForReturn || 'white_chicken');
  const [weightKg, setWeightKg] = useState<string>('');
  const [refundRatePerKg, setRefundRatePerKg] = useState<string>('');
  const [deductFrom, setDeductFrom] = useState<'phonepe' | 'cash'>('phonepe');
  const [customerName, setCustomerName] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  React.useEffect(() => {
    if (isReturnOpen) {
      setProductId(selectedProductForReturn || 'white_chicken');
      setWeightKg('');
      setRefundRatePerKg('');
      setDeductFrom('phonepe');
      setCustomerName('');
      setReason('');
      setErrorMessage('');
    }
  }, [isReturnOpen, selectedProductForReturn]);

  if (!isReturnOpen) return null;

  const currentSummary = currentDaySummary.stocks[productId];
  const defaultRefundRate = currentSummary ? currentSummary.sellingPricePerKg : 205;
  const activeRate = parseFloat(refundRatePerKg) || defaultRefundRate;
  const numWeight = parseFloat(weightKg) || 0;
  const totalRefund = Math.round(numWeight * activeRate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numWeight <= 0) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে ফেরত মুরগির সঠিক ওজন দিন।' : 'Please enter valid return weight.');
      return;
    }

    saveReturn({
      productId,
      weightKg: numWeight,
      refundRatePerKg: activeRate,
      totalRefundAmount: totalRefund,
      deductFrom,
      customerName: customerName.trim() || undefined,
      reason: reason.trim() || (language === 'bn' ? 'দৈনিক ফেরত ও সমন্বয়' : 'Daily return adjustment'),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'bn' ? 'মুরগি ফেরত ও মূল্য কর্তন এন্ট্রি' : 'Chicken Return & Refund Entry'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'bn' ? 'ফোন পে বা নগদ থেকে ফেরত টাকা কেটে নেওয়া হবে' : 'Deducts refund from PhonePe/Cash balance'}
              </p>
            </div>
          </div>
          <button onClick={closeReturn} className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Select Product */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {language === 'bn' ? 'ফেরতকৃত মুরগির ধরন:' : 'Select Product:'}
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

          {/* Return Weight & Rate */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ফেরত ওজন (KG):' : 'Return Weight (KG):'} <span className="text-rose-400">*</span>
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
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-base focus:border-rose-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ফেরত দর (৳/KG):' : 'Refund Rate (৳/KG):'}
              </label>
              <input
                type="number"
                value={refundRatePerKg}
                onChange={(e) => setRefundRatePerKg(e.target.value)}
                placeholder={defaultRefundRate.toString()}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-base focus:border-rose-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Total Refund Calculated */}
          <div className="p-3 rounded-xl bg-slate-950 border border-rose-500/30 flex items-center justify-between">
            <span className="text-xs text-slate-400">{language === 'bn' ? 'মোট ফেরত প্রদানের পরিমাণ:' : 'Total Refund Amount:'}</span>
            <span className="text-lg font-bold text-rose-400 font-mono">
              {formatCurrency(totalRefund, language)}
            </span>
          </div>

          {/* Deduct Refund Amount from Payment Channel (Spec: Deduct from PhonePe for White chicken) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-200 block">
              {language === 'bn' ? 'ফেরত টাকা কোন অ্যাকাউন্ট থেকে সমন্বয় হবে?' : 'Deduct Payment Amount From:'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeductFrom('phonepe')}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  deductFrom === 'phonepe'
                    ? 'bg-sky-500/20 border-sky-500 text-sky-300 ring-1 ring-sky-500/40'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Smartphone className="w-4 h-4 text-sky-400" />
                <span>{language === 'bn' ? 'ফোন পে থেকে কর্তন' : 'PhonePe Deduction'}</span>
              </button>

              <button
                type="button"
                onClick={() => setDeductFrom('cash')}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  deductFrom === 'cash'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Banknote className="w-4 h-4 text-emerald-400" />
                <span>{language === 'bn' ? 'নগদ ক্যাশ থেকে কর্তন' : 'Cash Deduction'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              {deductFrom === 'phonepe'
                ? (language === 'bn' ? '✓ সাদা মুরগির মোট ফোন পে ব্যালেন্স থেকে এই টাকা স্বয়ংক্রিয়ভাবে বাদ দেওয়া হবে।' : '✓ Will be deducted directly from PhonePe total balance.')
                : (language === 'bn' ? '✓ ক্যাশ ড্রয়ার থেকে এই টাকা বাদ যাবে।' : '✓ Will be deducted from Cash in hand.')}
            </p>
          </div>

          {/* Customer / Reason */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'গ্রাহক / হোটেল:' : 'Customer Name:'}
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="যেমন: শাহিন হোটেল"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'ফেরতের কারণ:' : 'Reason:'}
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="অতিরিক্ত অর্ডার ফেরত"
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

          {/* Submit */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={closeReturn}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-rose-950/50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{language === 'bn' ? 'ফেরত সংরক্ষণ করুন' : 'Record Return'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
