import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  Download,
  Printer,
  FileText,
  Calendar,
  CheckCircle,
  Loader2,
  TrendingUp,
  Banknote,
  Smartphone,
  Layers,
  ArrowDownRight,
  Receipt,
} from 'lucide-react';
import { formatCurrency, formatDateDisplay, formatWeight } from '../utils/storage';
import { downloadDailyPOSReportPDF } from '../utils/pdfGenerator';

export const DailyPOSReportModal: React.FC = () => {
  const { isPosReportOpen, closePosReport, currentDayRecord, currentDaySummary, language } = useShop();
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isPosReportOpen) return null;

  const handleDownloadPDF = async () => {
    try {
      setIsGenerating(true);
      await downloadDailyPOSReportPDF(currentDayRecord, currentDaySummary, language);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const localStock = currentDaySummary.stocks.local_chicken;
  const whiteStock = currentDaySummary.stocks.white_chicken;
  const duePayments = currentDayRecord.duePayments || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="daily-pos-report-modal"
        className="w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
      >
        {/* Modal Topbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>{language === 'bn' ? 'দৈনিক POS হিসাব ও প্রতিবেদন' : 'Daily POS Financial Report'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {formatDateDisplay(currentDayRecord.date, 'bn')}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'দৈনিক বিক্রয়, মজুত, বাকি আদায় ও নগদ সমাপনীর প্রফেশনাল ডকুমেন্ট'
                  : 'Official POS Financial & Inventory Ledger'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              id="modal-download-pdf-btn"
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{isGenerating ? 'PDF তৈরি হচ্ছে...' : 'PDF ডাউনলোড (Download PDF)'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'bn' ? 'প্রিন্ট' : 'Print'}</span>
            </button>

            <button
              id="close-pos-report-btn"
              onClick={closePosReport}
              className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Paper Document Preview */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 bg-slate-950 text-slate-200 font-sans">
          {/* Header Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-850 border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-1">
                Official POS Statement
              </div>
              <h1 className="text-xl font-black text-white">SAHA CHICKEN SHOP 🐥</h1>
              <p className="text-xs text-amber-300 font-bold">
                সাহা চিকেন সপ 🐥
              </p>
              <p className="text-xs text-slate-400">
                পাইকারি ও খুচরা বিক্রয় কেন্দ্র • দৈনিক হিসাব বিবরণী
              </p>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400 font-medium">হিসাবের তারিখ:</div>
              <div className="text-sm font-bold text-amber-400">
                {formatDateDisplay(currentDayRecord.date, 'bn')}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                REF: POS-{currentDayRecord.date.replace(/-/g, '')}
              </div>
            </div>
          </div>

          {/* Quick 4 Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 font-medium">মোট বিক্রয় (Revenue)</div>
              <div className="text-lg font-black text-white font-mono mt-1">
                {formatCurrency(currentDaySummary.totalRevenue)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {currentDayRecord.sales.length} টি বিক্রয় রসিদ
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/30">
              <div className="text-xs text-emerald-400 font-medium">নিট মোট লাভ (Profit)</div>
              <div className="text-lg font-black text-emerald-400 font-mono mt-1">
                {formatCurrency(currentDaySummary.grossProfit)}
              </div>
              <div className="text-[11px] text-emerald-500 mt-1">
                মার্জিন: {currentDaySummary.profitMarginPercent.toFixed(1)}%
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/20">
              <div className="text-xs text-emerald-300 font-medium">ক্যাশ ইন হ্যান্ড (Cash)</div>
              <div className="text-lg font-black text-emerald-300 font-mono mt-1">
                {formatCurrency(currentDaySummary.netCashAfterExpenses ?? currentDaySummary.netCashBalance)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                খরচ বাদে ক্যাশ ড্রয়ার জমা
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/30">
              <div className="text-xs text-amber-400 font-medium">মোট দৈনিক খরচ (Expenses)</div>
              <div className="text-lg font-black text-amber-400 font-mono mt-1">
                {formatCurrency(currentDaySummary.totalExpenses || 0)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {(currentDayRecord.expenses || []).length} টি পরিচালন ব্যয়
              </div>
            </div>
          </div>

          {/* Stock Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <span>১. স্টক ও ইনভেন্টরি বিশ্লেষণ (Stock Balance)</span>
            </h3>

            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
                    <th className="p-3">মুরগির ধরন</th>
                    <th className="p-3 text-right">শুরুর স্টক</th>
                    <th className="p-3 text-right">নতুন ইন</th>
                    <th className="p-3 text-right">বিক্রি</th>
                    <th className="p-3 text-right">ফেরত</th>
                    <th className="p-3 text-right">বর্তমান মজুত</th>
                    <th className="p-3 text-right">ক্রয়/বিক্রয় দর</th>
                    <th className="p-3 text-right">আনুমানিক লাভ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  <tr className="bg-slate-950/40">
                    <td className="p-3 font-sans font-bold text-emerald-400">লোকাল মুরগি</td>
                    <td className="p-3 text-right text-slate-300">{formatWeight(localStock.openingKg)}</td>
                    <td className="p-3 text-right text-slate-300">{formatWeight(localStock.restockedKg)}</td>
                    <td className="p-3 text-right font-bold text-white">{formatWeight(localStock.soldKg)}</td>
                    <td className="p-3 text-right text-rose-400">{formatWeight(localStock.returnedKg)}</td>
                    <td className="p-3 text-right font-bold text-amber-400">
                      {formatWeight(localStock.currentStockKg)}
                    </td>
                    <td className="p-3 text-right text-slate-400">
                      ৳{localStock.costPricePerKg} / ৳{localStock.sellingPricePerKg}
                    </td>
                    <td className="p-3 text-right font-bold text-emerald-400">
                      {formatCurrency(localStock.estimatedProfit)}
                    </td>
                  </tr>

                  <tr className="bg-slate-950/40">
                    <td className="p-3 font-sans font-bold text-sky-400">সাদা মুরগি (Broiler)</td>
                    <td className="p-3 text-right text-slate-300">{formatWeight(whiteStock.openingKg)}</td>
                    <td className="p-3 text-right text-slate-300">{formatWeight(whiteStock.restockedKg)}</td>
                    <td className="p-3 text-right font-bold text-white">{formatWeight(whiteStock.soldKg)}</td>
                    <td className="p-3 text-right text-rose-400">{formatWeight(whiteStock.returnedKg)}</td>
                    <td className="p-3 text-right font-bold text-amber-400">
                      {formatWeight(whiteStock.currentStockKg)}
                    </td>
                    <td className="p-3 text-right text-slate-400">
                      ৳{whiteStock.costPricePerKg} / ৳{whiteStock.sellingPricePerKg}
                    </td>
                    <td className="p-3 text-right font-bold text-emerald-400">
                      {formatCurrency(whiteStock.estimatedProfit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Due Summary & Sales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5 mb-2">
                <Banknote className="w-3.5 h-3.5 text-emerald-400" />
                <span>আর্থিক সমাপনী বিবরণী (Financial Summary)</span>
              </h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">মোট বিক্রয় মূল্য:</span>
                  <span className="font-bold text-white font-mono">{formatCurrency(currentDaySummary.totalRevenue)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">ক্রয় মূল্য (COGS):</span>
                  <span className="font-bold text-rose-400 font-mono">
                    -{formatCurrency(currentDaySummary.totalCostOfGoodsSold)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">মোট বিশেষ ছাড় (Discount):</span>
                  <span className="font-bold text-purple-400 font-mono">
                    -{formatCurrency(currentDaySummary.totalDiscountGiven || 0)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">আজকের দোকান খরচ (Expenses):</span>
                  <span className="font-bold text-amber-400 font-mono">
                    -{formatCurrency(currentDaySummary.totalExpenses || 0)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">আজকের নতুন বাকি (Due Carried):</span>
                  <span className="font-bold text-rose-400 font-mono">
                    {formatCurrency(currentDaySummary.totalDueCarried || 0)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">আজকের বাকি আদায় (Due Collected):</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    +{formatCurrency(currentDaySummary.totalDueCollected || 0)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-sm font-bold text-emerald-400">
                  <span>খরচ বাদে প্রকৃত নিট লাভ:</span>
                  <span className="font-mono">
                    {formatCurrency(currentDaySummary.netOperatingProfit ?? currentDaySummary.grossProfit)}
                  </span>
                </div>
              </div>
            </div>

            {/* Expenses & Due Collections Section */}
            <div className="space-y-4">
              {/* Daily Expenses List */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-amber-400 uppercase flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5" />
                    <span>আজকের খরচসমূহ ({(currentDayRecord.expenses || []).length})</span>
                  </span>
                  <span className="font-mono text-amber-300 font-bold">
                    {formatCurrency(currentDaySummary.totalExpenses || 0)}
                  </span>
                </h4>
                {(currentDayRecord.expenses || []).length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-500">
                    আজকের দিনে কোনো খরচ এন্ট্রি নেই।
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {(currentDayRecord.expenses || []).map((exp) => (
                      <div
                        key={exp.id}
                        className="p-2 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-white">{exp.title}</span>
                          <span className="text-[10px] text-slate-400 block">
                            {exp.paymentMethod === 'cash' ? 'ক্যাশ' : 'PhonePe'} {exp.vendorName ? `• ${exp.vendorName}` : ''}
                          </span>
                        </div>
                        <div className="font-bold text-amber-400 font-mono">-{formatCurrency(exp.amount)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Due collections of day */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5 mb-2">
                  <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />
                  <span>আজকের সংগৃহীত বাকি ({duePayments.length})</span>
                </h4>
                {duePayments.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-500">
                    আজকের দিনে কোনো বাকি আদায় এন্ট্রি নেই।
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {duePayments.map((dp) => (
                      <div
                        key={dp.id}
                        className="p-2 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-white">{dp.clientName}</span>
                          <span className="text-[10px] text-slate-400 block">
                            {dp.paymentMethod === 'phonepe' ? 'PhonePe' : 'Cash'} • পূর্বের বাকি ৳{dp.previousDue}
                          </span>
                        </div>
                        <div className="font-bold text-emerald-400 font-mono">+{formatCurrency(dp.amount)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
