import { DayRecord, ProductId, StockSummary, SaleItem, ReturnItem, RestockItem } from '../types';
import { PRODUCTS } from './storage';

export interface DailyFinancialSummary {
  date: string;
  totalSalesCount: number;
  totalWeightSoldKg: number;
  totalRevenue: number;
  totalCostOfGoodsSold: number;
  grossProfit: number;
  profitMarginPercent: number;
  totalDiscountGiven: number;
  totalDueCarried: number;
  totalDueCollected: number;
  totalDueCash: number;
  totalDuePhonePe: number;
  totalRestockCost: number;
  totalReturnRefunds: number;
  totalPhonePeReceived: number;
  totalPhonePeDeductedReturns: number;
  netPhonePeBalance: number;
  totalCashReceived: number;
  totalCashDeductedReturns: number;
  netCashBalance: number;
  // Daily Operating Expenses
  totalExpenses: number;
  cashExpenses: number;
  phonepeExpenses: number;
  netCashAfterExpenses: number;
  netPhonePeAfterExpenses: number;
  netOperatingProfit: number;
  stocks: Record<ProductId, StockSummary>;
}

export const calculateProductStockSummary = (
  dayRecord: DayRecord,
  productId: ProductId
): StockSummary => {
  const prodConfig = PRODUCTS.find((p) => p.id === productId)!;
  const stockConfig = dayRecord.stocks[productId] || {
    productId,
    openingStockKg: 0,
    costPricePerKg: prodConfig.defaultCostPrice,
    sellingPricePerKg: prodConfig.defaultSellPrice,
  };

  const restocks = dayRecord.restocks.filter((r) => r.productId === productId);
  const restockedKg = restocks.reduce((sum, r) => sum + r.weightKg, 0);
  const totalInKg = stockConfig.openingStockKg + restockedKg;

  const sales = dayRecord.sales.filter((s) => s.productId === productId);
  const soldKg = sales.reduce((sum, s) => sum + s.weightKg, 0);

  const returns = dayRecord.returns.filter((r) => r.productId === productId);
  const returnedKg = returns.reduce((sum, r) => sum + r.weightKg, 0);

  // Remaining stock available in shop
  const currentStockKg = totalInKg - soldKg + returnedKg;

  const totalSalesAmount = sales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalDiscount = sales.reduce((sum, s) => sum + (s.discount || 0), 0);
  const totalDue = sales.reduce((sum, s) => sum + (s.dueAmount || 0), 0);

  // Payment Breakdown for this product
  let cashReceived = 0;
  let phonepeReceived = 0;

  sales.forEach((s) => {
    if (s.paymentMethod === 'cash') {
      cashReceived += s.paidAmount;
    } else if (s.paymentMethod === 'phonepe') {
      phonepeReceived += s.paidAmount;
    } else if (s.paymentMethod === 'split') {
      cashReceived += s.cashAmount || 0;
      phonepeReceived += s.phonepeAmount || 0;
    }
  });

  // Returns deduction breakdown (Specifically PhonePe for White Chicken or as selected)
  let phonepeDeductedReturns = 0;
  let cashDeductedReturns = 0;

  returns.forEach((r) => {
    if (r.deductFrom === 'phonepe') {
      phonepeDeductedReturns += r.totalRefundAmount;
    } else {
      cashDeductedReturns += r.totalRefundAmount;
    }
  });

  const netPhonepeAmount = phonepeReceived - phonepeDeductedReturns;
  const netCashAmount = cashReceived - cashDeductedReturns;

  const costOfSoldGoods = soldKg * stockConfig.costPricePerKg;
  const estimatedProfit = totalSalesAmount - totalDiscount - costOfSoldGoods - (phonepeDeductedReturns + cashDeductedReturns);

  return {
    productId,
    nameEn: prodConfig.nameEn,
    nameBn: prodConfig.nameBn,
    openingKg: stockConfig.openingStockKg,
    restockedKg,
    totalInKg,
    soldKg,
    returnedKg,
    currentStockKg,
    costPricePerKg: stockConfig.costPricePerKg,
    sellingPricePerKg: stockConfig.sellingPricePerKg,
    totalSalesAmount,
    totalDiscount,
    totalDue,
    cashReceived,
    phonepeReceived,
    phonepeDeductedReturns,
    cashDeductedReturns,
    netPhonepeAmount,
    netCashAmount,
    costOfSoldGoods,
    estimatedProfit,
  };
};

