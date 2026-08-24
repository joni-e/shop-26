import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  Banknote,
  Smartphone,
  CheckCircle,
  User,
  Phone,
  Calendar,
  Sparkles,
  ArrowRight,
  Receipt,
  FileText,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { formatCurrency, formatDateDisplay, getTodayDateString } from '../utils/storage';
import { ClientProfile } from '../types';

export const DueCollectionModal: React.FC = () => {
  const {
    isCollectDueOpen,
    closeCollectDue,
    selectedClientForDue,
    clients,
    recordDuePayment,
    currentDate,
    language,
  } = useShop();

  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [collectionAmount, setCollectionAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'phonepe'>('cash');
  const [paymentDate, setPaymentDate] = useState<string>(getTodayDateString());
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Pre-fill on open or change
  useEffect(() => {
    if (isCollectDueOpen) {
      if (selectedClientForDue) {
        setSelectedClientId(selectedClientForDue.id);
        // Default to full due amount or empty
        setCollectionAmount(selectedClientForDue.totalDue ? String(selectedClientForDue.totalDue) : '');
      } else {
        // Find first client with due if any
        const clientWithDue = clients.find((c) => (c.totalDue || 0) > 0);
        if (clientWithDue) {
          setSelectedClientId(clientWithDue.id);
          setCollectionAmount(String(clientWithDue.totalDue));
        } else if (clients.length > 0) {
          setSelectedClientId(clients[0].id);
          setCollectionAmount('');
        }
      }
      setPaymentDate(currentDate || getTodayDateString());
      setPaymentMethod('cash');
      setNotes('');
      setErrorMsg('');
    }
  }, [isCollectDueOpen, selectedClientForDue, clients, currentDate]);

  if (!isCollectDueOpen) return null;

  const currentClient: ClientProfile | undefined = clients.find((c) => c.id === selectedClientId);
  const currentDue = currentClient ? currentClient.totalDue || 0 : 0;
  const numAmount = parseFloat(collectionAmount) || 0;
  const remainingDue = Math.max(0, currentDue - numAmount);
  const isOverpaying = numAmount > currentDue && currentDue > 0;

  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
    const target = clients.find((c) => c.id === clientId);
    if (target && (target.totalDue || 0) > 0) {
      setCollectionAmount(String(target.totalDue));
    } else {
      setCollectionAmount('');
    }
    setErrorMsg('');
  };

  const handlePresetAmount = (amt: number) => {
    setCollectionAmount(String(amt));
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedClientId) {
      setErrorMsg(language === 'bn' ? 'অনুগ্রহ করে গ্রাহক নির্বাচন করুন' : 'Please select a client');
      return;
    }

    if (numAmount <= 0) {
      setErrorMsg(language === 'bn' ? 'সঠিক জমার পরিমাণ লিখুন' : 'Please enter a valid payment amount');
      return;
    }

    // Trigger celebratory confetti on collection!
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });

    recordDuePayment({
      clientId: selectedClientId,
      amount: numAmount,
      paymentMethod,
      notes: notes.trim() || undefined,
      date: paymentDate,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="due-collection-modal"
        className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-amber-950/30">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>{language === 'bn' ? 'বাকি টাকা জমা এন্ট্রি' : 'Due Amount Collection'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {language === 'bn' ? 'আদায় ভাউচার' : 'Voucher'}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'গ্রাহকের পূর্ববর্তী বাকি থেকে অর্থ সংগ্রহ করুন'
                  : 'Collect outstanding due balance from client'}
              </p>
            </div>
          </div>

          <button
            id="close-due-collection-btn"
            onClick={closeCollectDue}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Client Selector Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-400" />
                {language === 'bn' ? 'গ্রাহক নির্বাচন করুন:' : 'Select Client:'}
              </span>
              <span className="text-[11px] text-slate-400">
                {clients.length} {language === 'bn' ? 'জন সংরক্ষিত' : 'saved'}
              </span>
            </label>
            <select
              id="due-client-select"
              value={selectedClientId}
              onChange={(e) => handleSelectClient(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white font-medium focus:border-emerald-400 focus:outline-none cursor-pointer"
            >
              <option value="" disabled>
                -- {language === 'bn' ? 'গ্রাহক বাছাই করুন' : 'Choose client'} --
              </option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.phone ? `(${c.phone})` : ''} -{' '}
                  {(c.totalDue || 0) > 0 ? `বাকি: ৳${c.totalDue}` : 'বাকি নেই'}
                </option>
              ))}
            </select>
          </div>

          {/* Selected Client Balance Card */}
          {currentClient && (
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>{currentClient.name}</span>
                  </h4>
                  {currentClient.phone && (
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-slate-500" />
                      <span>{currentClient.phone}</span>
                    </div>
                  )}
                  {currentClient.address && (
                    <div className="text-[11px] text-slate-500 mt-0.5">{currentClient.address}</div>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block font-medium">
                    {language === 'bn' ? 'বর্তমান বকেয়া' : 'Current Due'}
                  </span>
                  <span
                    className={`text-base font-extrabold font-mono ${
                      currentDue > 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {formatCurrency(currentDue, language)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Amount to Collect Input & Presets */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Banknote className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === 'bn' ? 'জমার পরিমাণ (৳):' : 'Amount to Collect (৳):'}</span>
              <span className="text-rose-400 font-bold">*</span>
            </label>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-emerald-400">
                ৳
              </span>
              <input
                id="due-collection-amount-input"
                type="number"
                step="any"
                min="1"
                value={collectionAmount}
                onChange={(e) => {
                  setCollectionAmount(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="যেমন: 500"
                className="w-full pl-9 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-lg font-bold text-white focus:border-emerald-400 focus:outline-none"
                autoFocus
              />
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {currentDue > 0 && (
                <button
                  type="button"
                  id="pay-full-due-chip"
                  onClick={() => handlePresetAmount(currentDue)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-rose-400" />
                  <span>
                    {language === 'bn' ? 'সম্পূর্ণ বাকি পরিশোধ' : 'Pay Full'} ({formatCurrency(currentDue)})
                  </span>
                </button>
              )}

              {[100, 200, 500, 1000, 2000].map((amt) => {
                if (amt > currentDue && currentDue > 0 && amt !== 100) return null;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handlePresetAmount(amt)}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/60 transition-all cursor-pointer"
                  >
                    ৳{amt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Live Balance Preview */}
          {numAmount > 0 && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/30 via-slate-950 to-slate-900 border border-emerald-500/30 space-y-1.5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{language === 'bn' ? 'পূর্বের বাকি:' : 'Previous Due:'}</span>
                <span className="font-bold text-slate-300 font-mono">{formatCurrency(currentDue)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-semibold">
                  {language === 'bn' ? 'আজকের জমা:' : 'Amount Received:'}
                </span>
                <span className="font-bold text-emerald-400 font-mono">-{formatCurrency(numAmount)}</span>
              </div>
              <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between text-xs sm:text-sm">
                <span className="font-bold text-white">
                  {language === 'bn' ? 'নতুন বকেয়া থাকবে:' : 'Remaining Due Balance:'}
                </span>
                <span
                  className={`font-extrabold font-mono ${
                    remainingDue === 0 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {remainingDue === 0 ? '৳০ (সম্পূর্ণ পরিশোধ)' : formatCurrency(remainingDue)}
                </span>
              </div>
            </div>
          )}

          {/* Payment Method Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              {language === 'bn' ? 'পেমেন্ট মাধ্যম (Payment Method):' : 'Payment Method:'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="due-pay-cash-btn"
                onClick={() => setPaymentMethod('cash')}
                className={`flex items-center justify-center gap-2 p-3 rounded-2xl border font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  paymentMethod === 'cash'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/30'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span>{language === 'bn' ? 'নগদ ক্যাশ (Cash)' : 'Cash (নগদ)'}</span>
              </button>

              <button
                type="button"
                id="due-pay-phonepe-btn"
                onClick={() => setPaymentMethod('phonepe')}
                className={`flex items-center justify-center gap-2 p-3 rounded-2xl border font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  paymentMethod === 'phonepe'
                    ? 'bg-sky-500/20 border-sky-500 text-sky-300 shadow-md shadow-sky-950/40 ring-1 ring-sky-500/30'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>{language === 'bn' ? 'ফোন পে (PhonePe)' : 'PhonePe (ফোন পে)'}</span>
              </button>
            </div>
          </div>

          {/* Date & Optional Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{language === 'bn' ? 'জমার তারিখ:' : 'Collection Date:'}</span>
              </label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1 mb-1">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>{language === 'bn' ? 'মন্তব্য / বিবরণ:' : 'Notes / Reference:'}</span>
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={language === 'bn' ? 'যেমন: নগদ টাকা শোধ' : 'e.g. Cleared hotel dues'}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-3">
            <button
              id="confirm-due-collection-btn"
              type="submit"
              disabled={numAmount <= 0}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-950/60 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-5 h-5" />
              <span>
                {language === 'bn' ? 'বাকি জমা নিশ্চিত করুন' : 'Confirm Collection'}{' '}
                {numAmount > 0 && `(${formatCurrency(numAmount)})`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
