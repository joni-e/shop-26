import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { StockCard } from './StockCard';
import { Layers, Sparkles, TrendingUp, RotateCcw, Plus, Check, ShieldCheck, Edit3, SlidersHorizontal, BellRing, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatWeight } from '../utils/storage';

export const InventoryRatesView: React.FC = () => {
  const {
    currentDaySummary,
    currentDayRecord,
    openRestock,
    openReturn,
    updateDayStockConfig,
    language,
    openSafetyThresholdModal,
    hasLowStockAlert,
    lowStockAlerts,
  } = useShop();

  return (
    <div className="space-y-6 pb-24">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>{language === 'bn' ? 'স্টক, দর ও সমন্বয় ব্যবস্থাপনা' : 'Stock & Rate Management'}</span>
          </h2>
          <p className="text-xs text-slate-400">
            {language === 'bn' ? 'দৈনিক ক্রয়-বিক্রয় দর নির্ধারণ ও অবশিষ্ট মাল পর্যবেক্ষণ' : 'Manage daily rates, restocks, and returns'}
          </p>
        </div>

        <button
          id="inventory-safety-threshold-btn"
          onClick={openSafetyThresholdModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
          <span>{language === 'bn' ? 'সেফটি স্টক লিমিট কনফিগার' : 'Configure Safety Limits'}</span>
        </button>
      </div>

      {/* Stock Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StockCard summary={currentDaySummary.stocks.local_chicken} />
        <StockCard summary={currentDaySummary.stocks.white_chicken} />
      </div>

      {/* Policy & System Overview */}
      <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>{language === 'bn' ? 'স্টক ও রিটার্ন পলিসি নিয়মাবলী:' : 'Stock & Return Policy Rules:'}</span>
        </h3>
        <ul className="text-xs text-slate-300 space-y-2 list-disc pl-5">
          <li>
            <strong className="text-amber-400">{language === 'bn' ? 'লোকাল মুরগি (Local chicken):' : 'Local Chicken:'}</strong> {language === 'bn' ? 'দেশি মুরগি প্রতিদিনের প্রারম্ভিক ওজন, নতুন চালান ও বিক্রির পর অবশিষ্ট স্বয়ংক্রিয়ভাবে আপডেট হয়।' : 'Real-time stock tracking with daily rate customization.'}
          </li>
          <li>
            <strong className="text-sky-400">{language === 'bn' ? 'সাদা মুরগি (White chicken):' : 'White Chicken:'}</strong> {language === 'bn' ? 'ব্রয়লার মুরগির ফেরত এন্ট্রি করলে মোট ফোন পে (PhonePe) ব্যালেন্স থেকে সমপরিমাণ টাকা স্বয়ংক্রিয়ভাবে কর্তন হয়ে নেট ব্যালেন্স প্রদর্শিত হয়।' : 'Returns deduct payment amount directly from PhonePe total balance.'}
          </li>
          <li>
            <strong className="text-emerald-400">{language === 'bn' ? 'স্বয়ংক্রিয় হিসাব:' : 'Auto Calculations:'}</strong> {language === 'bn' ? 'ওজন এবং রেট অনুযায়ী মূল্য সরাসরি গণনা হয় এবং কোনো ভুল এড়াতে মূল্য ফিল্ডটি লক থাকে।' : 'Total amount is calculated in real time (Weight × Price) with non-editable protection.'}
          </li>
        </ul>
      </div>
    </div>
  );
};
