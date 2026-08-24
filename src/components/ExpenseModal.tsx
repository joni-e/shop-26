import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  Receipt,
  Plus,
  Banknote,
  Smartphone,
  Check,
  Truck,
  Users,
  Snowflake,
  Package,
  Zap,
  Coffee,
  Store,
  Wrench,
  Tag,
  DollarSign,
  Info,
} from 'lucide-react';
import { ExpenseCategory, ExpenseItem } from '../types';
import { EXPENSE_CATEGORIES, formatCurrency } from '../utils/storage';

const QUICK_AMOUNTS = [50, 100, 150, 200, 300, 500, 1000, 2000];

const PRESET_EXPENSES: { title: string; category: ExpenseCategory; defaultAmount?: number }[] = [
  { title: 'বরফ কেনা (Ice)', category: 'ice', defaultAmount: 120 },
  { title: 'মুরগির গাড়ি / ভ্যান ভাড়া', category: 'transport', defaultAmount: 200 },
  { title: 'দোকান কর্মচারী মজুরি', category: 'labor', defaultAmount: 300 },
  { title: 'পলিব্যাগ ও প্যাকিং সামগ্রী', category: 'packaging', defaultAmount: 150 },
  { title: 'চা-নাস্তা ও দোকান খরচ', category: 'food', defaultAmount: 60 },
  { title: 'দোকান বিদ্যুৎ বিল', category: 'electricity', defaultAmount: 500 },
  { title: 'ঝাড়ু / পরিষ্কার সামগ্রী', category: 'maintenance', defaultAmount: 80 },
  { title: 'দোকান ভাড়া বাবদ জমা', category: 'rent', defaultAmount: 1000 },
];

