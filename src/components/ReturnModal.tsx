import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductId } from '../types';
import { RotateCcw, X, Smartphone, Banknote, CheckCircle2, AlertCircle, Building2, Layers, ArrowDownRight } from 'lucide-react';
import { formatCurrency } from '../utils/storage';

export const ReturnModal: React.FC = () => {
  const {
    isReturnOpen,
    closeReturn,
    selectedProductForReturn,
    currentDaySummary,
    saveReturn,
    products,
    suppliers,
    language,
  } = useShop();

  const [productId, setProductId] = useState<ProductId>(selectedProductForReturn || (products[0]?.id || 'white_chicken'));
  const [weightKg, setWeightKg] = useState<string>('');
  const [quantityPcs, setQuantityPcs] = useState<string>('');
  const [refundRatePerKg, setRefundRatePerKg] = useState<string>('');
  const [deductFrom, setDeductFrom] = useState<'phonepe' | 'cash' | 'supplier_credit' | 'split_auto'>('phonepe');
  const [supplierId, setSupplierId] = useState<string>('');
  const [customSupplierName, setCustomSupplierName] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isReturnOpen) {
      setProductId(selectedProductForReturn || (products[0]?.id || 'white_chicken'));
      setWeightKg('');
      setQuantityPcs('');
      setRefundRatePerKg('');
      setDeductFrom('phonepe');
      setSupplierId(suppliers[0]?.id || '');
      setCustomSupplierName('');
      setCustomerName('');
      setReason('');
      setErrorMessage('');
    }
  }, [isReturnOpen, selectedProductForReturn, products, suppliers]);

  if (!isReturnOpen) return null;

  const currentSummary = currentDaySummary.stocks[productId];
  const defaultRefundRate = currentSummary ? currentSummary.costPricePerKg || currentSummary.sellingPricePerKg : 160;
  const activeRate = parseFloat(refundRatePerKg) || defaultRefundRate;
  const numWeight = parseFloat(weightKg) || 0;
  const numQuantity = parseInt(quantityPcs, 10) || 0;
  const totalRefund = Math.round(numWeight * activeRate);

  // Available PhonePe Balance
  const currentPhonePeBal = Math.max(0, currentDaySummary.netPhonePeBalance);

  // Auto fallback calculation:
  // If PhonePe is selected and totalRefund > currentPhonePeBal, rest comes from cash!
  let phonepeDeductedCalc = 0;
  let cashDeductedCalc = 0;

  if (deductFrom === 'phonepe' || deductFrom === 'split_auto') {
    if (currentPhonePeBal >= totalRefund) {
      phonepeDeductedCalc = totalRefund;
      cashDeductedCalc = 0;
    } else {
      phonepeDeductedCalc = currentPhonePeBal;
      cashDeductedCalc = totalRefund - currentPhonePeBal;
    }
  } else if (deductFrom === 'cash') {
    phonepeDeductedCalc = 0;
    cashDeductedCalc = totalRefund;
  } else if (deductFrom === 'supplier_credit') {
    phonepeDeductedCalc = 0;
    cashDeductedCalc = 0;
  }

  const selectedSupplierObj = suppliers.find((s) => s.id === supplierId);
  const effectiveSupplierName = supplierId === 'custom' || !supplierId
    ? customSupplierName.trim()
    : selectedSupplierObj?.name || '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numWeight <= 0) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে ফেরত মুরগির সঠিক ওজন (KG) লিখুন।' : 'Please enter valid return weight.');
      return;
    }

    saveReturn({
      productId,
      weightKg: numWeight,
      quantityPcs: numQuantity > 0 ? numQuantity : undefined,
      refundRatePerKg: activeRate,
      totalRefundAmount: totalRefund,
      supplierId: supplierId && supplierId !== 'custom' ? supplierId : undefined,
      supplierName: effectiveSupplierName || undefined,
      customerName: customerName.trim() || undefined,
      deductFrom,
      phonepeDeducted: phonepeDeductedCalc,
      cashDeducted: cashDeductedCalc,
      reason: reason.trim() || (language === 'bn' ? 'সাপ্লায়ার/দোকান ফেরত সমন্বয়' : 'Supplier/Shop return adjustment'),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'bn' ? 'মুরগি ফেরত ও আধুনিক পেমেন্ট কর্তন' : 'Return & Smart Deduction Entry'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'bn' ? 'সাপ্লায়ার বা গ্রাহককে ফেরত ও PhonePe/Cash অটো কর্তন' : 'Supplier return with weight, pcs & auto-fallback refund'}
              </p>
            </div>
          </div>
          <button onClick={closeReturn} className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
          {/* Select Product */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center justify-between">
              <span>{language === 'bn' ? 'ফেরতকৃত মুরগির ধরন:' : 'Select Product to Return:'}</span>
              <span className="text-[10px] text-slate-400">
                {language === 'bn' ? `স্টক: ${currentSummary ? currentSummary.currentStockKg.toFixed(1) : 0} KG` : ''}
              </span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {products.map((prod) => {
                const isSelected = productId === prod.id;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setProductId(prod.id)}
                    className={`py-2 px-3 rounded-2xl border text-xs font-bold transition-all text-left flex flex-col gap-0.5 ${
                      isSelected
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300 ring-1 ring-rose-400/40 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate">{prod.nameBn}</span>
                    <span className="text-[10px] font-normal opacity-75 truncate">{prod.nameEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Return Weight, Quantity (Pcs) & Refund Rate */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ফেরত ওজন (KG):' : 'Weight (KG):'} <span className="text-rose-400">*</span>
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
                {language === 'bn' ? 'পরিমাণ (পিস):' : 'Qty (Pcs):'}
              </label>
              <input
                type="number"
                step="1"
                placeholder="যেমন: ৫"
                value={quantityPcs}
                onChange={(e) => setQuantityPcs(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-base focus:border-rose-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ফেরত দর (৳/KG):' : 'Rate (৳/KG):'}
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

          {/* Supplier Target for Return */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-rose-400" />
              <span>{language === 'bn' ? 'সাপ্লায়ারকে ফেরত প্রদান (মহাজন নির্বাচন):' : 'Return to Supplier:'}</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-rose-400 focus:outline-none"
              >
                <option value="">-- {language === 'bn' ? 'সাপ্লায়ার বেছে নিন (ঐচ্ছিক)' : 'Select Supplier'} --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (বকেয়া: ৳{s.currentDueToSupplier || 0})
                  </option>
                ))}
                <option value="custom">+ {language === 'bn' ? 'অন্য নাম লিখুন' : 'Enter custom name'}</option>
              </select>

              {(supplierId === 'custom' || (!supplierId && customSupplierName)) && (
                <input
                  type="text"
                  placeholder={language === 'bn' ? 'সাপ্লায়ার বা ফার্মের নাম' : 'Enter supplier name'}
                  value={customSupplierName}
                  onChange={(e) => setCustomSupplierName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-rose-400 focus:outline-none"
                />
              )}
            </div>
          </div>

          {/* Smart Payment Deduction Method */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border border-rose-500/30 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs text-slate-300 font-semibold">{language === 'bn' ? 'মোট ফেরত মূল্য:' : 'Total Refund Amount:'}</span>
              <span className="text-xl font-bold text-rose-400 font-mono">
                {formatCurrency(totalRefund, language)}
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-200 block mb-1.5">
                {language === 'bn' ? 'পেমেন্ট সমন্বয় মাধ্যম (স্মার্ট অটো-সমন্বয়):' : 'Smart Deduction Payment Method:'}
              </label>
              
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setDeductFrom('phonepe')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all text-center ${
                    deductFrom === 'phonepe'
                      ? 'bg-sky-500/20 border-sky-500 text-sky-300 ring-1 ring-sky-500/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-sky-400" />
                  <span>PhonePe (অটো)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeductFrom('cash')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all text-center ${
                    deductFrom === 'cash'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Banknote className="w-4 h-4 text-emerald-400" />
                  <span>নগদ ক্যাশ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeductFrom('supplier_credit')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all text-center ${
                    deductFrom === 'supplier_credit'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 ring-1 ring-amber-500/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Layers className="w-4 h-4 text-amber-400" />
                  <span>মহাজন বাকি সমন্বয়</span>
                </button>
              </div>
            </div>

            {/* Smart Fallback Visual Breakdown */}
            {(deductFrom === 'phonepe' || deductFrom === 'split_auto') && totalRefund > 0 && (
              <div className="p-3 rounded-xl bg-slate-900/90 border border-sky-500/30 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>{language === 'bn' ? 'বর্তমান PhonePe ব্যালেন্স:' : 'Current PhonePe Balance:'}</span>
                  <span className="font-mono font-bold text-sky-300">৳{currentPhonePeBal}</span>
                </div>

                <div className="pt-1 border-t border-slate-800 space-y-1">
                  <div className="flex items-center justify-between font-semibold text-sky-300">
                    <span className="flex items-center gap-1">
                      <ArrowDownRight className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'PhonePe থেকে কাটা হবে:' : 'Deducted from PhonePe:'}
                    </span>
                    <span className="font-mono">৳{phonepeDeductedCalc}</span>
                  </div>

                  {cashDeductedCalc > 0 && (
                    <div className="flex items-center justify-between font-semibold text-amber-300 bg-amber-500/10 p-1.5 rounded-lg border border-amber-500/20">
                      <span className="flex items-center gap-1 text-[11px]">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        {language === 'bn' ? 'PhonePe কম থাকায় নগদ ক্যাশ থেকে কাটা হবে:' : 'Shortage deducted from Cash:'}
                      </span>
                      <span className="font-mono font-bold">৳{cashDeductedCalc}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {deductFrom === 'supplier_credit' && (
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{language === 'bn' ? 'টাকা সরাসরি ক্যাশ বা ফোন পে থেকে কাটা হবে না; সাপ্লায়ারের বকেয়া পাওনা থেকে কমে যাবে।' : 'Will be credited against supplier outstanding due balance.'}</span>
              </div>
            )}
          </div>

          {/* Customer Name & Reason */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-0.5">
                {language === 'bn' ? 'গ্রাহক / হোটেল (প্রযোজ্য ক্ষেত্রে):' : 'Customer Name:'}
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="যেমন: শাহিন হোটেল"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-rose-400 focus:outline-none"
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
                placeholder="যেমন: অতিরিক্ত অর্ডার ফেরত বা ফার্মে ফেরত"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-rose-400 focus:outline-none"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={closeReturn}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-rose-950/50 cursor-pointer transition-all active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{language === 'bn' ? 'ফেরত ও কর্তন সেভ করুন' : 'Record Return & Refund'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