export const calculateDailySummary = (dayRecord: DayRecord): DailyFinancialSummary => {
  const localSummary = calculateProductStockSummary(dayRecord, 'local_chicken');
  const whiteSummary = calculateProductStockSummary(dayRecord, 'white_chicken');

  const totalSalesCount = dayRecord.sales.length;
  const totalWeightSoldKg = localSummary.soldKg + whiteSummary.soldKg;
  const totalRevenue = localSummary.totalSalesAmount + whiteSummary.totalSalesAmount;
  const totalDiscountGiven = localSummary.totalDiscount + whiteSummary.totalDiscount;
  const totalDueCarried = localSummary.totalDue + whiteSummary.totalDue;
  const totalCostOfGoodsSold = localSummary.costOfSoldGoods + whiteSummary.costOfSoldGoods;

  const totalRestockCost = dayRecord.restocks.reduce((sum, r) => sum + r.totalCost, 0);
  const totalReturnRefunds = dayRecord.returns.reduce((sum, r) => sum + r.totalRefundAmount, 0);

  // Due collections received on this date
  const duePayments = dayRecord.duePayments || [];
  const totalDueCollected = duePayments.reduce((sum, dp) => sum + dp.amount, 0);
  let totalDueCash = 0;
  let totalDuePhonePe = 0;
  duePayments.forEach((dp) => {
    if (dp.paymentMethod === 'cash') {
      totalDueCash += dp.amount;
    } else if (dp.paymentMethod === 'phonepe') {
      totalDuePhonePe += dp.amount;
    }
  });

  const totalPhonePeReceived = localSummary.phonepeReceived + whiteSummary.phonepeReceived + totalDuePhonePe;
  const totalPhonePeDeductedReturns = localSummary.phonepeDeductedReturns + whiteSummary.phonepeDeductedReturns;
  const netPhonePeBalance = totalPhonePeReceived - totalPhonePeDeductedReturns;

  const totalCashReceived = localSummary.cashReceived + whiteSummary.cashReceived + totalDueCash;
  const totalCashDeductedReturns = localSummary.cashDeductedReturns + whiteSummary.cashDeductedReturns;
  const netCashBalance = totalCashReceived - totalCashDeductedReturns;

  // Daily Operating Expenses calculations
  const rawExpenses = (dayRecord.expenses || dayRecord.dailyExpenses || []);
  const totalExpenses = rawExpenses.reduce((sum, e) => sum + e.amount, 0);
  let cashExpenses = 0;
  let phonepeExpenses = 0;
  rawExpenses.forEach((e) => {
    if ((e as any).paymentMethod === 'phonepe') {
      phonepeExpenses += e.amount;
    } else {
      cashExpenses += e.amount; // defaults to cash drawer
    }
  });

  const netCashAfterExpenses = netCashBalance - cashExpenses;
  const netPhonePeAfterExpenses = netPhonePeBalance - phonepeExpenses;

  const grossProfit = totalRevenue - totalDiscountGiven - totalCostOfGoodsSold - totalReturnRefunds;
  const netOperatingProfit = grossProfit - totalExpenses;
  const profitMarginPercent = totalRevenue > 0 ? (grossProfit / (totalRevenue - totalDiscountGiven || 1)) * 100 : 0;

  return {
    date: dayRecord.date,
    totalSalesCount,
    totalWeightSoldKg,
    totalRevenue,
    totalCostOfGoodsSold,
    grossProfit,
    profitMarginPercent,
    totalDiscountGiven,
    totalDueCarried,
    totalDueCollected,
    totalDueCash,
    totalDuePhonePe,
    totalRestockCost,
    totalReturnRefunds,
    totalPhonePeReceived,
    totalPhonePeDeductedReturns,
    netPhonePeBalance,
    totalCashReceived,
    totalCashDeductedReturns,
    netCashBalance,
    totalExpenses,
    cashExpenses,
    phonepeExpenses,
    netCashAfterExpenses,
    netPhonePeAfterExpenses,
    netOperatingProfit,
    stocks: {
      local_chicken: localSummary,
      white_chicken: whiteSummary,
    },
  };
};

export interface RangeFinancialSummary {
  startDate: string;
  endDate: string;
  daysCount: number;
  totalRevenue: number;
  totalDiscountGiven: number;
  totalDueCarried: number;
  totalCostOfGoodsSold: number;
  totalGrossProfit: number;
  totalExpenses: number;
  totalNetOperatingProfit: number;
  totalWeightSoldKg: number;
  totalSalesTransactions: number;
  totalPhonePeReceived: number;
  totalPhonePeDeductedReturns: number;
  netPhonePeBalance: number;
  totalCashReceived: number;
  totalCashDeductedReturns: number;
  netCashBalance: number;
  netCashAfterExpenses: number;
  netPhonePeAfterExpenses: number;
  localChicken: {
    weightSoldKg: number;
    revenue: number;
    cost: number;
    profit: number;
  };
  whiteChicken: {
    weightSoldKg: number;
    revenue: number;
    cost: number;
    profit: number;
    phonepeDeductions: number;
  };
  dailyTrend: {
    date: string;
    revenue: number;
    cost: number;
    profit: number;
    expenses: number;
    netProfit: number;
    weightKg: number;
  }[];
}

