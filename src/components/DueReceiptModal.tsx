import React from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  Printer,
  Receipt,
  CheckCircle,
  Share2,
  Phone,
  Calendar,
  Banknote,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatDateDisplay } from '../utils/storage';

export const DueReceiptModal: React.FC = () => {
  const { isDueReceiptOpen, closeDueReceipt, activeDueReceipt, language } = useShop();

  if (!isDueReceiptOpen || !activeDueReceipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="due-receipt-modal"
        className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs sm:text-sm font-bold text-white">
              {language === 'bn' ? 'বাকি জমার মানি রিসিট' : 'Due Collection Voucher'}
            </h3>
          </div>
          <button
            id="close-due-receipt-btn"
            onClick={closeDueReceipt}
            className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Receipt Paper */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 bg-white text-slate-950 font-sans">
          {/* Shop Header */}
          <div className="text-center pb-3 border-b-2 border-slate-950 border-dashed">
            <div className="text-xs uppercase font-extrabold tracking-widest text-emerald-700">
              OFFICIAL MONEY RECEIPT
            </div>
            <h2 className="text-lg font-black text-slate-950 tracking-tight mt-0.5">
              SAHA CHICKEN SHOP 🐥
            </h2>
            <p className="text-[11px] font-bold text-slate-800">
              সাহা চিকেন সপ 🐥
            </p>
            <p className="text-[10px] text-slate-600">
              পাইকারি ও খুচরা বিক্রয় কেন্দ্র
            </p>
            <div className="mt-2 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
              বাকি টাকা পরিশোধ ভাউচার
            </div>
          </div>

          {/* Metadata */}
          <div className="text-[11px] space-y-1 text-slate-700 pb-2 border-b border-slate-200">
            <div className="flex justify-between">
              <span>ভাউচার নং:</span>
              <strong className="text-slate-950">{activeDueReceipt.receiptNo || activeDueReceipt.id}</strong>
            </div>
            <div className="flex justify-between">
              <span>তারিখ:</span>
              <span>{formatDateDisplay(activeDueReceipt.date, 'bn')}</span>
            </div>
            <div className="flex justify-between">
              <span>সময়:</span>
              <span>
                {new Date(activeDueReceipt.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
            <div className="text-[10px] font-bold text-slate-500 uppercase">গ্রাহকের বিবরণ (Customer)</div>
            <div className="font-bold text-slate-950 text-sm mt-0.5">{activeDueReceipt.clientName}</div>
            {activeDueReceipt.clientPhone && (
              <div className="text-[11px] text-slate-600 flex items-center gap-1 mt-0.5">
                <Phone className="w-3 h-3 text-slate-400" />
                <span>{activeDueReceipt.clientPhone}</span>
              </div>
            )}
          </div>

          {/* Financial Breakdown Table */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">পূর্ববর্তী মোট বাকি:</span>
              <span className="font-bold text-slate-800">{formatCurrency(activeDueReceipt.previousDue)}</span>
            </div>
            <div className="flex justify-between py-1.5 bg-emerald-50 px-2 rounded-lg text-emerald-900 font-extrabold text-sm border border-emerald-200">
              <span>আজকের পরিশোধিত টাকা:</span>
              <span>{formatCurrency(activeDueReceipt.amount)}</span>
            </div>
            <div className="flex justify-between py-1 text-slate-600">
              <span>পেমেন্ট মাধ্যম:</span>
              <span className="font-bold text-slate-900 uppercase">
                {activeDueReceipt.paymentMethod === 'phonepe' ? 'PhonePe (অনলাইন)' : 'নগদ ক্যাশ (Cash)'}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-t-2 border-slate-950 text-xs sm:text-sm font-black">
              <span>অবশিষ্ট বর্তমান বাকি:</span>
              <span className={activeDueReceipt.remainingDue === 0 ? 'text-emerald-700' : 'text-rose-700'}>
                {activeDueReceipt.remainingDue === 0 ? '৳০ (সম্পূর্ণ পরিশোধিত)' : formatCurrency(activeDueReceipt.remainingDue)}
              </span>
            </div>
          </div>

          {activeDueReceipt.notes && (
            <div className="text-[11px] p-2 bg-slate-50 rounded border border-slate-200 text-slate-600">
              <strong>বিবরণ:</strong> {activeDueReceipt.notes}
            </div>
          )}

          {/* Signature & Seal */}
          <div className="pt-4 border-t border-slate-300 flex justify-between items-end text-[10px] text-slate-600">
            <div className="text-center">
              <div className="w-20 border-b border-slate-400 mb-1"></div>
              <div>গ্রাহকের স্বাক্ষর</div>
            </div>
            <div className="text-center">
              <div className="w-24 border-b border-slate-950 mb-1"></div>
              <div className="font-bold text-slate-950">ক্যাশিয়ার / দোকান সিল</div>
            </div>
          </div>

          <div className="text-center text-[9px] text-slate-400 pt-1">
            ধন্যবাদ! আবার আসবেন • সৌরভ চিকেন শপ
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>{language === 'bn' ? 'রসিদ প্রিন্ট করুন' : 'Print Voucher'}</span>
          </button>
          <button
            onClick={closeDueReceipt}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
          >
            {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
