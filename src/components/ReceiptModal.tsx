import React from 'react';
import { useShop } from '../context/ShopContext';
import { Printer, X, Phone, MapPin } from 'lucide-react';
import { formatCurrency, formatWeight, formatDateDisplay } from '../utils/storage';

export const ReceiptModal: React.FC = () => {
  const { isReceiptOpen, closeReceipt, activeReceiptSale, language } = useShop();

  if (!isReceiptOpen || !activeReceiptSale) return null;

  const timeFormatted = new Date(activeReceiptSale.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <Printer className="w-3.5 h-3.5 text-amber-400" />
            {language === 'bn' ? 'ক্যাশ মেমো / রসিদ' : 'Customer Cash Memo'}
          </span>
          <button onClick={closeReceipt} className="text-slate-400 hover:text-white p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Paper Slip View */}
        <div className="p-6 bg-white text-slate-900 font-mono text-xs space-y-3 print:p-0">
          <div className="text-center pb-2 border-b border-dashed border-slate-300">
            <h3 className="text-base font-extrabold tracking-tight text-slate-950">
              SAHA CHICKEN SHOP 🐥
            </h3>
            <p className="text-[11px] text-slate-700 font-bold">সাহা চিকেন সপ 🐥</p>
            <p className="text-[11px] text-slate-600">Fresh Desi & White Broiler Chicken</p>
            <p className="text-[10px] text-slate-500">
              {formatDateDisplay(activeReceiptSale.date, 'en')} | {timeFormatted}
            </p>
            <p className="text-[10px] text-slate-500">
              Invoice: #{activeReceiptSale.id.slice(-8).toUpperCase()}
            </p>
          </div>

          {activeReceiptSale.customerName && (
            <div className="text-[11px] text-slate-700 pb-1.5 border-b border-dashed border-slate-200 space-y-0.5">
              <div className="flex justify-between">
                <span>Customer: </span>
                <strong className="text-slate-950">{activeReceiptSale.customerName}</strong>
              </div>
              {activeReceiptSale.customerPhone && (
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Phone:</span>
                  <span>{activeReceiptSale.customerPhone}</span>
                </div>
              )}
              {activeReceiptSale.customerAddress && (
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Address:</span>
                  <span className="truncate max-w-[180px]">{activeReceiptSale.customerAddress}</span>
                </div>
              )}
            </div>
          )}

          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-300 text-[11px]">
                <th className="py-1">Item</th>
                <th className="py-1 text-center">Wt</th>
                <th className="py-1 text-right">Rate</th>
                <th className="py-1 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-dashed border-slate-200">
                <td className="py-2 font-semibold">
                  {activeReceiptSale.productNameEn}
                  <div className="text-[10px] text-slate-500">{activeReceiptSale.productNameBn}</div>
                </td>
                <td className="py-2 text-center">{formatWeight(activeReceiptSale.weightKg)}</td>
                <td className="py-2 text-right">৳{activeReceiptSale.pricePerKg}</td>
                <td className="py-2 text-right font-bold">
                  {formatCurrency(activeReceiptSale.totalAmount, 'en')}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="space-y-1 pt-1 text-right text-xs">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(activeReceiptSale.totalAmount, 'en')}</span>
            </div>
            {activeReceiptSale.discount > 0 && (
              <div className="flex justify-between text-purple-700 font-semibold">
                <span>Discount (ছাড়):</span>
                <span>-{formatCurrency(activeReceiptSale.discount, 'en')}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm text-slate-950 pt-1 border-t border-slate-300">
              <span>Net Payable:</span>
              <span>{formatCurrency(activeReceiptSale.payableAmount, 'en')}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Payment Mode:</span>
              <span className="uppercase font-semibold">{activeReceiptSale.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Paid (আদায়):</span>
              <span className="font-bold text-slate-950">{formatCurrency(activeReceiptSale.paidAmount, 'en')}</span>
            </div>
            {activeReceiptSale.dueAmount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold bg-rose-50 px-1 py-0.5 rounded">
                <span>Due (বাকি দেনা):</span>
                <span>{formatCurrency(activeReceiptSale.dueAmount, 'en')}</span>
              </div>
            )}
          </div>

          <div className="text-center pt-3 border-t border-dashed border-slate-300 text-[10px] text-slate-500">
            <p>ধন্যবাদ, আবার আসবেন!</p>
            <p>Thank you for your business!</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
          <button
            onClick={closeReceipt}
            className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
          >
            {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'প্রিন্ট / সেভ করুন' : 'Print Receipt'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
