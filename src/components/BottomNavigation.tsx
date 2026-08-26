import React from 'react';
import { useShop } from '../context/ShopContext';
import {
  Calendar,
  Layers,
  Building2,
  BarChart3,
  History,
  Plus,
} from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const { activeTab, setActiveTab, openQuickSale, language, suppliers } = useShop();

  // Calculate if any supplier has due
  const hasDueSuppliers = suppliers.some((s) => (s.currentDueToSupplier || 0) > 0);

  const navItems = [
    {
      id: 'daily' as const,
      labelBn: 'দৈনিক হিসাব',
      labelEn: 'Daily POS',
      icon: Calendar,
    },
    {
      id: 'inventory' as const,
      labelBn: 'স্টক ও দর',
      labelEn: 'Stock Rates',
      icon: Layers,
    },
    {
      id: 'suppliers' as const,
      labelBn: 'সাপ্লায়ার',
      labelEn: 'Suppliers',
      icon: Building2,
      badge: hasDueSuppliers,
    },
    {
      id: 'dashboard' as const,
      labelBn: 'লাভ-ক্ষতি',
      labelEn: 'Analytics',
      icon: BarChart3,
    },
    {
      id: 'history' as const,
      labelBn: 'খতিয়ান',
      labelEn: 'History',
      icon: History,
    },
  ];

  return (
    <nav
      id="bottom-navigation-bar"
      className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/90 shadow-2xl py-1 px-2 max-w-7xl mx-auto"
    >
      <div className="flex items-center justify-between relative max-w-lg mx-auto">
        {navItems.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`bottom-nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all cursor-pointer ${
                isActive ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] tracking-tight">{language === 'bn' ? item.labelBn : item.labelEn}</span>
            </button>
          );
        })}

        {/* Center Floating Quick Sale Toggle Button */}
        <div className="relative -top-4 flex flex-col items-center">
          <button
            id="center-floating-sale-btn"
            onClick={() => openQuickSale()}
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-950/60 ring-4 ring-slate-950 transition-transform active:scale-90 cursor-pointer"
            title="Open Quick Sale Entry"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
          </button>
          <span className="text-[9px] font-bold text-amber-400 mt-0.5">
            {language === 'bn' ? 'বিক্রয়' : 'Sell'}
          </span>
        </div>

        {navItems.slice(2).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`bottom-nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all cursor-pointer ${
                isActive ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.badge && !isActive && (
                <span className="absolute top-0 right-2 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-950 animate-pulse" />
              )}
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] tracking-tight">{language === 'bn' ? item.labelBn : item.labelEn}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
