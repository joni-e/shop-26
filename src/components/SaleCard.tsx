import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { SaleItem } from '../types';
import {
  Banknote,
  Smartphone,
  Trash2,
  Edit,
  Clock,
  Sparkles,
  Layers,
  Receipt,
  User,
  Phone,
  MapPin,
  Tag,
  BookOpen,
} from 'lucide-react';
import { formatCurrency, formatWeight } from '../utils/storage';

interface SaleCardProps {
  sale: SaleItem;
}

export const SaleCard: React.FC<SaleCardProps> = ({ sale }) => {
  const { openEditSale, deleteSale, openReceipt, language } = useShop();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isLocal = sale.productId === 'local_chicken';
  const timeFormatted = new Date(sale.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <>
      <div
        id={`sale-card-${sale.id}`}
        className="group relative overflow-hidden rounded-2xl bg-slate-900/90 border border-slate-800/90 hover:border-slate-700/80 p-4 transition-all duration-200 shadow-md hover:shadow-xl flex flex-col justify-between gap-3"
      >
        {/* Top Header Row: Product Badge, Time, and Actions */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 ${
                isLocal
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              }`}
            >
              {isLocal ? <Sparkles className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white tracking-tight">
                  {language === 'bn' ? sale.productNameBn : sale.productNameEn}
                </h4>
                <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {timeFormatted}
                </span>
              </div>

              {sale.customerName ? (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-amber-300 font-medium mt-0.5">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3 text-amber-400" />
                    <span>{sale.customerName}</span>
                  </div>
                  {sale.customerPhone && (
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Phone className="w-2.5 h-2.5 text-slate-500" />
                      <span>{sale.customerPhone}</span>
                    </div>
                  )}
                  {sale.customerAddress && (
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 truncate max-w-[140px]">
                      <MapPin className="w-2.5 h-2.5" />
                      <span>{sale.customerAddress}</span>
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-[11px] text-slate-500">
                  {language === 'bn' ? 'খুচরা ক্রেতা' : 'Retail Customer'}
                </span>
              )}
            </div>
          </div>

          {/* Quick Edit, Print Receipt, & Delete Controls */}
          <div className="flex items-center gap-1">
            <button
              id={`print-receipt-btn-${sale.id}`}
              onClick={() => openReceipt(sale)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
              title="Print Receipt Slip"
            >
              <Receipt className="w-3.5 h-3.5" />
            </button>

            <button
              id={`edit-sale-btn-${sale.id}`}
              onClick={() => openEditSale(sale)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
              title="Edit Sale Details"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>

            <button
              id={`delete-sale-btn-${sale.id}`}
              onClick={() => setShowDeleteConfirm(true)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              title="Delete Sale Record"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Middle Stats: Weight × Rate = Total Amount */}
        <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center">
          <div>
            <span className="text-[10px] text-slate-400 block">
              {language === 'bn' ? 'ওজন' : 'Weight'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-white font-mono">
              {formatWeight(sale.weightKg)}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 block">
              {language === 'bn' ? 'দর' : 'Rate'}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-slate-300 font-mono">
              ৳{sale.pricePerKg}/kg
            </span>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 block">
              {language === 'bn' ? 'মোট মূল্য' : 'Total'}
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-amber-400 font-mono">
              {formatCurrency(sale.totalAmount, language)}
            </span>
          </div>
        </div>

        {/* Bottom Row: Payment Method Pill and Due/Discount status */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs pt-1 border-t border-slate-800/60">
          <div className="flex items-center gap-1.5">
            {sale.paymentMethod === 'phonepe' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-300 border border-sky-500/20 text-xs font-semibold">
                <Smartphone className="w-3 h-3 text-sky-400" />
                <span>PhonePe (ফোন পে)</span>
              </span>
            ) : sale.paymentMethod === 'cash' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-semibold">
                <Banknote className="w-3 h-3 text-emerald-400" />
                <span>Cash (নগদ)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-semibold">
                <span>Split (নগদ + ফোন পে)</span>
              </span>
            )}

            {sale.discount !== undefined && sale.discount > 0 && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[11px] font-semibold">
                <Tag className="w-2.5 h-2.5 text-purple-400" />
                <span>ছাড় {formatCurrency(sale.discount, language)}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-[11px] text-slate-400">
              {language === 'bn' ? 'আদায়: ' : 'Paid: '}
              <strong className="text-white">{formatCurrency(sale.paidAmount, language)}</strong>
            </span>
            {sale.dueAmount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-300 bg-rose-950/60 px-2 py-0.5 rounded-lg border border-rose-500/40">
                <BookOpen className="w-3 h-3 text-rose-400" />
                <span>বাকি {formatCurrency(sale.dueAmount, language)}</span>
              </span>
            )}
          </div>
        </div>

        {sale.notes && (
          <p className="text-[11px] text-slate-400 italic bg-slate-950/40 px-2 py-1 rounded-lg">
            &ldquo;{sale.notes}&rdquo;
          </p>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 p-5 rounded-2xl max-w-xs w-full space-y-3 shadow-2xl">
            <h4 className="text-sm font-bold text-white">
              {language === 'bn' ? 'বিক্রয় রেকর্ডটি মুছে ফেলবেন?' : 'Delete Sale Record?'}
            </h4>
            <p className="text-xs text-slate-300">
              {formatWeight(sale.weightKg)} - {formatCurrency(sale.totalAmount, language)} (
              {sale.productNameBn})
            </p>
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium cursor-pointer"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                id={`confirm-delete-sale-${sale.id}`}
                onClick={() => {
                  deleteSale(sale.id);
                  setShowDeleteConfirm(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                {language === 'bn' ? 'মুছে ফেলুন' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
