import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { DayRecord, ExpenseItem } from '../types';
import { DailyFinancialSummary } from './calculations';
import { formatDateDisplay, formatCurrency, formatWeight } from './storage';

/**
 * Builds a styled HTML report container inside an isolated iframe and renders it to a multi-page PDF using html2canvas & jsPDF.
 * Using an isolated iframe prevents html2canvas from traversing the main document's Tailwind v4 stylesheets that contain unsupported oklch() color definitions.
 */
export const downloadDailyPOSReportPDF = async (
  dayRecord: DayRecord,
  summary: DailyFinancialSummary,
  language: 'bn' | 'en' = 'bn'
): Promise<void> => {
  const localStock = summary.stocks.local_chicken;
  const whiteStock = summary.stocks.white_chicken;
  const duePayments = dayRecord.duePayments || [];
  const expenses: ExpenseItem[] = dayRecord.expenses || [];

  // Create isolated invisible iframe
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '850px';
  iframe.style.height = '1400px';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!iframeDoc) {
    if (iframe.parentNode) document.body.removeChild(iframe);
    window.print();
    return;
  }

  const reportHTML = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>POS Statement - ${dayRecord.date}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            background-color: #ffffff;
            color: #0f172a;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Bengali", "Hind Siliguri", sans-serif;
            padding: 24px;
            font-size: 11px;
            line-height: 1.4;
            width: 800px;
          }
          table { width: 100%; border-collapse: collapse; }
          th, td { text-align: left; }
        </style>
      </head>
      <body>
        <div style="border: 2px solid #e2e8f0; border-radius: 16px; padding: 24px; background: #ffffff;">
          <!-- REPORT HEADER -->
          <div style="border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
              <div style="display: inline-block; padding: 4px 10px; background: #0f172a; color: #ffffff; border-radius: 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 6px;">
                Official POS Statement
              </div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px;">
                SAHA CHICKEN SHOP 🐥 (সাহা চিকেন সপ 🐥)
              </h1>
              <p style="margin: 3px 0 0 0; font-size: 13px; color: #475569; font-weight: 500;">
                লোকাল ও সাদা মুরগি পাইকারি ও খুচরা বিক্রয় কেন্দ্র • দৈনিক হিসাব বিবরণী
              </p>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 12px; font-weight: 700; color: #0f172a;">তারিখ (Date):</div>
              <div style="font-size: 14px; font-weight: 800; color: #b45309; margin-top: 2px;">
                ${formatDateDisplay(dayRecord.date, 'bn')}
              </div>
              <div style="font-size: 11px; color: #64748b; margin-top: 4px;">
                আইডি: <strong>REP-${dayRecord.date.replace(/-/g, '')}</strong>
              </div>
              <div style="font-size: 10px; color: #94a3b8; margin-top: 2px;">
                তৈরি: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
            </div>
          </div>

          <!-- KEY METRICS GRID -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px;">
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px;">
              <div style="font-size: 11px; color: #64748b; font-weight: 600;">মোট বিক্রয় (Gross Sales)</div>
              <div style="font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 2px;">${formatCurrency(summary.totalRevenue)}</div>
              <div style="font-size: 10px; color: #475569; margin-top: 2px;">${dayRecord.sales.length} টি রসিদ / অর্ডার</div>
            </div>

            <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 10px 12px;">
              <div style="font-size: 11px; color: #065f46; font-weight: 600;">প্রকৃত নিট লাভ (Net Profit)</div>
              <div style="font-size: 18px; font-weight: 800; color: #047857; margin-top: 2px;">${formatCurrency(summary.netOperatingProfit ?? summary.grossProfit)}</div>
              <div style="font-size: 10px; color: #059669; margin-top: 2px;">মার্জিন: ${summary.profitMarginPercent.toFixed(1)}%</div>
            </div>

            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 10px 12px;">
              <div style="font-size: 11px; color: #166534; font-weight: 600;">নগদ ক্যাশ ড্রয়ার (Net Cash)</div>
              <div style="font-size: 18px; font-weight: 800; color: #15803d; margin-top: 2px;">${formatCurrency(summary.netCashAfterExpenses ?? summary.netCashBalance)}</div>
              <div style="font-size: 10px; color: #166534; margin-top: 2px;">খরচ বাদে ক্যাশ সমাপনী</div>
            </div>

            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 10px 12px;">
              <div style="font-size: 11px; color: #b45309; font-weight: 600;">দৈনিক দোকান খরচ (Expenses)</div>
              <div style="font-size: 18px; font-weight: 800; color: #d97706; margin-top: 2px;">${formatCurrency(summary.totalExpenses || 0)}</div>
              <div style="font-size: 10px; color: #b45309; margin-top: 2px;">${expenses.length} টি ভাউচার এন্ট্রি</div>
            </div>
          </div>

          <!-- INVENTORY & RATES TABLE -->
          <div style="margin-bottom: 22px;">
            <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
              <span>১. দৈনিক স্টক ও মজুত বিশ্লেষণ (Daily Stock Inventory Breakdown)</span>
              <span style="font-size: 11px; color: #64748b; font-weight: normal;">মোট বিক্রিত ওজন: <strong>${formatWeight(summary.totalWeightSoldKg)}</strong></span>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: left;">
              <thead>
                <tr style="background: #f1f5f9; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b;">মুরগির ধরন</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">শুরুর স্টক</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">নতুন চালান</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">মোট ইন</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">বিক্রিত ওজন</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">ফেরত</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">বর্তমান মজুত</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">ক্রয়দর</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">বিক্রয়দর</th>
                  <th style="padding: 8px 10px; font-weight: 700; color: #1e293b; text-align: right;">আনুমানিক লাভ</th>
                </tr>
              </thead>
              <tbody>
                <tr style="border-bottom: 1px solid #e2e8f0;">
                  <td style="padding: 8px 10px; font-weight: 700; color: #047857;">লোকাল মুরগি (Local Chicken)</td>
                  <td style="padding: 8px 10px; text-align: right;">${formatWeight(localStock.openingKg)}</td>
                  <td style="padding: 8px 10px; text-align: right;">${formatWeight(localStock.restockedKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 600;">${formatWeight(localStock.totalInKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 700; color: #0f172a;">${formatWeight(localStock.soldKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; color: #e11d48;">${formatWeight(localStock.returnedKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 700; color: #0369a1;">${formatWeight(localStock.currentStockKg)}</td>
                  <td style="padding: 8px 10px; text-align: right;">${formatCurrency(localStock.costPricePerKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 600;">${formatCurrency(localStock.sellingPricePerKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 700; color: #047857;">${formatCurrency(localStock.estimatedProfit)}</td>
                </tr>
                <tr style="border-bottom: 1px solid #e2e8f0; background: #fafafa;">
                  <td style="padding: 8px 10px; font-weight: 700; color: #0284c7;">সাদা মুরগি (White Broiler)</td>
                  <td style="padding: 8px 10px; text-align: right;">${formatWeight(whiteStock.openingKg)}</td>
                  <td style="padding: 8px 10px; text-align: right;">${formatWeight(whiteStock.restockedKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 600;">${formatWeight(whiteStock.totalInKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 700; color: #0f172a;">${formatWeight(whiteStock.soldKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; color: #e11d48;">${formatWeight(whiteStock.returnedKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 700; color: #0369a1;">${formatWeight(whiteStock.currentStockKg)}</td>
                  <td style="padding: 8px 10px; text-align: right;">${formatCurrency(whiteStock.costPricePerKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 600;">${formatCurrency(whiteStock.sellingPricePerKg)}</td>
                  <td style="padding: 8px 10px; text-align: right; font-weight: 700; color: #047857;">${formatCurrency(whiteStock.estimatedProfit)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- FINANCIAL SUMMARY BALANCE SHEET -->
          <div style="margin-bottom: 22px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px;">
            <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 10px;">
              ২. আর্থিক হিসাব ও নগদ সমাপনী (Financial Statement & Cash Settlement)
            </div>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; font-size: 11px;">
              <div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">মোট বিক্রয় মূল্য (Sales):</span>
                  <strong style="color: #0f172a;">${formatCurrency(summary.totalRevenue)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">বিক্রিত মালের ক্রয় খরচ (COGS):</span>
                  <strong style="color: #dc2626;">-${formatCurrency(summary.totalCostOfGoodsSold)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">মোট বিশেষ ছাড় (Discount):</span>
                  <strong style="color: #9333ea;">-${formatCurrency(summary.totalDiscountGiven || 0)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0;">
                  <span style="color: #64748b;">মোট দৈনিক খরচ (Expenses):</span>
                  <strong style="color: #d97706;">-${formatCurrency(summary.totalExpenses || 0)}</strong>
                </div>
              </div>

              <div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">নগদ প্রাপ্তি (Cash In):</span>
                  <strong style="color: #15803d;">${formatCurrency(summary.totalCashReceived)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">ক্যাশ থেকে পরিশোধিত খরচ:</span>
                  <strong style="color: #dc2626;">-${formatCurrency(summary.cashExpenses || 0)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">PhonePe প্রাপ্তি (Online):</span>
                  <strong style="color: #0284c7;">${formatCurrency(summary.totalPhonePeReceived)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0;">
                  <span style="color: #64748b;">ফেরত সমন্বয় (Returns):</span>
                  <strong style="color: #e11d48;">-${formatCurrency(summary.totalReturnRefunds)}</strong>
                </div>
              </div>

              <div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">আজকের নতুন বাকি (Due Carried):</span>
                  <strong style="color: #e11d48;">${formatCurrency(summary.totalDueCarried || 0)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #64748b;">আজকের বাকি আদায় (Due Collected):</span>
                  <strong style="color: #059669;">+${formatCurrency(summary.totalDueCollected || 0)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px dashed #cbd5e1;">
                  <span style="color: #15803d; font-weight: 600;">অবশিষ্ট ক্যাশ ড্রয়ার জমা:</span>
                  <strong style="color: #15803d; font-size: 12px;">${formatCurrency(summary.netCashAfterExpenses ?? summary.netCashBalance)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 3px 0; background: #ecfdf5; border-radius: 4px; padding: 4px 6px; margin-top: 2px;">
                  <span style="color: #047857; font-weight: 700;">প্রকৃত নিট লাভ (Net Profit):</span>
                  <strong style="color: #047857; font-size: 13px;">${formatCurrency(summary.netOperatingProfit ?? summary.grossProfit)}</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- SALES LOG TABLE -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">
              ৩. বিস্তারিত বিক্রয় বিবরণী (Itemized Sales Register)
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 10px; text-align: left;">
              <thead>
                <tr style="background: #0f172a; color: #ffffff;">
                  <th style="padding: 6px 8px; font-weight: 700;">#</th>
                  <th style="padding: 6px 8px; font-weight: 700;">সময়</th>
                  <th style="padding: 6px 8px; font-weight: 700;">ক্রেতার নাম ও ফোন</th>
                  <th style="padding: 6px 8px; font-weight: 700;">মুরগি</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">ওজন</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">দর (৳/কেজি)</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">মোট বিল</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">ছাড়</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">পরিশোধ</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">বাকি</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: center;">মাধ্যম</th>
                </tr>
              </thead>
              <tbody>
                ${dayRecord.sales
                  .map(
                    (s, idx) => `
                  <tr style="border-bottom: 1px solid #e2e8f0; background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
                    <td style="padding: 5px 8px; color: #64748b;">${idx + 1}</td>
                    <td style="padding: 5px 8px; font-weight: 500;">${new Date(s.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}</td>
                    <td style="padding: 5px 8px; font-weight: 600; color: #0f172a;">
                      ${s.customerName || 'নগদ ক্রেতা (Walk-in)'}
                      ${s.customerPhone ? `<span style="font-size: 9px; color: #64748b; display: block;">${s.customerPhone}</span>` : ''}
                    </td>
                    <td style="padding: 5px 8px; font-weight: 600; color: ${s.productId === 'local_chicken' ? '#047857' : '#0284c7'};">
                      ${s.productNameBn}
                    </td>
                    <td style="padding: 5px 8px; text-align: right; font-weight: 700;">${formatWeight(s.weightKg)}</td>
                    <td style="padding: 5px 8px; text-align: right;">${formatCurrency(s.pricePerKg)}</td>
                    <td style="padding: 5px 8px; text-align: right; font-weight: 700;">${formatCurrency(s.totalAmount)}</td>
                    <td style="padding: 5px 8px; text-align: right; color: ${s.discount > 0 ? '#9333ea' : '#94a3b8'};">
                      ${s.discount > 0 ? formatCurrency(s.discount) : '-'}
                    </td>
                    <td style="padding: 5px 8px; text-align: right; font-weight: 700; color: #15803d;">
                      ${formatCurrency(s.paidAmount)}
                    </td>
                    <td style="padding: 5px 8px; text-align: right; font-weight: 700; color: ${s.dueAmount > 0 ? '#e11d48' : '#94a3b8'};">
                      ${s.dueAmount > 0 ? formatCurrency(s.dueAmount) : '-'}
                    </td>
                    <td style="padding: 5px 8px; text-align: center;">
                      <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 700; background: ${
                        s.paymentMethod === 'phonepe' ? '#e0f2fe; color: #0369a1;' : '#dcfce7; color: #15803d;'
                      }">
                        ${s.paymentMethod === 'phonepe' ? 'PhonePe' : 'Cash'}
                      </span>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
            ${
              dayRecord.sales.length === 0
                ? `<div style="text-align: center; padding: 12px; font-size: 11px; color: #94a3b8;">আজকের দিনে কোনো বিক্রয় রেকর্ড নেই।</div>`
                : ''
            }
          </div>

          ${
            duePayments.length > 0
              ? `
          <!-- DUE COLLECTIONS SECTION -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">
              ৪. আজকের সংগৃহীত বাকি টাকা (Due Collections of the Day)
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 10px; text-align: left;">
              <thead>
                <tr style="background: #f1f5f9; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
                  <th style="padding: 6px 8px; font-weight: 700;">ভাউচার #</th>
                  <th style="padding: 6px 8px; font-weight: 700;">সময়</th>
                  <th style="padding: 6px 8px; font-weight: 700;">গ্রাহকের নাম ও ফোন</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">জমা টাকা</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: center;">মাধ্যম</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">পূর্ববর্তী বাকি</th>
                  <th style="padding: 6px 8px; font-weight: 700; text-align: right;">অবশিষ্ট বকেয়া</th>
                </tr>
              </thead>
              <tbody>
                ${duePayments
                  .map(
                    (dp) => `
                  <tr style="border-bottom: 1px solid #e2e8f0;">
                    <td style="padding: 5px 8px; font-weight: 600; color: #64748b;">${dp.receiptNo || dp.id}</td>
                    <td style="padding: 5px 8px;">${new Date(dp.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}</td>
                    <td style="padding: 5px 8px; font-weight: 700; color: #0f172a;">
                      ${dp.clientName}
                      ${dp.clientPhone ? `<span style="font-size: 9px; color: #64748b; display: block;">${dp.clientPhone}</span>` : ''}
                    </td>
                    <td style="padding: 5px 8px; text-align: right; font-weight: 800; color: #047857;">${formatCurrency(dp.amount)}</td>
                    <td style="padding: 5px 8px; text-align: center;">
                      <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 700; background: ${
                        dp.paymentMethod === 'phonepe' ? '#e0f2fe; color: #0369a1;' : '#dcfce7; color: #15803d;'
                      }">
                        ${dp.paymentMethod === 'phonepe' ? 'PhonePe' : 'Cash'}
                      </span>
                    </td>
                    <td style="padding: 5px 8px; text-align: right; color: #64748b;">${formatCurrency(dp.previousDue)}</td>
                    <td style="padding: 5px 8px; text-align: right; font-weight: 700; color: ${
                      dp.remainingDue > 0 ? '#e11d48' : '#15803d'
                    };">${formatCurrency(dp.remainingDue)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          `
              : ''
          }

          ${
            expenses.length > 0
              ? `
          <!-- DAILY EXPENSES REGISTER -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px; display: flex; justify-content: space-between;">
              <span>${duePayments.length > 0 ? '৫' : '৪'}. দৈনিক দোকান পরিচালন খরচ (Daily Shop Expenses)</span>
              <span style="font-size: 11px; color: #b45309; font-weight: 700;">মোট খরচ: ${formatCurrency(summary.totalExpenses || 0)}</span>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 10px; text-align: left;">
              <thead>
                <tr style="background: #fffbeb; border-top: 1px solid #fde68a; border-bottom: 1px solid #fde68a;">
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e;">#</th>
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e;">সময়</th>
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e;">খরচের বিবরণ (Title)</th>
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e;">ক্যাটাগরি</th>
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e;">প্রাপক / দোকানদার</th>
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e;">ভাউচার #</th>
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e; text-align: right;">টাকা (Amount)</th>
                  <th style="padding: 6px 8px; font-weight: 700; color: #92400e; text-align: center;">মাধ্যম</th>
                </tr>
              </thead>
              <tbody>
                ${expenses
                  .map(
                    (exp, idx) => `
                  <tr style="border-bottom: 1px solid #e2e8f0; background: ${idx % 2 === 0 ? '#ffffff' : '#fffdf5'};">
                    <td style="padding: 5px 8px; color: #64748b;">${idx + 1}</td>
                    <td style="padding: 5px 8px;">${new Date(exp.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}</td>
                    <td style="padding: 5px 8px; font-weight: 700; color: #0f172a;">${exp.title}</td>
                    <td style="padding: 5px 8px; color: #b45309; font-weight: 600;">${exp.category}</td>
                    <td style="padding: 5px 8px; color: #475569;">${exp.vendorName || '-'}</td>
                    <td style="padding: 5px 8px; color: #64748b; font-family: monospace;">${exp.receiptNo || '-'}</td>
                    <td style="padding: 5px 8px; text-align: right; font-weight: 800; color: #b45309;">${formatCurrency(exp.amount)}</td>
                    <td style="padding: 5px 8px; text-align: center;">
                      <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 700; background: ${
                        exp.paymentMethod === 'phonepe' ? '#e0f2fe; color: #0369a1;' : '#dcfce7; color: #15803d;'
                      }">
                        ${exp.paymentMethod === 'phonepe' ? 'PhonePe' : 'Cash'}
                      </span>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          `
              : ''
          }

          <!-- OFFICIAL SIGNATURES & VERIFICATION -->
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #cbd5e1; display: flex; justify-content: space-between; align-items: flex-end; font-size: 11px;">
            <div style="text-align: center; width: 180px;">
              <div style="border-bottom: 1px solid #94a3b8; margin-bottom: 6px; padding-bottom: 24px;"></div>
              <div style="font-weight: 700; color: #334155;">ক্যাশিয়ার / প্রস্তুতকারকের স্বাক্ষর</div>
              <div style="font-size: 9px; color: #94a3b8;">Cashier Signature</div>
            </div>

            <div style="text-align: center; color: #64748b; font-size: 10px;">
              <div style="font-weight: 700; color: #0f172a;">SAHA CHICKEN SHOP 🐥 POS অটোমেটেড ডকুমেন্ট</div>
              <div>Computer Generated Daily Financial Ledger</div>
            </div>

            <div style="text-align: center; width: 180px;">
              <div style="border-bottom: 1px solid #94a3b8; margin-bottom: 6px; padding-bottom: 24px;"></div>
              <div style="font-weight: 700; color: #334155;">দোকান স্বত্বাধিকারী / ম্যানেজার</div>
              <div style="font-size: 9px; color: #94a3b8;">Authorized Signatory</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  iframeDoc.open();
  iframeDoc.write(reportHTML);
  iframeDoc.close();

  // Allow iframe DOM rendering
  await new Promise((resolve) => setTimeout(resolve, 150));

  try {
    const targetElement = iframeDoc.body;
    const canvas = await html2canvas(targetElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 800,
      windowHeight: targetElement.scrollHeight,
      onclone: (clonedDoc) => {
        // Strip any external style sheets that could contain modern color spaces
        const stylesheets = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
        stylesheets.forEach((sheet) => {
          if (sheet.textContent && sheet.textContent.includes('oklch')) {
            sheet.remove();
          }
        });
      },
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`Saha_Chicken_Shop_POS_${dayRecord.date}.pdf`);
  } catch (err) {
    console.error('Error generating PDF report:', err);
    // Fallback: Trigger browser print
    window.print();
  } finally {
    if (iframe.parentNode) {
      document.body.removeChild(iframe);
    }
  }
};

