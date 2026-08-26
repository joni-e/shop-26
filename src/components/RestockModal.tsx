import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductId } from '../types';
import { TrendingUp, X, CheckCircle2, AlertCircle, Layers, Building2, Banknote, Smartphone, CreditCard } from 'lucide-react';
import { formatCurrency } from '../utils/storage';

export const RestockModal: React.FC = () => {
  const {
    isRestockOpen,
    closeRestock,
    selectedProductForRestock,
    currentDaySummary,
    saveRestock,
    products,
    suppliers,
    openAddSupplier,
    language,
  } = useShop();

  const [productId, setProductId] = useState<ProductId>(selectedProductForRestock || (products[0]?.id || 'white_chicken'));
  const [weightKg, setWeightKg] = useState<string>('');
  const [quantityPcs, setQuantityPcs] = useState<string>('');
  const [costPricePerKg, setCostPricePerKg] = useState<string>('');
  const [supplierId, setSupplierId] = useState<string>('');
  const [customSupplierName, setCustomSupplierName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'phonepe' | 'due' | 'split'>('cash');
  const [paidAmountInput, setPaidAmountInput] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isRestockOpen) {
      setProductId(selectedProductForRestock || (products[0]?.id || 'white_chicken'));
      setWeightKg('');
      setQuantityPcs('');
      setCostPricePerKg('');
      setSupplierId(suppliers[0]?.id || '');
      setCustomSupplierName('');
      setPaymentMethod('cash');
      setPaidAmountInput('');
      setNotes('');
      setErrorMessage('');
    }
  }, [isRestockOpen, selectedProductForRestock, products, suppliers]);

  if (!isRestockOpen) return null;

  const currentSummary = currentDaySummary.stocks[productId];
  const defaultCostRate = currentSummary ? currentSummary.costPricePerKg : 155;
  const activeCost = parseFloat(costPricePerKg) || defaultCostRate;
  const numWeight = parseFloat(weightKg) || 0;
  const numQuantity = parseInt(quantityPcs, 10) || 0;
  const totalCost = Math.round(numWeight * activeCost);

  // Paid amount calculation
  let paidAmount = totalCost;
  if (paymentMethod === 'due') {
    paidAmount = 0;
  } else if (paymentMethod === 'split' || paidAmountInput !== '') {
    paidAmount = Math.min(totalCost, Math.max(0, parseFloat(paidAmountInput) || 0));
  }
  const dueAmount = Math.max(0, totalCost - paidAmount);

  // Selected supplier name
  const selectedSupplierObj = suppliers.find((s) => s.id === supplierId);
  const effectiveSupplierName = supplierId === 'custom' || !supplierId
    ? customSupplierName.trim()
    : selectedSupplierObj?.name || '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numWeight <= 0) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে নতুন স্টকের সঠিক ওজন (KG) লিখুন।' : 'Please enter valid stock weight.');
      return;
    }

    let cashPaid = 0;
    let phonepePaid = 0;
    if (paymentMethod === 'cash') {
      cashPaid = paidAmount;
    } else if (paymentMethod === 'phonepe') {
      phonepePaid = paidAmount;
    } else if (paymentMethod === 'split') {
      cashPaid = paidAmount;
    }

    saveRestock({
      productId,
      weightKg: numWeight,
      quantityPcs: numQuantity > 0 ? numQuantity : undefined,
      costPricePerKg: activeCost,
      totalCost,
      supplierId: supplierId && supplierId !== 'custom' ? supplierId : undefined,
      supplierName: effectiveSupplierName || undefined,
      paidAmount,
      dueAmount,
      paymentMethod: paymentMethod === 'due' ? 'cash' : paymentMethod === 'split' ? 'split' : paymentMethod,
      cashPaid,
      phonepePaid,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'bn' ? 'নতুন স্টক ও সাপ্লায়ার চালান এন্ট্রি' : 'Restock & Supplier Invoice'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'bn' ? 'ওজন, পিস সংখ্যা ও সাপ্লায়ারের সাথে লেনদেনের হিসাব' : 'Record stock weight, quantity pcs & supplier ledger'}
              </p>
            </div>
          </div>
          <button onClick={closeRestock} className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
          {/* Select Product */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center justify-between">
              <span>{language === 'bn' ? 'স্টক আইটেম নির্বাচন করুন:' : 'Select Item to Restock:'}</span>
              <span className="text-[10px] text-slate-400 font-normal">
                {language === 'bn' ? `বর্তমান স্টক: ${currentSummary ? currentSummary.currentStockKg.toFixed(1) : 0} KG` : ''}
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
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold transition-all text-left flex flex-col gap-0.5 ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-400/40 shadow-sm'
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

          {/* Weight, Quantity (Pcs) & Cost Price */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'ওজন (KG):' : 'Weight (KG):'} <span className="text-emerald-400">*</span>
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
                {language === 'bn' ? 'পরিমাণ (পিস):' : 'Qty (Pcs):'}
              </label>
              <input
                type="number"
                step="1"
                placeholder="যেমন: ১৫"
                value={quantityPcs}
                onChange={(e) => setQuantityPcs(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-base focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {language === 'bn' ? 'কেনা দর (৳/KG):' : 'Rate (৳/KG):'}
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

          {/* Supplier Selection */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'bn' ? 'সাপ্লায়ার / মহাজন নির্বাচন করুন:' : 'Supplier / Vendor:'}</span>
              </label>
              <button
                type="button"
                onClick={openAddSupplier}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2"
              >
                + {language === 'bn' ? 'নতুন সাপ্লায়ার' : 'Add New'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="">-- {language === 'bn' ? 'সাপ্লায়ার সিলেক্ট করুন' : 'Select Supplier'} --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.currentDueToSupplier ? `(বকেয়া: ৳${s.currentDueToSupplier})` : ''}
                  </option>
                ))}
                <option value="custom">+ {language === 'bn' ? 'অন্য নাম লিখুন' : 'Enter custom name'}</option>
              </select>

              {(supplierId === 'custom' || (!supplierId && customSupplierName)) && (
                <input
                  type="text"
                  placeholder={language === 'bn' ? 'সাপ্লায়ারের নাম লিখুন' : 'Enter supplier name'}
                  value={customSupplierName}
                  onChange={(e) => setCustomSupplierName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
              )}
            </div>

            {selectedSupplierObj && (
              <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <span>{language === 'bn' ? 'আগের বকেয়া পাওনা:' : 'Previous Due:'}</span>
                <span className="font-mono font-bold text-amber-400">৳{selectedSupplierObj.currentDueToSupplier || 0}</span>
              </div>
            )}
          </div>

          {/* Total Cost & Payment Mode */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs text-slate-300 font-semibold">{language === 'bn' ? 'মোট চালানের মূল্য:' : 'Total Invoice Value:'}</span>
              <span className="text-xl font-bold text-emerald-400 font-mono">
                {formatCurrency(totalCost, language)}
              </span>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'সাপ্লায়ারকে পরিশোধের মাধ্যম:' : 'Payment Method to Supplier:'}
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('cash');
                    setPaidAmountInput('');
                  }}
                  className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    paymentMethod === 'cash'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>নগদ</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('phonepe');
                    setPaidAmountInput('');
                  }}
                  className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    paymentMethod === 'phonepe'
                      ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>PhonePe</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('due');
                    setPaidAmountInput('0');
                  }}
                  className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    paymentMethod === 'due'
                      ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>বাকি</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('split');
                    setPaidAmountInput(Math.round(totalCost / 2).toString());
                  }}
                  className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                    paymentMethod === 'split'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>আংশিক</span>
                </button>
              </div>
            </div>

            {/* Custom Paid Amount for Split or Partial */}
            {paymentMethod === 'split' && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    {language === 'bn' ? 'পরিশোধ করা টাকা:' : 'Paid Now:'}
                  </label>
                  <input
                    type="number"
                    value={paidAmountInput}
                    onChange={(e) => setPaidAmountInput(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    {language === 'bn' ? 'সাপ্লায়ার বাকি থাকবে:' : 'Supplier Due:'}
                  </label>
                  <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-rose-500/40 text-rose-400 font-mono font-bold text-sm">
                    ৳{dueAmount}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">
              {language === 'bn' ? 'চালান নোট / মন্তব্য:' : 'Batch Note:'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="যেমন: সকালের ফ্রেশ চালান বা গাড়ি নম্বর"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={closeRestock}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50 cursor-pointer transition-all active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{language === 'bn' ? 'স্টক চালান সেভ করুন' : 'Save Stock & Invoice'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
