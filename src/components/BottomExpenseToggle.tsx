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
      className="fixed bottom-20 right-3 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2 pointer-events-auto select-none"
    >
      {/* Expanded Quick Speed Dial Menu */}
      {isExpanded && (
        <div className="mb-2 p-3 bg-slate-900/95 border border-amber-500/30 rounded-3xl shadow-2xl backdrop-blur-xl w-64 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <Receipt className="w-4 h-4" />
              <span>{language === 'bn' ? 'দৈনিক খরচ ট্র্যাকার' : 'Daily Expense Hub'}</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-mono font-semibold">
              {expenseCount} {language === 'bn' ? 'টি এন্ট্রি' : 'entries'}
            </span>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 mb-2.5">
            <div className="text-[10px] text-slate-400 font-medium">
              {language === 'bn' ? 'আজকের মোট খরচ (Total)' : "Today's Total Expense"}
            </div>
            <div className="text-base font-extrabold text-amber-400 font-mono flex items-baseline gap-1 mt-0.5">
              <span>{formatCurrency(totalExpense, language)}</span>
              <span className="text-[10px] text-slate-500 font-sans font-normal">
                (ক্যাশ: {formatCurrency(currentDaySummary.cashExpenses, language)})
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              id="speed-dial-add-expense-btn"
              onClick={() => {
                setIsExpanded(false);
                openAddExpense();
              }}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{language === 'bn' ? '+ নতুন খরচ যুক্ত করুন' : '+ Add New Expense'}</span>
            </button>

            <button
              id="speed-dial-view-expenses-btn"
              onClick={handleOpenExpensesSection}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs flex items-center justify-between border border-slate-700/60 transition-all cursor-pointer"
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

      {/* Main Bottom-Right Floating Toggle Button */}
      <div className="flex items-center gap-2">
        {/* Quick Preview Tag on Desktop / Hover */}
        <div
          onClick={handleOpenExpensesSection}
          className="hidden md:flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-lg text-xs backdrop-blur-md cursor-pointer hover:border-amber-500/50 transition-all"
        >
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-slate-300 font-medium">{language === 'bn' ? 'আজকের খরচ:' : 'Today:'}</span>
          <span className="text-amber-400 font-bold font-mono">
            {formatCurrency(totalExpense, language)}
          </span>
        </div>

        {/* Floating Action Button */}
        <button
          id="bottom-right-expense-toggle-btn"
          onClick={() => setIsExpanded(!isExpanded)}
          title={language === 'bn' ? 'দৈনিক খরচ ট্র্যাকিং মেনু' : 'Daily Expense Hub'}
          className={`relative group flex items-center justify-center p-3.5 rounded-2xl shadow-2xl transition-all duration-300 active:scale-95 cursor-pointer border ${
            isExpanded
              ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-amber-500/30 rotate-45'
              : 'bg-gradient-to-br from-slate-900 to-slate-950 text-amber-400 border-amber-500/40 hover:border-amber-400 hover:shadow-amber-500/20 shadow-xl ring-2 ring-amber-500/20'
          }`}
        >
          <Receipt className={`w-6 h-6 transition-transform duration-300 ${isExpanded ? 'rotate-[-45deg]' : 'group-hover:scale-110'}`} />

          {/* Expense Counter Badge */}
          {expenseCount > 0 && !isExpanded && (
            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black font-mono flex items-center justify-center shadow-lg border border-slate-900 animate-in zoom-in">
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
