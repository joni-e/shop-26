import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Banknote, X, CheckCircle2, AlertCircle, Smartphone, CreditCard, Sparkles, ArrowDownRight, Wallet } from 'lucide-react';
import { formatCurrency } from '../utils/storage';

export const SupplierPaymentModal: React.FC = () => {
  const {
    isSupplierPaymentOpen,
    selectedSupplierForPayment,
    closeSupplierPayment,
    recordSupplierPayment,
    recordSupplierAdvance,
    currentDate,
    language,
  } = useShop();

  const [mode, setMode] = useState<'due_payment' | 'give_advance'>('due_payment');
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'phonepe' | 'bank' | 'advance'>('cash');
  const [notes, setNotes] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(currentDate);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isSupplierPaymentOpen && selectedSupplierForPayment) {
      setMode('due_payment');
      setAmount('');
      setPaymentMethod('cash');
      setNotes('');
      setPaymentDate(currentDate);
      setErrorMessage('');
    }
  }, [isSupplierPaymentOpen, selectedSupplierForPayment, currentDate]);

  if (!isSupplierPaymentOpen || !selectedSupplierForPayment) return null;

  const currentDue = selectedSupplierForPayment.currentDueToSupplier || 0;
  const currentAdvance = selectedSupplierForPayment.currentAdvanceBalance || 0;
  const numAmount = parseFloat(amount) || 0;

  // Live simulation calculations
  const remainingDueAfter =
    mode === 'due_payment'
      ? Math.max(0, currentDue - numAmount)
      : currentDue;

  const remainingAdvanceAfter =
    mode === 'due_payment'
      ? paymentMethod === 'advance'
        ? Math.max(0, currentAdvance - numAmount)
        : currentAdvance
      : currentAdvance + numAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numAmount <= 0) {
      setErrorMessage(
        language === 'bn'
          ? 'অনুগ্রহ করে সঠিক টাকার পরিমাণ লিখুন।'
          : 'Please enter a valid amount.'
      );
      return;
    }

    if (mode === 'due_payment') {
      if (paymentMethod === 'advance' && numAmount > currentAdvance) {
        setErrorMessage(
          language === 'bn'
            ? `অপর্যাপ্ত অগ্রিম ব্যালেন্স! বর্তমান অগ্রিম জমা আছে ৳${currentAdvance}`
            : `Insufficient advance! Current advance balance is ৳${currentAdvance}`
        );
        return;
      }

      recordSupplierPayment({
        supplierId: selectedSupplierForPayment.id,
        amount: numAmount,
        paymentMethod: paymentMethod as any,
        notes: notes.trim() || undefined,
        date: paymentDate || currentDate,
      });
    } else {
      // mode === 'give_advance'
      recordSupplierAdvance({
        supplierId: selectedSupplierForPayment.id,
        amount: numAmount,
        paymentMethod: (paymentMethod === 'advance' ? 'cash' : paymentMethod) as any,
        notes: notes.trim() || undefined,
        date: paymentDate || currentDate,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center border shadow-inner ${
                mode === 'due_payment'
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
              }`}
            >
              {mode === 'due_payment' ? <Banknote className="w-5 h-5" /> : <Wallet className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {mode === 'due_payment'
                  ? (language === 'bn' ? 'সাপ্লায়ারকে বকেয়া পরিশোধ' : 'Record Due Payment')
                  : (language === 'bn' ? 'সাপ্লায়ারকে অগ্রিম টাকা প্রদান' : 'Pay Advance Money')}
              </h3>
              <p className="text-[11px] text-slate-400">
                {selectedSupplierForPayment.name}{' '}
                {selectedSupplierForPayment.farmName ? `(${selectedSupplierForPayment.farmName})` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={closeSupplierPayment}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-2 bg-slate-950/90 border-b border-slate-800 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('due_payment');
              setPaymentMethod('cash');
              setErrorMessage('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'due_payment'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Banknote className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'বকেয়া পরিশোধ' : 'Pay Due'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('give_advance');
              if (paymentMethod === 'advance') setPaymentMethod('cash');
              setErrorMessage('');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'give_advance'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40 font-extrabold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? '+ অগ্রিম টাকা দিন' : '+ Give Advance'}</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Supplier Balances Status Card */}
          <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950 border border-slate-800">
            <div>
              <span className="text-[10px] text-slate-400 block">
                {language === 'bn' ? 'বর্তমান বকেয়া:' : 'Current Due:'}
              </span>
              <span className="text-base font-bold text-rose-400 font-mono">
                {formatCurrency(currentDue, language)}
              </span>
              {mode === 'due_payment' && numAmount > 0 && (
                <span className="text-[10px] text-slate-500 block">
                  {language === 'bn' ? 'পরিশোধের পর: ' : 'After: '}
                  <strong className="text-emerald-400 font-mono">৳{remainingDueAfter}</strong>
                </span>
              )}
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block">
                {language === 'bn' ? 'বর্তমান অগ্রিম জমা:' : 'Advance Balance:'}
              </span>
              <span className="text-base font-bold text-emerald-400 font-mono">
                {formatCurrency(currentAdvance, language)}
              </span>
              {numAmount > 0 && (
                <span className="text-[10px] text-slate-500 block">
                  {language === 'bn' ? 'পরবর্তী অগ্রিম: ' : 'After: '}
                  <strong className="text-amber-300 font-mono">৳{remainingAdvanceAfter}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {mode === 'due_payment'
                ? (language === 'bn' ? 'পরিশোধের পরিমাণ (৳):' : 'Payment Amount (৳):')
                : (language === 'bn' ? 'অগ্রিম দেওয়ার পরিমাণ (৳):' : 'Advance Amount (৳):')}{' '}
              <span className="text-amber-400">*</span>
            </label>
            <input
              type="number"
              required
              step="any"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setErrorMessage('');
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-lg focus:border-amber-400 focus:outline-none"
            />

            {/* Quick Helper buttons */}
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              {mode === 'due_payment' && currentDue > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(currentDue.toString())}
                  className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold cursor-pointer underline underline-offset-2"
                >
                  + {language === 'bn' ? `পুরো বকেয়া ৳${currentDue} সিলেক্ট` : `Full Due ৳${currentDue}`}
                </button>
              )}

              {mode === 'due_payment' && currentAdvance > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAmount(Math.min(currentDue, currentAdvance).toString());
                    setPaymentMethod('advance');
                  }}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer underline underline-offset-2"
                >
                  ⚡ {language === 'bn' ? `অগ্রিম থেকে ৳${Math.min(currentDue, currentAdvance)} সমন্বয়` : `Adjust ৳${Math.min(currentDue, currentAdvance)} from advance`}
                </button>
              )}
            </div>
          </div>

          {/* Payment Channel */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              {language === 'bn' ? 'লেনদেনের মাধ্যম:' : 'Payment Channel:'}
            </label>
            <div className={`grid ${mode === 'due_payment' && currentAdvance > 0 ? 'grid-cols-4' : 'grid-cols-3'} gap-2`}>
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  paymentMethod === 'cash'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Banknote className="w-4 h-4 text-emerald-400" />
                <span>{language === 'bn' ? 'ক্যাশ' : 'Cash'}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('phonepe')}
                className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  paymentMethod === 'phonepe'
                    ? 'bg-sky-500/20 border-sky-500 text-sky-300 ring-1 ring-sky-400/40'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Smartphone className="w-4 h-4 text-sky-400" />
                <span>{language === 'bn' ? 'PhonePe' : 'PhonePe'}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('bank')}
                className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  paymentMethod === 'bank'
                    ? 'bg-purple-500/20 border-purple-500 text-purple-300 ring-1 ring-purple-400/40'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <CreditCard className="w-4 h-4 text-purple-400" />
                <span>{language === 'bn' ? 'ব্যাংক' : 'Bank'}</span>
              </button>

              {mode === 'due_payment' && currentAdvance > 0 && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('advance')}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    paymentMethod === 'advance'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 ring-1 ring-amber-400/40'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>{language === 'bn' ? 'অগ্রিম কর্তন' : 'Advance'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'তারিখ:' : 'Date:'}
              </label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                {language === 'bn' ? 'মন্তব্য / বিবরণ:' : 'Notes / Reference:'}
              </label>
              <input
                type="text"
                placeholder={mode === 'due_payment' ? 'যেমন: শুক্রবারের বকেয়া পরিশোধ' : 'যেমন: আগামী চালানের অগ্রিম বায়না'}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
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
              onClick={closeSupplierPayment}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className={`flex-[2] py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg cursor-pointer transition-all active:scale-[0.98] ${
                mode === 'due_payment'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/50'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold shadow-amber-950/50'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {mode === 'due_payment'
                  ? (language === 'bn' ? 'বকেয়া পরিশোধ নিশ্চিত করুন' : 'Confirm Payment')
                  : (language === 'bn' ? 'অগ্রিম টাকা প্রদান নিশ্চিত করুন' : 'Confirm Advance')}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