export const ExpenseModal: React.FC = () => {
  const {
    isExpenseModalOpen,
    expenseToEdit,
    closeExpenseModal,
    saveExpense,
    language,
    currentDaySummary,
  } = useShop();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('other');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'phonepe'>('cash');
  const [vendorName, setVendorName] = useState('');
  const [receiptNo, setReceiptNo] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ title?: string; amount?: string }>({});

  useEffect(() => {
    if (expenseToEdit) {
      setTitle(expenseToEdit.title);
      setAmount(expenseToEdit.amount.toString());
      setCategory(expenseToEdit.category);
      setPaymentMethod(expenseToEdit.paymentMethod);
      setVendorName(expenseToEdit.vendorName || '');
      setReceiptNo(expenseToEdit.receiptNo || '');
      setNotes(expenseToEdit.notes || '');
    } else {
      setTitle('');
      setAmount('');
      setCategory('other');
      setPaymentMethod('cash');
      setVendorName('');
      setReceiptNo('');
      setNotes('');
    }
    setErrors({});
  }, [expenseToEdit, isExpenseModalOpen]);

  if (!isExpenseModalOpen) return null;

  const handleApplyPreset = (preset: { title: string; category: ExpenseCategory; defaultAmount?: number }) => {
    setTitle(preset.title);
    setCategory(preset.category);
    if (preset.defaultAmount && (!amount || Number(amount) === 0)) {
      setAmount(preset.defaultAmount.toString());
    }
  };

  const handleQuickAddAmount = (addValue: number) => {
    const current = Number(amount) || 0;
    setAmount((current + addValue).toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { title?: string; amount?: string } = {};

    if (!title.trim()) {
      newErrors.title = language === 'bn' ? 'খরচের বিবরণ লিখুন' : 'Title is required';
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = language === 'bn' ? 'সঠিক টাকার পরিমাণ দিন' : 'Enter valid positive amount';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    saveExpense({
      id: expenseToEdit?.id,
      title: title.trim(),
      amount: parsedAmount,
      category,
      paymentMethod,
      vendorName: vendorName.trim() || undefined,
      receiptNo: receiptNo.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  const getCategoryIcon = (catId: ExpenseCategory) => {
    switch (catId) {
      case 'transport':
        return <Truck className="w-3.5 h-3.5" />;
      case 'labor':
        return <Users className="w-3.5 h-3.5" />;
      case 'ice':
        return <Snowflake className="w-3.5 h-3.5" />;
      case 'packaging':
        return <Package className="w-3.5 h-3.5" />;
      case 'electricity':
        return <Zap className="w-3.5 h-3.5" />;
      case 'food':
        return <Coffee className="w-3.5 h-3.5" />;
      case 'rent':
        return <Store className="w-3.5 h-3.5" />;
      case 'maintenance':
        return <Wrench className="w-3.5 h-3.5" />;
      default:
        return <Receipt className="w-3.5 h-3.5" />;
    }
  };

  const currentParsedAmount = parseFloat(amount) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="daily-expense-entry-modal"
        className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>
                  {expenseToEdit
                    ? language === 'bn'
                      ? 'খরচ সম্পাদন করুন'
                      : 'Edit Expense'
                    : language === 'bn'
                    ? 'নতুন দৈনিক খরচ যুক্ত করুন'
                    : 'Track Daily Expense'}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'দোকানের বিদ্যুৎ, পরিবহন, বরফ বা লেবার খরচ হিসাব'
                  : 'Record operational cost with payment source'}
              </p>
            </div>
          </div>

          <button
            id="close-expense-modal-btn"
            onClick={closeExpenseModal}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Quick Presets */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'bn' ? 'দ্রুত খরচের প্রিসেট সিলেক্ট করুন:' : 'Quick Expense Presets:'}</span>
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-950/50 rounded-2xl border border-slate-800">
              {PRESET_EXPENSES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-all cursor-pointer active:scale-95 flex items-center gap-1 ${
                    title === preset.title
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <span>{preset.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title / Description */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              {language === 'bn' ? 'খরচের বিবরণ / নাম *' : 'Expense Title / Description *'}
            </label>
            <input
              id="expense-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder={language === 'bn' ? 'যেমন: সকালের বরফ কেনা, ভ্যান ভাড়া...' : 'e.g. Morning ice purchase, shop electricity...'}
              className={`w-full px-4 py-2.5 rounded-2xl bg-slate-950 border text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all ${
                errors.title ? 'border-rose-500/80 bg-rose-950/10' : 'border-slate-800'
              }`}
              autoFocus
            />
            {errors.title && <p className="text-xs text-rose-400 mt-1">{errors.title}</p>}
          </div>

          {/* Amount & Quick Chips */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'bn' ? 'টাকার পরিমাণ (Amount ৳) *' : 'Amount (৳) *'}</span>
              </label>
              {currentParsedAmount > 0 && (
                <span className="text-xs font-mono font-bold text-amber-400">
                  {formatCurrency(currentParsedAmount, language)}
                </span>
              )}
            </div>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-amber-400">
                ৳
              </span>
              <input
                id="expense-amount-input"
                type="number"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                }}
                placeholder="0"
                className={`w-full pl-9 pr-4 py-3 rounded-2xl bg-slate-950 border text-white font-mono text-lg font-bold placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all ${
                  errors.amount ? 'border-rose-500/80 bg-rose-950/10' : 'border-slate-800'
                }`}
              />
            </div>
            {errors.amount && <p className="text-xs text-rose-400 mt-1">{errors.amount}</p>}

            {/* Quick Amount Pills */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAddAmount(val)}
                  className="px-2.5 py-1 rounded-xl text-xs font-mono font-semibold bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all active:scale-95 cursor-pointer"
                >
                  +{val}৳
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount('')}
                className="px-2 py-1 rounded-xl text-[11px] text-slate-500 hover:text-slate-300 ml-auto cursor-pointer"
              >
                {language === 'bn' ? 'মুছুন' : 'Clear'}
              </button>
            </div>
          </div>

          {/* Payment Method / Source */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-2 block">
              {language === 'bn' ? 'টাকা পরিশোধের উৎস (Payment Source) *' : 'Paid From / Source *'}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                id="expense-pay-cash-btn"
                onClick={() => setPaymentMethod('cash')}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border transition-all cursor-pointer ${
                  paymentMethod === 'cash'
                    ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500/20'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  paymentMethod === 'cash' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                }`}>
                  <Banknote className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">{language === 'bn' ? 'নগদ ক্যাশ ড্রয়ার' : 'Cash Drawer'}</div>
                  <div className="text-[10px] text-slate-400">ক্যাশ ইন হ্যান্ড থেকে কর্তন</div>
                </div>
              </button>

              <button
                type="button"
                id="expense-pay-phonepe-btn"
                onClick={() => setPaymentMethod('phonepe')}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border transition-all cursor-pointer ${
                  paymentMethod === 'phonepe'
                    ? 'bg-sky-950/40 border-sky-500 text-sky-300 ring-2 ring-sky-500/20'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  paymentMethod === 'phonepe' ? 'bg-sky-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                }`}>
                  <Smartphone className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">PhonePe / UPI</div>
                  <div className="text-[10px] text-slate-400">অনলাইন অ্যাকাউন্ট থেকে</div>
                </div>
              </button>
            </div>
          </div>

          {/* Expense Category Grid */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-2 block">
              {language === 'bn' ? 'খরচের ক্যাটাগরি (Category)' : 'Category'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXPENSE_CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-sm'
                        : 'bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span className={isSelected ? 'text-amber-400' : 'text-slate-400'}>
                      {getCategoryIcon(cat.id)}
                    </span>
                    <span className="truncate">{language === 'bn' ? cat.nameBn : cat.nameEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Vendor / Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                {language === 'bn' ? 'দোকানদার / প্রাপকের নাম' : 'Vendor / Paid To'}
              </label>
              <input
                type="text"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder={language === 'bn' ? 'যেমন: রহিম বরফ মিল' : 'e.g. Ice factory'}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                {language === 'bn' ? 'রসিদ / মেমো নম্বর' : 'Receipt / Voucher No'}
              </label>
              <input
                type="text"
                value={receiptNo}
                onChange={(e) => setReceiptNo(e.target.value)}
                placeholder={language === 'bn' ? 'মেমো / ভাউচার নং' : 'Voucher #'}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              {language === 'bn' ? 'অতিরিক্ত মন্তব্য / নোট' : 'Additional Notes'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={language === 'bn' ? 'প্রয়োজনীয় কোনো নোট...' : 'Any remarks...'}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          {/* Impact preview */}
          {currentParsedAmount > 0 && (
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'bn' ? 'হিসাবে প্রভাব:' : 'Impact:'}</span>
              </span>
              <span className="font-semibold text-rose-300">
                -{formatCurrency(currentParsedAmount, language)} ({paymentMethod === 'cash' ? 'ক্যাশ ড্রয়ার' : 'PhonePe'})
              </span>
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={closeExpenseModal}
              className="flex-1 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>

            <button
              id="save-expense-btn"
              type="submit"
              className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950/50 transition-all active:scale-95 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>
                {expenseToEdit
                  ? language === 'bn'
                    ? 'আপডেট করুন'
                    : 'Update Expense'
                  : language === 'bn'
                  ? 'খরচ সংরক্ষণ করুন'
                  : 'Save Expense'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
