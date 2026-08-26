import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, History, Sparkles, Layers, Building2, BarChart3 } from 'lucide-react';
import { formatDateDisplay, getTodayDateString, formatCurrency, formatWeight } from '../utils/storage';

export const DateNavigator: React.FC = () => {
  const {
    currentDate,
    setCurrentDate,
    availableDates,
    currentDaySummary,
    language,
    activeTab,
    setActiveTab,
    suppliers,
  } = useShop();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDateInput, setCustomDateInput] = useState(currentDate);

  const todayStr = getTodayDateString();
  const isToday = currentDate === todayStr;

  const hasDueSuppliers = suppliers.some((s) => (s.currentDueToSupplier || 0) > 0);

  const navigateDays = (offset: number) => {
    const [year, month, day] = currentDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    dateObj.setDate(dateObj.getDate() + offset);
    const newDateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
    setCurrentDate(newDateStr);
    setCustomDateInput(newDateStr);
  };

  const handleApplyCustomDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (customDateInput) {
      setCurrentDate(customDateInput);
      setShowDatePicker(false);
    }
  };

  const navTabs = [
    {
      id: 'daily' as const,
      labelBn: 'আজকের হিসাব',
      labelEn: 'Daily POS',
      icon: CalendarIcon,
    },
    {
      id: 'inventory' as const,
      labelBn: 'স্টক ও দর',
      labelEn: 'Stock Rates',
      icon: Layers,
    },
    {
      id: 'suppliers' as const,
      labelBn: 'সাপ্লায়ার ও মহাজন',
      labelEn: 'Suppliers & Vendors',
      icon: Building2,
      badge: hasDueSuppliers,
    },
    {
      id: 'dashboard' as const,
      labelBn: 'লাভ-ক্ষতি ও এনালিটিক্স',
      labelEn: 'Analytics',
      icon: BarChart3,
    },
    {
      id: 'history' as const,
      labelBn: 'পূর্ববর্তী খতিয়ান',
      labelEn: 'History',
      icon: History,
    },
  ];

  return (
    <section className="w-full bg-slate-900/90 border-b border-slate-800/80 backdrop-blur-md px-3 py-2 sm:py-2.5 transition-all">
      <div className="max-w-7xl mx-auto space-y-2.5">
        {/* Top View Selector Tabs */}
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-0.5 scrollbar-none">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-switcher-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-md shadow-amber-950/40 scale-[1.02]'
                    : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 font-medium'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-950 stroke-[2.5]' : 'text-amber-400'}`} />
                <span>{language === 'bn' ? tab.labelBn : tab.labelEn}</span>
                {tab.badge && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-rose-400 ring-2 ring-slate-900 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Date Selector Navigation & Summary Stats */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Date Selector Navigation */}
          <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto justify-between sm:justify-start">
            <button
              id="prev-date-btn"
              onClick={() => navigateDays(-1)}
              className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all active:scale-95 cursor-pointer shadow-sm"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Date Picker Trigger Button */}
            <div className="relative">
              <button
                id="date-picker-trigger-btn"
                onClick={() => {
                  setCustomDateInput(currentDate);
                  setShowDatePicker(!showDatePicker);
                }}
                className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-amber-500/30 text-white font-semibold text-xs sm:text-sm shadow-inner transition-all group cursor-pointer"
              >
                <CalendarIcon className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                <span>{formatDateDisplay(currentDate, language)}</span>
                {isToday && (
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                    {language === 'bn' ? 'আজ' : 'Today'}
                  </span>
                )}
              </button>

              {/* Date Picker Modal Dropdown */}
              {showDatePicker && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDatePicker(false)}
                  />
                  <div
                    id="date-picker-popup"
                    className="absolute left-0 sm:left-auto sm:right-auto mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5 text-amber-400" />
                        {language === 'bn' ? 'তারিখ নির্বাচন করুন' : 'Select Specific Date'}
                      </span>
                      <button
                        onClick={() => setShowDatePicker(false)}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        ✕
                      </button>
                    </div>

                    <form onSubmit={handleApplyCustomDate} className="space-y-3 my-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          {language === 'bn' ? 'ক্যালেন্ডার থেকে তারিখ দিন:' : 'Pick Date:'}
                        </label>
                        <input
                          id="custom-date-picker-input"
                          type="date"
                          value={customDateInput}
                          onChange={(e) => setCustomDateInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-400"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                      >
                        {language === 'bn' ? 'এই দিনের হিসাব খুলুন' : 'Open Day Details'}
                      </button>
                    </form>

                    <div className="pt-2 border-t border-slate-800">
                      <span className="text-[11px] font-semibold text-slate-400 block mb-2">
                        {language === 'bn' ? 'পূর্বে সংরক্ষিত দিনসমূহ:' : 'Previously Saved Days:'}
                      </span>
                      <div className="max-h-36 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                        {availableDates.map((d) => (
                          <button
                            key={d}
                            onClick={() => {
                              setCurrentDate(d);
                              setShowDatePicker(false);
                            }}
                            className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors ${
                              d === currentDate
                                ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/40'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span>{formatDateDisplay(d, language)}</span>
                            {d === todayStr && (
                              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">
                                {language === 'bn' ? 'আজ' : 'Today'}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              id="next-date-btn"
              onClick={() => navigateDays(1)}
              className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all active:scale-95 cursor-pointer shadow-sm"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isToday && (
              <button
                id="jump-today-btn"
                onClick={() => setCurrentDate(todayStr)}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-semibold transition-all active:scale-95 cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>{language === 'bn' ? 'আজকে যান' : 'Today'}</span>
              </button>
            )}
          </div>

          {/* Selected Date Summary Stats Pill */}
          <div className="flex items-center gap-3 text-xs w-full sm:w-auto justify-end">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <span className="text-slate-400">{language === 'bn' ? 'মোট বিক্রয়:' : 'Total Sales:'}</span>
              <span className="text-amber-400 font-bold">
                {formatCurrency(currentDaySummary.totalRevenue, language)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <span className="text-slate-400">{language === 'bn' ? 'ওজন:' : 'Weight:'}</span>
              <span className="text-slate-200 font-semibold">
                {formatWeight(currentDaySummary.totalWeightSoldKg)}
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <span className="text-slate-400">{language === 'bn' ? 'লাভ:' : 'Profit:'}</span>
              <span className="text-emerald-400 font-bold">
                {formatCurrency(currentDaySummary.grossProfit, language)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
