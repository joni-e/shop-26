import React, { useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  User,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  Receipt,
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Smartphone,
  ExternalLink,
  Trash2,
  Edit,
  Plus,
} from 'lucide-react';
import { formatCurrency, formatDateDisplay } from '../utils/storage';
import { DayRecord } from '../types';

export const ClientHistoryModal: React.FC = () => {
  const {
    isClientHistoryOpen,
    closeClientHistory,
    selectedClientForHistory,
    records,
    openCollectDue,
    openEditClient,
    openReceipt,
    openDueReceipt,
    deleteDuePayment,
    language,
  } = useShop();

  const client = selectedClientForHistory;

  // Extract all sales involving this client
  const clientSales = useMemo(() => {
    if (!client) return [];
    const list: Array<{
      date: string;
      sale: any;
    }> = [];

    Object.entries(records).forEach(([date, dayRecord]) => {
      const day = dayRecord as DayRecord;
      if (!day || !day.sales) return;
      day.sales.forEach((s) => {
        const matchesPhone = s.customerPhone && client.phone && s.customerPhone.trim() === client.phone.trim();
        const matchesName = s.customerName && s.customerName.trim().toLowerCase() === client.name.trim().toLowerCase();
        if (matchesPhone || matchesName) {
          list.push({ date, sale: s });
        }
      });
    });

    return list.sort((a, b) => b.sale.timestamp - a.sale.timestamp);
  }, [records, client]);

  // Extract all due payments recorded for this client
  const clientDuePayments = useMemo(() => {
    if (!client) return [];
    const list: Array<{
      date: string;
      payment: any;
    }> = [];

    Object.entries(records).forEach(([date, dayRecord]) => {
      const day = dayRecord as DayRecord;
      if (!day) return;
      day.duePayments?.forEach((dp) => {
        if (dp.clientId === client.id) {
          list.push({ date, payment: dp });
        }
      });
    });

    return list.sort((a, b) => b.payment.timestamp - a.payment.timestamp);
  }, [records, client]);

  const totalSpent = useMemo(() => {
    return clientSales.reduce((sum, item) => sum + item.sale.totalAmount, 0);
  }, [clientSales]);

  if (!isClientHistoryOpen || !selectedClientForHistory) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="client-history-modal"
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header Profile Summary */}
        <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/30">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-black text-xl">
                {client.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <span>{client.name}</span>
                  <button
                    onClick={() => {
                      closeClientHistory();
                      openEditClient(client);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    title="তথ্য সম্পাদনা"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-400">
                  {client.phone && (
                    <a
                      href={`tel:${client.phone}`}
                      className="flex items-center gap-1 hover:text-amber-400 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span>{client.phone}</span>
                    </a>
                  )}
                  {client.address && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>{client.address}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={closeClientHistory}
              className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">বর্তমান বকেয়া (Due)</span>
              <span
                className={`text-base font-black font-mono ${
                  (client.totalDue || 0) > 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {formatCurrency(client.totalDue || 0)}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">মোট কেনাকাটা (Orders)</span>
              <span className="text-base font-black font-mono text-white">
                {clientSales.length || client.totalPurchases || 0} বার
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-medium">সর্বমোট বিল</span>
              <span className="text-base font-black font-mono text-amber-400">{formatCurrency(totalSpent)}</span>
            </div>

            <div className="flex items-center">
              <button
                onClick={() => {
                  closeClientHistory();
                  openCollectDue(client);
                }}
                className="w-full h-full min-h-[46px] rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>{language === 'bn' ? 'বাকি জমা নিন' : 'Collect Due'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Timeline Ledger */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Due Payments Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <ArrowDownRight className="w-4 h-4 text-emerald-400" />
                <span>{language === 'bn' ? 'বাকি পরিশোধের ইতিহাস (Payment Ledger)' : 'Due Collections'}</span>
              </h3>
              <span className="text-[11px] text-slate-400">{clientDuePayments.length} টি জমার রেকর্ড</span>
            </div>

            {clientDuePayments.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60 text-center text-xs text-slate-500">
                কোনো পৃথক বাকি জমার রেকর্ড পাওয়া যায়নি।
              </div>
            ) : (
              <div className="space-y-2">
                {clientDuePayments.map(({ date, payment }) => (
                  <div
                    key={payment.id}
                    className="p-3 rounded-2xl bg-slate-950 border border-emerald-500/20 flex items-center justify-between gap-3 hover:border-emerald-500/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <Banknote className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">
                            {formatDateDisplay(date, 'bn')}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(payment.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-slate-300">
                            {payment.paymentMethod === 'phonepe' ? 'PhonePe' : 'Cash'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          পূর্বের বাকি: ৳{payment.previousDue} • অবশিষ্ট: ৳{payment.remainingDue}
                          {payment.notes ? ` • (${payment.notes})` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-emerald-400 font-mono">
                        +{formatCurrency(payment.amount)}
                      </span>
                      <button
                        onClick={() => openDueReceipt(payment)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                        title="রসিদ দেখুন"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('আপনি কি এই বাকি জমার রেকর্ডটি মুছে ফেলতে চান?')) {
                            deleteDuePayment(payment.id, date);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700 cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sales History Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4 text-amber-400" />
                <span>{language === 'bn' ? 'কেনাকাটার তালিকা (Sales Orders)' : 'Sales Orders'}</span>
              </h3>
              <span className="text-[11px] text-slate-400">{clientSales.length} টি কেনাকাটা</span>
            </div>

            {clientSales.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60 text-center text-xs text-slate-500">
                এই গ্রাহকের নামে কোনো বিক্রয় রেকর্ড নথিভুক্ত নেই।
              </div>
            ) : (
              <div className="space-y-2">
                {clientSales.map(({ date, sale }) => (
                  <div
                    key={sale.id}
                    className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between gap-3 hover:border-slate-700 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">
                          {formatDateDisplay(date, 'bn')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(sale.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            sale.productId === 'local_chicken'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {sale.productNameBn}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 mt-0.5">
                        ওজন: <strong className="text-slate-300">{sale.weightKg.toFixed(2)} কেজি</strong> @ ৳
                        {sale.pricePerKg}/কেজি
                        {sale.discount > 0 ? ` • ছাড়: ৳${sale.discount}` : ''}
                        {sale.dueAmount > 0 ? (
                          <span className="text-rose-400 font-bold"> • বাকি: ৳{sale.dueAmount}</span>
                        ) : (
                          <span className="text-emerald-400 font-medium"> • সম্পূর্ণ পরিশোধ</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-xs font-bold text-white font-mono">
                          {formatCurrency(sale.totalAmount)}
                        </div>
                        <div className="text-[10px] text-emerald-400 font-medium">
                          জমা: {formatCurrency(sale.paidAmount)}
                        </div>
                      </div>
                      <button
                        onClick={() => openReceipt(sale)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                        title="রসিদ দেখুন"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
