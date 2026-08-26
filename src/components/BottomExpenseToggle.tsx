import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Receipt,
  Plus,
  ArrowUpRight,
  TrendingDown,
  Sparkles,
  ChevronUp,
} from 'lucide-react';
import { formatCurrency } from '../utils/storage';

export const BottomExpenseToggle: React.FC = () => {
  const {
    openAddExpense,
    currentDaySummary,
    language,
    activeTab,
    setActiveTab,
  } = useShop();

  const [isExpanded, setIsExpanded] = useState(false);

  const totalExpense = currentDaySummary.totalExpenses || 0;
  const expenseCount = currentDaySummary.expenseCount || 0;

  const handleOpenExpensesSection = () => {
    setActiveTab('daily');
    // We will ensure DailyDetailsView activates the 'expenses' sub-tab
    window.dispatchEvent(new CustomEvent('switch-daily-subtab', { detail: 'expenses' }));
    setIsExpanded(false);
  };

  return (
    <div
      id="bottom-right-expense-toggle-container"
      className="fixed right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col items-end gap-2 pointer-events-auto select-none"
    >
      {/* Expanded Quick Speed Dial Menu */}
      {isExpanded && (
        <div className="mb-2 p-3.5 bg-slate-950/90 border border-amber-500/40 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl w-64 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-400">
              <Receipt className="w-4 h-4" />
              <span>{language === 'bn' ? 'দৈনিক খরচ ট্র্যাকার' : 'Daily Expense Hub'}</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold border border-amber-500/30">
              {expenseCount} {language === 'bn' ? 'টি এন্ট্রি' : 'entries'}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/90 border border-white/10 mb-2.5">
            <div className="text-[10px] text-slate-400 font-medium">
              {language === 'bn' ? 'আজকের মোট খরচ (Total)' : "Today's Total Expense"}
            </div>
            <div className="text-base font-extrabold text-amber-400 font-mono flex items-baseline gap-1 mt-0.5">
              <span>{formatCurrency(totalExpense, language)}</span>
              <span className="text-[10px] text-slate-400 font-sans font-normal">
                (ক্যাশ: {formatCurrency(currentDaySummary.cashExpenses, language)})
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              id="speed-dial-add-expense-btn"
              onClick={() => {
                setIsExpanded(false);
                openAddExpense();
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-950/40 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{language === 'bn' ? '+ নতুন খরচ যুক্ত করুন' : '+ Add New Expense'}</span>
            </button>

            <button
              id="speed-dial-view-expenses-btn"
              onClick={handleOpenExpensesSection}
              className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-semibold text-xs flex items-center justify-between border border-white/10 transition-all cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'bn' ? 'দৈনিক খরচ হিসাব তালিকা' : 'View Expense Section'}</span>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      )}

      {/* Main Right-Middle Floating Toggle Button */}
      <div className="flex items-center gap-2">
        {/* Quick Preview Tag on Desktop / Hover */}
        <div
          onClick={handleOpenExpensesSection}
          className="hidden md:flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-950/85 border border-white/15 shadow-xl text-xs backdrop-blur-xl cursor-pointer hover:border-amber-400/50 transition-all"
        >
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-slate-300 font-medium">{language === 'bn' ? 'খরচ:' : 'Expense:'}</span>
          <span className="text-amber-400 font-bold font-mono">
            {formatCurrency(totalExpense, language)}
          </span>
        </div>

        {/* Floating Action Button */}
        <button
          id="right-middle-expense-toggle-btn"
          onClick={() => setIsExpanded(!isExpanded)}
          title={language === 'bn' ? 'দৈনিক খরচ হাব মেনু (Daily Expense Hub)' : 'Daily Expense Hub'}
          className={`relative group flex items-center justify-center p-3.5 rounded-2xl shadow-2xl transition-all duration-300 active:scale-95 cursor-pointer border ${
            isExpanded
              ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-amber-500/30 rotate-45'
              : 'bg-slate-950/90 text-amber-400 border-amber-500/40 hover:border-amber-400 hover:shadow-amber-500/25 shadow-xl ring-2 ring-amber-500/20 backdrop-blur-xl'
          }`}
        >
          <Receipt className={`w-6 h-6 transition-transform duration-300 ${isExpanded ? 'rotate-[-45deg]' : 'group-hover:scale-110'}`} />

          {/* Expense Counter Badge */}
          {expenseCount > 0 && !isExpanded && (
            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-[10px] font-black font-mono flex items-center justify-center shadow-lg border border-slate-950 animate-in zoom-in">
              {expenseCount}
            </span>
          )}

          {/* Glowing ring animation */}
          <span className="absolute inset-0 rounded-2xl bg-amber-400/10 pointer-events-none group-hover:bg-amber-400/20 transition-all" />
        </button>
      </div>
    </div>
  );
};