export const calculateRangeSummary = (
  records: Record<string, DayRecord>,
  startDate: string,
  endDate: string
): RangeFinancialSummary => {
  const dates = Object.keys(records)
    .filter((d) => (!startDate || d >= startDate) && (!endDate || d <= endDate))
    .sort();

  let totalRevenue = 0;
  let totalDiscountGiven = 0;
  let totalDueCarried = 0;
  let totalCostOfGoodsSold = 0;
  let totalGrossProfit = 0;
  let totalExpenses = 0;
  let totalNetOperatingProfit = 0;
  let totalWeightSoldKg = 0;
  let totalSalesTransactions = 0;
  let totalPhonePeReceived = 0;
  let totalPhonePeDeductedReturns = 0;
  let totalCashReceived = 0;
  let totalCashDeductedReturns = 0;
  let totalCashExpenses = 0;
  let totalPhonePeExpenses = 0;

  const localChicken = { weightSoldKg: 0, revenue: 0, cost: 0, profit: 0 };
  const whiteChicken = { weightSoldKg: 0, revenue: 0, cost: 0, profit: 0, phonepeDeductions: 0 };

  const dailyTrend: { date: string; revenue: number; cost: number; profit: number; expenses: number; netProfit: number; weightKg: number }[] = [];

  dates.forEach((dateKey) => {
    const day = records[dateKey];
    if (!day) return;
    const summary = calculateDailySummary(day);

    totalRevenue += summary.totalRevenue;
    totalDiscountGiven += summary.totalDiscountGiven;
    totalDueCarried += summary.totalDueCarried;
    totalCostOfGoodsSold += summary.totalCostOfGoodsSold;
    totalGrossProfit += summary.grossProfit;
    totalExpenses += summary.totalExpenses;
    totalNetOperatingProfit += summary.netOperatingProfit;
    totalWeightSoldKg += summary.totalWeightSoldKg;
    totalSalesTransactions += summary.totalSalesCount;
    totalPhonePeReceived += summary.totalPhonePeReceived;
    totalPhonePeDeductedReturns += summary.totalPhonePeDeductedReturns;
    totalCashReceived += summary.totalCashReceived;
    totalCashDeductedReturns += summary.totalCashDeductedReturns;
    totalCashExpenses += summary.cashExpenses;
    totalPhonePeExpenses += summary.phonepeExpenses;

    const loc = summary.stocks.local_chicken;
    localChicken.weightSoldKg += loc.soldKg;
    localChicken.revenue += loc.totalSalesAmount;
    localChicken.cost += loc.costOfSoldGoods;
    localChicken.profit += loc.estimatedProfit;

    const wht = summary.stocks.white_chicken;
    whiteChicken.weightSoldKg += wht.soldKg;
    whiteChicken.revenue += wht.totalSalesAmount;
    whiteChicken.cost += wht.costOfSoldGoods;
    whiteChicken.profit += wht.estimatedProfit;
    whiteChicken.phonepeDeductions += wht.phonepeDeductedReturns;

    dailyTrend.push({
      date: dateKey,
      revenue: summary.totalRevenue,
      cost: summary.totalCostOfGoodsSold,
      profit: summary.grossProfit,
      expenses: summary.totalExpenses,
      netProfit: summary.netOperatingProfit,
      weightKg: summary.totalWeightSoldKg,
    });
  });

  const netCashBalance = totalCashReceived - totalCashDeductedReturns;
  const netPhonePeBalance = totalPhonePeReceived - totalPhonePeDeductedReturns;

  return {
    startDate: dates[0] || startDate,
    endDate: dates[dates.length - 1] || endDate,
    daysCount: dates.length,
    totalRevenue,
    totalDiscountGiven,
    totalDueCarried,
    totalCostOfGoodsSold,
    totalGrossProfit,
    totalExpenses,
    totalNetOperatingProfit,
    totalWeightSoldKg,
    totalSalesTransactions,
    totalPhonePeReceived,
    totalPhonePeDeductedReturns,
    netPhonePeBalance,
    totalCashReceived,
    totalCashDeductedReturns,
    netCashBalance,
    netCashAfterExpenses: netCashBalance - totalCashExpenses,
    netPhonePeAfterExpenses: netPhonePeBalance - totalPhonePeExpenses,
    localChicken,
    whiteChicken,
    dailyTrend,
  };
};

export const exportSalesToCSV = (sales: SaleItem[], date: string): string => {
  const headers = ['Sale ID', 'Date', 'Time', 'Product', 'Weight (KG)', 'Rate (৳/KG)', 'Total (৳)', 'Payment Method', 'Paid (৳)', 'Customer', 'Notes'];
  const rows = sales.map((s) => [
    s.id,
    s.date,
    new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    `"${s.productNameEn} (${s.productNameBn})"`,
    s.weightKg.toFixed(2),
    s.pricePerKg,
    s.totalAmount,
    s.paymentMethod,
    s.paidAmount,
    `"${s.customerName || 'Walk-in'}"`,
    `"${s.notes || ''}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  return csvContent;
};
