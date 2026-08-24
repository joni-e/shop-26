import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductId, PaymentMethod, ClientProfile } from '../types';
import confetti from 'canvas-confetti';
import {
  Scale,
  Sparkles,
  Layers,
  Banknote,
  Smartphone,
  CheckCircle2,
  X,
  User,
  Phone,
  MapPin,
  Search,
  FileText,
  AlertCircle,
  Clock,
  BookOpen,
  Users,
  Check,
  ChevronDown,
  ChevronUp,
  Tag,
  BadgePercent,
  PlusCircle,
  Coins,
  ArrowLeftRight,
  RotateCcw,
} from 'lucide-react';
import { formatCurrency, formatWeight } from '../utils/storage';

export const QuickSaleModal: React.FC = () => {
  const {
    isQuickSaleOpen,
    closeQuickSale,
    selectedProductForSale,
    saleToEdit,
    currentDaySummary,
    saveSale,
    clients,
    language,
  } = useShop();

  const [step, setStep] = useState<'select_product' | 'fill_form'>('select_product');
  const [selectedProduct, setSelectedProduct] = useState<ProductId>('white_chicken');

  // Form fields
  const [weightKg, setWeightKg] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [paidAmountInput, setPaidAmountInput] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  // Initially select discount
  const [adjustmentType, setAdjustmentType] = useState<'due' | 'discount' | 'none'>('discount');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Customer Details section collapsible state - initially collapsed
  const [isCustomerDetailsOpen, setIsCustomerDetailsOpen] = useState<boolean>(false);

  // Client search & dropdown state
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState<boolean>(false);
  const [clientSearchQuery, setClientSearchQuery] = useState<string>('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get active product details and stock
  const productStockSummary = currentDaySummary.stocks[selectedProduct];
  const activeRate = productStockSummary ? productStockSummary.sellingPricePerKg : 200;

  // Auto-calculated amount (strictly read-only)
  const numericWeight = parseFloat(weightKg) || 0;
  const rawTotalAmount = Math.round(numericWeight * activeRate);

  const numericPaid = parseFloat(paidAmountInput);
  const userEnteredPaid = isNaN(numericPaid) ? 0 : Math.max(0, numericPaid);
  const amountShortfall = Math.max(0, rawTotalAmount - userEnteredPaid);
  const changeToReturn = userEnteredPaid > rawTotalAmount && rawTotalAmount > 0 ? userEnteredPaid - rawTotalAmount : 0;

  // Filter clients for search dropdown
  const filteredClients = useMemo(() => {
    if (!clientSearchQuery.trim()) return clients;
    const q = clientSearchQuery.toLowerCase();
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
    );
  }, [clients, clientSearchQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsClientDropdownOpen(false);
      }
    };
    if (isClientDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isClientDropdownOpen]);

  // Sync state when modal opens or edits
  useEffect(() => {
    if (!isQuickSaleOpen) return;

    if (saleToEdit) {
      // Editing existing sale
      setSelectedProduct(saleToEdit.productId);
      setWeightKg(saleToEdit.weightKg.toString());
      setPaymentMethod(saleToEdit.paymentMethod);
      setPaidAmountInput(saleToEdit.paidAmount.toString());
      setCustomerName(saleToEdit.customerName || '');
      setCustomerPhone(saleToEdit.customerPhone || '');
      setCustomerAddress(saleToEdit.customerAddress || '');
      setNotes(saleToEdit.notes || '');

      if (saleToEdit.dueAmount > 0) {
        setAdjustmentType('due');
        setIsCustomerDetailsOpen(true);
      } else if (saleToEdit.discount > 0) {
        setAdjustmentType('discount');
        setIsCustomerDetailsOpen(Boolean(saleToEdit.customerName || saleToEdit.customerPhone));
      } else {
        setAdjustmentType('discount');
        setIsCustomerDetailsOpen(Boolean(saleToEdit.customerName || saleToEdit.customerPhone));
      }
      setStep('fill_form');
    } else if (selectedProductForSale) {
      // Direct open with preselected product
      setSelectedProduct(selectedProductForSale);
      setWeightKg('');
      setPaidAmountInput('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      setNotes('');
      setAdjustmentType('discount'); // Initially select discount
      setIsCustomerDetailsOpen(false); // Initially collapsed
      setErrorMessage('');
      setStep('fill_form');
    } else {
      // Open selector first
      setStep('select_product');
      setWeightKg('');
      setPaidAmountInput('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      setNotes('');
      setAdjustmentType('discount'); // Initially select discount
      setIsCustomerDetailsOpen(false); // Initially collapsed
      setErrorMessage('');
    }
  }, [isQuickSaleOpen, selectedProductForSale, saleToEdit]);

  // When weight changes on fresh sale, keep paidAmount synced to rawTotalAmount
  useEffect(() => {
    if (!saleToEdit && rawTotalAmount > 0) {
      // If user hasn't explicitly entered a different amount
      if (paidAmountInput === '' || paidAmountInput === '0') {
        setPaidAmountInput(rawTotalAmount.toString());
      }
    }
  }, [rawTotalAmount, saleToEdit]);

  // Auto-detect shortfall and ensure discount is selected initially if shortfall appears
  useEffect(() => {
    if (rawTotalAmount > 0 && userEnteredPaid < rawTotalAmount) {
      if (adjustmentType === 'none') {
        // Default to discount mode initially when user enters less money
        setAdjustmentType('discount');
      }
    }
  }, [userEnteredPaid, rawTotalAmount, adjustmentType]);

  if (!isQuickSaleOpen) return null;

  const handleSelectProduct = (prodId: ProductId) => {
    setSelectedProduct(prodId);
    setStep('fill_form');
  };

  const handleQuickWeightAdd = (addedKg: number) => {
    const current = parseFloat(weightKg) || 0;
    const nextVal = (current + addedKg).toFixed(2);
    setWeightKg(parseFloat(nextVal).toString());
    setErrorMessage('');
  };

  const handleQuickWeightSet = (exactKg: number) => {
    setWeightKg(exactKg.toString());
    setErrorMessage('');
  };

  const handleSelectClient = (client: ClientProfile) => {
    setCustomerName(client.name);
    if (client.phone && client.phone !== 'N/A') {
      setCustomerPhone(client.phone);
    }
    if (client.address) {
      setCustomerAddress(client.address);
    }
    setIsCustomerDetailsOpen(true);
    setIsClientDropdownOpen(false);
    setClientSearchQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericWeight <= 0) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে সঠিক ওজন (KG) লিখুন।' : 'Please enter a valid weight in KG.');
      return;
    }

    const isDueMode = adjustmentType === 'due' && amountShortfall > 0;
    const isDiscountMode = adjustmentType === 'discount' && amountShortfall > 0;

    // Validate mandatory fields for Due sale
    if (isDueMode) {
      if (!customerName.trim()) {
        setErrorMessage(
          language === 'bn'
            ? 'বাকি বিক্রয়ের জন্য গ্রাহকের নাম আবশ্যক!'
            : 'Customer Name is required for Due (বাকি) sale!'
        );
        return;
      }
      if (!customerPhone.trim()) {
        setErrorMessage(
          language === 'bn'
            ? 'বাকি বিক্রয়ের জন্য মোবাইল নম্বর আবশ্যক!'
            : 'Customer Mobile Number is required for Due (বাকি) sale!'
        );
        return;
      }
    }

    const prodInfo =
      selectedProduct === 'local_chicken'
        ? { nameEn: 'Local Chicken', nameBn: 'লোকাল মুরগি' }
        : { nameEn: 'White Chicken', nameBn: 'সাদা মুরগি' };

    let discount = 0;
    let payableAmount = rawTotalAmount;
    let actualPaid = userEnteredPaid;
    let dueAmount = 0;

    if (isDiscountMode) {
      discount = amountShortfall;
      payableAmount = Math.max(0, rawTotalAmount - discount);
      actualPaid = payableAmount;
      dueAmount = 0;
    } else if (isDueMode) {
      discount = 0;
      payableAmount = rawTotalAmount;
      actualPaid = userEnteredPaid;
      dueAmount = amountShortfall;
    } else {
      // Full payment or direct match
      discount = 0;
      payableAmount = rawTotalAmount;
      actualPaid = userEnteredPaid >= rawTotalAmount ? rawTotalAmount : userEnteredPaid;
      dueAmount = Math.max(0, payableAmount - actualPaid);
    }

    let cashAmt = 0;
    let phonepeAmt = 0;
    if (paymentMethod === 'cash') {
      cashAmt = actualPaid;
    } else if (paymentMethod === 'phonepe') {
      phonepeAmt = actualPaid;
    } else {
      // Split 50/50
      cashAmt = Math.round(actualPaid / 2);
      phonepeAmt = actualPaid - cashAmt;
    }

    saveSale({
      ...(saleToEdit ? { id: saleToEdit.id } : {}),
      productId: selectedProduct,
      productNameEn: prodInfo.nameEn,
      productNameBn: prodInfo.nameBn,
      weightKg: numericWeight,
      pricePerKg: activeRate,
      totalAmount: rawTotalAmount,
      discount,
      payableAmount,
      paidAmount: actualPaid,
      dueAmount,
      adjustmentType: isDiscountMode ? 'discount' : isDueMode ? 'due' : 'none',
      paymentMethod,
      cashAmount: cashAmt,
      phonepeAmount: phonepeAmt,
      customerName: customerName.trim() || undefined,
      customerPhone: customerPhone.trim() || undefined,
      customerAddress: customerAddress.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    // Trigger celebratory confetti effect
    try {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        id="quick-sale-modal-container"
        className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                <span>
                  {saleToEdit
                    ? language === 'bn'
                      ? 'বিক্রয় সম্পাদনা'
                      : 'Edit Sale'
                    : language === 'bn'
                    ? 'নতুন বিক্রয় এন্ট্রি'
                    : 'Quick Sale Entry'}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                {step === 'select_product'
                  ? language === 'bn'
                    ? 'প্রথমে মুরগির আইটেম নির্বাচন করুন'
                    : 'Step 1: Choose Chicken Item'
                  : language === 'bn'
                  ? 'ওজন, প্রাপ্ত অর্থ ও বাকি/ছাড় হিসাব করুন'
                  : 'Step 2: Enter Weight, Payment & Due/Discount'}
              </p>
            </div>
          </div>

          <button
            id="close-sale-modal-btn"
            onClick={closeQuickSale}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 custom-scrollbar">
          {/* STEP 1: ITEM SELECTION WITH REMAINING WEIGHT & LIVE PRICE */}
          {step === 'select_product' && (
            <div className="space-y-4">
              <div className="text-xs font-semibold text-slate-300">
                {language === 'bn'
                  ? 'দোকানে বিদ্যমান স্টক ও দর অনুসারে নির্বাচন করুন:'
                  : 'Select product from available stock:'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Local Chicken Card */}
                {(() => {
                  const locSummary = currentDaySummary.stocks.local_chicken;
                  return (
                    <button
                      type="button"
                      id="select-item-local-chicken"
                      onClick={() => handleSelectProduct('local_chicken')}
                      className="p-4 rounded-2xl border text-left transition-all bg-gradient-to-br from-slate-900 to-emerald-950/40 border-emerald-500/40 hover:border-emerald-400 hover:scale-[1.02] shadow-lg group cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          Desi
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {language === 'bn' ? 'লোকাল মুরগি' : 'Local Chicken'}
                      </h4>
                      <p className="text-xs text-slate-400 mb-3">
                        {language === 'bn' ? 'দেশি জাত' : 'Fresh Desi Chicken'}
                      </p>

                      <div className="space-y-1.5 pt-2 border-t border-slate-800">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">
                            {language === 'bn' ? 'অবশিষ্ট স্টক:' : 'Remaining Stock:'}
                          </span>
                          <span className="font-bold text-emerald-400">
                            {formatWeight(locSummary.currentStockKg)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">
                            {language === 'bn' ? 'বিক্রয় দর:' : 'Sell Rate:'}
                          </span>
                          <span className="font-bold text-amber-400">
                            {formatCurrency(locSummary.sellingPricePerKg, language)}/kg
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })()}

                {/* White Chicken Card */}
                {(() => {
                  const whtSummary = currentDaySummary.stocks.white_chicken;
                  return (
                    <button
                      type="button"
                      id="select-item-white-chicken"
                      onClick={() => handleSelectProduct('white_chicken')}
                      className="p-4 rounded-2xl border text-left transition-all bg-gradient-to-br from-slate-900 to-blue-950/40 border-blue-500/40 hover:border-blue-400 hover:scale-[1.02] shadow-lg group cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30 group-hover:bg-blue-500 group-hover:text-slate-950 transition-colors">
                          <Layers className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                          Broiler
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors">
                        {language === 'bn' ? 'সাদা মুরগি (পোল্ট্রি)' : 'White Chicken'}
                      </h4>
                      <p className="text-xs text-slate-400 mb-3">
                        {language === 'bn' ? 'ফার্মের ব্রয়লার' : 'Broiler Poultry'}
                      </p>

                      <div className="space-y-1.5 pt-2 border-t border-slate-800">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">
                            {language === 'bn' ? 'অবশিষ্ট স্টক:' : 'Remaining Stock:'}
                          </span>
                          <span className="font-bold text-blue-400">
                            {formatWeight(whtSummary.currentStockKg)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">
                            {language === 'bn' ? 'বিক্রয় দর:' : 'Sell Rate:'}
                          </span>
                          <span className="font-bold text-amber-400">
                            {formatCurrency(whtSummary.sellingPricePerKg, language)}/kg
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })()}
              </div>
            </div>
          )}

          {/* STEP 2: SALE FORM */}
          {step === 'fill_form' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product Header Pill & Switcher */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white ${
                      selectedProduct === 'local_chicken' ? 'bg-emerald-600' : 'bg-blue-600'
                    }`}
                  >
                    {selectedProduct === 'local_chicken' ? (
                      <Sparkles className="w-5 h-5" />
                    ) : (
                      <Layers className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <span className="text-sm font-bold text-white block">
                      {selectedProduct === 'local_chicken'
                        ? language === 'bn'
                          ? 'লোকাল মুরগি'
                          : 'Local Chicken'
                        : language === 'bn'
                        ? 'সাদা মুরগি (পোল্ট্রি)'
                        : 'White Chicken'}
                    </span>
                    <span className="text-xs text-amber-400 font-semibold">
                      {formatCurrency(activeRate, language)}/kg
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right text-[11px] text-slate-400 hidden sm:block">
                    <span>{language === 'bn' ? 'স্টক:' : 'Stock:'} </span>
                    <span className="font-bold text-slate-200">
                      {formatWeight(productStockSummary.currentStockKg)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('select_product')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium cursor-pointer"
                  >
                    {language === 'bn' ? 'পরিবর্তন' : 'Change'}
                  </button>
                </div>
              </div>

              {/* Weight Input + Quick Adders */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                  <span>
                    {language === 'bn' ? 'ওজন (Weight in KG):' : 'Weight (in KG):'}{' '}
                    <span className="text-rose-400">*</span>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {language === 'bn' ? 'যেমন: ১.৭৫ বা ২.৩ কেজি' : 'e.g. 1.75 or 2.3 kg'}
                  </span>
                </label>

                <div className="relative">
                  <input
                    id="sale-weight-input"
                    type="number"
                    step="0.01"
                    min="0.05"
                    max="999"
                    autoFocus
                    placeholder="0.00"
                    value={weightKg}
                    onChange={(e) => {
                      setWeightKg(e.target.value);
                      setErrorMessage('');
                    }}
                    className="w-full pl-4 pr-14 py-3.5 rounded-2xl bg-slate-950 border border-amber-500/40 text-white font-mono text-xl sm:text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-amber-400">
                    KG
                  </div>
                </div>

                {/* Quick Presets Buttons */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[0.5, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleQuickWeightSet(preset)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-semibold transition-colors active:scale-95 cursor-pointer"
                    >
                      {preset} kg
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleQuickWeightAdd(0.5)}
                    className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold cursor-pointer"
                  >
                    +0.5
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickWeightAdd(1.0)}
                    className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold cursor-pointer"
                  >
                    +1.0
                  </button>
                </div>
              </div>

              {/* AUTOMATICALLY CALCULATED AMOUNT (STRICTLY READ-ONLY FIELD AS REQUESTED) */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800/90 space-y-2 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    {language === 'bn'
                      ? 'মোট মূল্য (স্বয়ংক্রিয় হিসাব - পরিবর্তনযোগ্য নয়):'
                      : 'Total Amount (Calculated - Not Editable):'}
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono">
                    {numericWeight.toFixed(2)} kg × ৳{activeRate}
                  </span>
                </div>

                {/* Non-editable amount input view */}
                <div className="relative">
                  <input
                    id="calculated-amount-readonly-field"
                    type="text"
                    readOnly
                    value={rawTotalAmount > 0 ? formatCurrency(rawTotalAmount, language) : '৳0'}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 text-amber-400 font-bold text-xl sm:text-2xl cursor-not-allowed select-none shadow-inner"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 flex items-center gap-1">
                    <span>{language === 'bn' ? 'ফিক্সড' : 'Auto'}</span>
                  </div>
                </div>
              </div>

              {/* Payment Method Selector: Cash (নগদ) vs Phone Pay (ফোন পে) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-200 block">
                  {language === 'bn' ? 'পেমেন্ট মাধ্যম (Payment Method):' : 'Payment Method:'}
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {/* Cash Button */}
                  <button
                    type="button"
                    id="payment-method-cash-btn"
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-2xl border font-bold text-sm transition-all cursor-pointer ${
                      paymentMethod === 'cash'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/30'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>{language === 'bn' ? 'নগদ ক্যাশ (Cash)' : 'Cash (নগদ)'}</span>
                  </button>

                  {/* PhonePe Button */}
                  <button
                    type="button"
                    id="payment-method-phonepe-btn"
                    onClick={() => setPaymentMethod('phonepe')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-2xl border font-bold text-sm transition-all cursor-pointer ${
                      paymentMethod === 'phonepe'
                        ? 'bg-sky-500/20 border-sky-500 text-sky-300 shadow-md shadow-sky-950/40 ring-1 ring-sky-500/30'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>{language === 'bn' ? 'ফোন পে (PhonePe)' : 'Phone Pay (ফোন পে)'}</span>
                  </button>
                </div>
              </div>

              {/* Customer Received Amount Input & Dynamic Change Return */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <Banknote className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {language === 'bn' ? 'গ্রাহক থেকে প্রাপ্ত অর্থ (৳):' : 'Amount Received from Customer (৳):'}{' '}
                      <span className="text-amber-400">*</span>
                    </span>
                  </label>
                  {rawTotalAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => setPaidAmountInput(rawTotalAmount.toString())}
                      className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold cursor-pointer underline"
                    >
                      {language === 'bn' ? 'বিল পরিশোধ (৳' + rawTotalAmount + ')' : 'Full Bill (৳' + rawTotalAmount + ')'}
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    id="payment-paid-input"
                    type="number"
                    value={paidAmountInput}
                    onChange={(e) => {
                      setPaidAmountInput(e.target.value);
                      setErrorMessage('');
                    }}
                    placeholder={rawTotalAmount > 0 ? rawTotalAmount.toString() : '0'}
                    className={`w-full pl-4 pr-12 py-3.5 rounded-2xl bg-slate-950 text-white font-mono text-xl sm:text-2xl font-bold focus:outline-none transition-all ${
                      changeToReturn > 0
                        ? 'border-2 border-emerald-500/80 focus:ring-2 focus:ring-emerald-400 shadow-md shadow-emerald-950/40'
                        : amountShortfall > 0 && rawTotalAmount > 0
                        ? 'border border-amber-500/60 focus:ring-2 focus:ring-amber-400'
                        : 'border border-slate-700 focus:border-amber-400'
                    }`}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-base font-bold text-amber-400">
                    ৳
                  </div>
                </div>

                {/* Quick Currency Presets / Banknotes */}
                {rawTotalAmount > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setPaidAmountInput(rawTotalAmount.toString())}
                      className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-semibold cursor-pointer transition-transform active:scale-95"
                    >
                      {language === 'bn' ? 'ফিক্সড বিল (৳' + rawTotalAmount + ')' : 'Exact (৳' + rawTotalAmount + ')'}
                    </button>

                    {/* Next Rounded 50 / 100 */}
                    {rawTotalAmount % 50 !== 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPaidAmountInput((Math.ceil(rawTotalAmount / 50) * 50).toString())
                        }
                        className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-semibold cursor-pointer transition-colors"
                      >
                        ৳{Math.ceil(rawTotalAmount / 50) * 50}
                      </button>
                    )}

                    {/* 500 Taka Note Preset */}
                    {rawTotalAmount < 500 && (
                      <button
                        type="button"
                        onClick={() => setPaidAmountInput('500')}
                        className="px-2.5 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer flex items-center gap-1 transition-transform active:scale-95"
                      >
                        <span>৳৫০০ নোট</span>
                      </button>
                    )}

                    {/* 1000 Taka Note Preset */}
                    {rawTotalAmount < 1000 && (
                      <button
                        type="button"
                        onClick={() => setPaidAmountInput('1000')}
                        className="px-2.5 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer flex items-center gap-1 transition-transform active:scale-95"
                      >
                        <span>৳১০০০ নোট</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setPaidAmountInput('0');
                        setAdjustmentType('due');
                        setIsCustomerDetailsOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer ml-auto transition-colors"
                    >
                      {language === 'bn' ? 'সম্পূর্ণ বাকি (৳০)' : 'All Due (৳0)'}
                    </button>
                  </div>
                )}
              </div>

              {/* DYNAMIC CHANGE RETURN DISPLAY (WHEN RECEIVED AMOUNT IS HIGHER THAN TOTAL) */}
              {changeToReturn > 0 && (
                <div
                  id="change-return-dynamic-card"
                  className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-teal-950/60 to-slate-950 border-2 border-emerald-500/60 text-emerald-200 shadow-xl shadow-emerald-950/50 space-y-1.5 animate-in fade-in slide-in-from-top-2 duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                        <RotateCcw className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-bold text-emerald-300 block">
                          {language === 'bn' ? 'গ্রাহককে ফেরত দিন (Change Return):' : 'Change to Return:'}
                        </span>
                        <span className="text-[11px] text-slate-300 font-mono">
                          {language === 'bn'
                            ? `প্রাপ্ত অর্থ ৳${userEnteredPaid} − মোট মূল্য ৳${rawTotalAmount}`
                            : `Received ৳${userEnteredPaid} − Total ৳${rawTotalAmount}`}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tracking-tight block drop-shadow-md">
                        ৳{changeToReturn}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider">
                        {language === 'bn' ? 'ফেরতযোগ্য নগদ' : 'Cash Return'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* CONDITIONAL DUE / DISCOUNT SELECTION BUTTONS (WHEN RECEIVED < TOTAL) */}
              {rawTotalAmount > 0 && amountShortfall > 0 && (
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-amber-500/40 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <AlertCircle className="w-4 h-4 text-amber-400" />
                      <span>
                        {language === 'bn'
                          ? `পার্থক্য / কম রয়েছে: ${formatCurrency(amountShortfall, language)}`
                          : `Shortfall / Balance: ${formatCurrency(amountShortfall, language)}`}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {language === 'bn' ? 'হিসাবের ধরন নির্বাচন করুন:' : 'Select Mode:'}
                    </span>
                  </div>

                  {/* Two Buttons: DISCOUNT (Initially Selected) vs DUE */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* 1. DISCOUNT BUTTON (FIRST / INITIALLY SELECTED) */}
                    <button
                      type="button"
                      id="sale-adjustment-discount-btn"
                      onClick={() => {
                        setAdjustmentType('discount');
                        setErrorMessage('');
                      }}
                      className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                        adjustmentType === 'discount'
                          ? 'bg-purple-950/70 border-purple-500 text-purple-200 ring-2 ring-purple-500/50 shadow-lg shadow-purple-950/60 scale-[1.02]'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-purple-400 mb-0.5">
                        <BadgePercent className="w-4 h-4" />
                        <span>{language === 'bn' ? 'ছাড় (Discount)' : 'Discount (ছাড়)'}</span>
                      </div>
                      <span className="text-xs font-bold text-purple-300 font-mono">
                        {language === 'bn'
                          ? `বিশেষ ছাড়: ৳${amountShortfall}`
                          : `Discount: ৳${amountShortfall}`}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5">
                        {language === 'bn' ? 'দৈনিক হিসাবে কর্তন' : 'Daily shop discount'}
                      </span>
                    </button>

                    {/* 2. DUE BUTTON */}
                    <button
                      type="button"
                      id="sale-adjustment-due-btn"
                      onClick={() => {
                        setAdjustmentType('due');
                        setIsCustomerDetailsOpen(true); // Auto-open customer details for due
                        setErrorMessage('');
                      }}
                      className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                        adjustmentType === 'due'
                          ? 'bg-rose-950/70 border-rose-500 text-rose-200 ring-2 ring-rose-500/50 shadow-lg shadow-rose-950/60 scale-[1.02]'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-rose-400 mb-0.5">
                        <BookOpen className="w-4 h-4" />
                        <span>{language === 'bn' ? 'বাকি (Due)' : 'Due (বাকি)'}</span>
                      </div>
                      <span className="text-xs font-bold text-rose-300 font-mono">
                        {language === 'bn'
                          ? `দেনা থাকবে: ৳${amountShortfall}`
                          : `Due: ৳${amountShortfall}`}
                      </span>
                      <span className="text-[10px] text-rose-400/80 mt-0.5 font-semibold">
                        {language === 'bn' ? 'গ্রাহক তথ্য আবশ্যক' : 'Customer info required'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* DISCOUNT SUMMARY BANNER IF DISCOUNT SELECTED */}
              {adjustmentType === 'discount' && amountShortfall > 0 && (
                <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-2.5 animate-in fade-in duration-150">
                  <Tag className="w-4 h-4 shrink-0 text-purple-400" />
                  <span>
                    {language === 'bn'
                      ? `৳${amountShortfall} টাকা বিশেষ ছাড় হিসেবে গণ্য হবে। গ্রাহক থেকে কোনো অপরিশোধিত বাকি থাকবে না।`
                      : `৳${amountShortfall} will be registered as a shop discount. No customer due balance carried forward.`}
                  </span>
                </div>
              )}

              {/* COLLAPSIBLE CUSTOMER INFORMATION SECTION (INITIALLY COLLAPSED) */}
              <div
                id="collapsible-customer-section"
                className={`rounded-2xl border transition-all overflow-hidden ${
                  adjustmentType === 'due' && amountShortfall > 0
                    ? 'bg-slate-950/90 border-rose-500/40 shadow-lg shadow-rose-950/20'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                {/* Accordion Header / Toggle Button */}
                <div className="p-3.5 flex items-center justify-between gap-2 bg-slate-900/60 border-b border-slate-800/60">
                  <button
                    type="button"
                    id="toggle-customer-details-accordion"
                    onClick={() => setIsCustomerDetailsOpen(!isCustomerDetailsOpen)}
                    className="flex-1 flex items-center justify-between gap-2 text-left cursor-pointer group"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 group-hover:text-amber-300 transition-colors">
                        <User
                          className={`w-4 h-4 ${
                            adjustmentType === 'due' && amountShortfall > 0
                              ? 'text-rose-400'
                              : 'text-amber-400'
                          }`}
                        />
                        <span>{language === 'bn' ? 'গ্রাহকের বিবরণ' : 'Customer Details'}</span>
                      </div>

                      {/* Status indicator badge */}
                      {adjustmentType === 'due' && amountShortfall > 0 ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                          {language === 'bn' ? 'বাকি বিক্রয়ে আবশ্যক' : 'Required for Due'}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-normal">
                          ({language === 'bn' ? 'ঐচ্ছিক' : 'Optional'})
                        </span>
                      )}

                      {/* Preview summary chip when collapsed */}
                      {!isCustomerDetailsOpen && (customerName || customerPhone) && (
                        <span className="text-[11px] px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium truncate max-w-[160px]">
                          {customerName || customerPhone}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-white font-medium pr-1">
                      <span>{isCustomerDetailsOpen ? (language === 'bn' ? 'লুকান' : 'Collapse') : (language === 'bn' ? 'যোগ করুন' : 'Expand')}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isCustomerDetailsOpen ? 'rotate-180 text-amber-400' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {/* SEARCH & DROPDOWN BUTTON FOR SAVED CLIENTS */}
                  <div className="relative shrink-0" ref={dropdownRef}>
                    <button
                      type="button"
                      id="open-saved-clients-dropdown-btn"
                      onClick={() => setIsClientDropdownOpen(!isClientDropdownOpen)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer shadow-sm"
                    >
                      <Users className="w-3 h-3" />
                      <span className="hidden sm:inline">{language === 'bn' ? 'সংরক্ষিত গ্রাহক' : 'Saved Clients'}</span>
                      <span className="sm:hidden">{language === 'bn' ? 'খাতা' : 'Clients'}</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${
                          isClientDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {/* SAVED CLIENTS POPUP DROPDOWN WITH LIVE SEARCH */}
                    {isClientDropdownOpen && (
                      <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 overflow-hidden flex flex-col max-h-72 animate-in fade-in duration-150">
                        {/* Search Input in Dropdown */}
                        <div className="p-2.5 bg-slate-950 border-b border-slate-800">
                          <div className="relative">
                            <input
                              type="text"
                              autoFocus
                              placeholder={
                                language === 'bn'
                                  ? 'নাম বা মোবাইল দিয়ে খুঁজুন...'
                                  : 'Search by name or phone...'
                              }
                              value={clientSearchQuery}
                              onChange={(e) => setClientSearchQuery(e.target.value)}
                              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                            />
                            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>

                        {/* List of Saved Clients */}
                        <div className="overflow-y-auto custom-scrollbar p-1.5 divide-y divide-slate-800/60">
                          {filteredClients.length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-400">
                              {language === 'bn'
                                ? 'কোনো গ্রাহক পাওয়া যায়নি'
                                : 'No matching client found'}
                            </div>
                          ) : (
                            filteredClients.map((c) => (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => handleSelectClient(c)}
                                className="w-full text-left p-2.5 hover:bg-slate-800/80 rounded-xl transition-colors flex items-start justify-between gap-2 group cursor-pointer"
                              >
                                <div>
                                  <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                                    {c.name}
                                  </div>
                                  <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                    <Phone className="w-2.5 h-2.5 text-slate-500" />
                                    <span>{c.phone}</span>
                                  </div>
                                  {c.address && (
                                    <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                                      <MapPin className="w-2.5 h-2.5" />
                                      <span className="truncate max-w-[170px]">{c.address}</span>
                                    </div>
                                  )}
                                </div>

                                {c.totalDue !== undefined && c.totalDue > 0 ? (
                                  <span className="text-[10px] font-bold text-rose-400 bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-500/30 shrink-0">
                                    বাকি ৳{c.totalDue}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded shrink-0">
                                    ক্লিয়ার
                                  </span>
                                )}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Collapsible Body containing Inputs */}
                {isCustomerDetailsOpen && (
                  <div className="p-4 space-y-3 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Name Input */}
                      <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">
                          {language === 'bn' ? 'গ্রাহকের নাম:' : 'Customer Name:'}{' '}
                          {adjustmentType === 'due' && amountShortfall > 0 ? (
                            <span className="text-rose-400 font-bold">* আবশ্যক</span>
                          ) : (
                            <span className="text-slate-500 font-normal">
                              ({language === 'bn' ? 'ঐচ্ছিক' : 'Optional'})
                            </span>
                          )}
                        </label>
                        <div className="relative">
                          <input
                            id="customer-name-input"
                            type="text"
                            value={customerName}
                            onChange={(e) => {
                              setCustomerName(e.target.value);
                              setErrorMessage('');
                            }}
                            placeholder={language === 'bn' ? 'যেমন: করিম ভাই' : 'e.g. Karim Mia'}
                            className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 text-white text-sm focus:outline-none ${
                              adjustmentType === 'due' && amountShortfall > 0 && !customerName.trim()
                                ? 'border border-rose-500/60 focus:border-rose-400 ring-1 ring-rose-500/20'
                                : 'border border-slate-700 focus:border-amber-400'
                            }`}
                          />
                          <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Contact / Phone Input */}
                      <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1">
                          {language === 'bn' ? 'মোবাইল নম্বর:' : 'Mobile / Phone:'}{' '}
                          {adjustmentType === 'due' && amountShortfall > 0 ? (
                            <span className="text-rose-400 font-bold">* আবশ্যক</span>
                          ) : (
                            <span className="text-slate-500 font-normal">
                              ({language === 'bn' ? 'ঐচ্ছিক' : 'Optional'})
                            </span>
                          )}
                        </label>
                        <div className="relative">
                          <input
                            id="customer-phone-input"
                            type="text"
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(e.target.value);
                              setErrorMessage('');
                            }}
                            placeholder={language === 'bn' ? 'যেমন: 01711-xxxxxx' : '017xx-xxxxxx'}
                            className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 text-white text-sm focus:outline-none ${
                              adjustmentType === 'due' && amountShortfall > 0 && !customerPhone.trim()
                                ? 'border border-rose-500/60 focus:border-rose-400 ring-1 ring-rose-500/20'
                                : 'border border-slate-700 focus:border-amber-400'
                            }`}
                          />
                          <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    </div>

                    {/* Address Input (Extra Field) */}
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        {language === 'bn' ? 'ঠিকানা / এলাকা (অতিরিক্ত তথ্য):' : 'Address / Area (Extra Field):'}{' '}
                        <span className="text-slate-500 font-normal">
                          ({language === 'bn' ? 'ঐচ্ছিক' : 'Optional'})
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          id="customer-address-input"
                          type="text"
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          placeholder={
                            language === 'bn'
                              ? 'যেমন: কলেজ মোড়, উত্তর বাজার'
                              : 'e.g. College Mor, Main Bazaar'
                          }
                          className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-amber-400 focus:outline-none"
                        />
                        <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Notes */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">
                  {language === 'bn' ? 'মন্তব্য বা কাটিং নির্দেশ (ঐচ্ছিক):' : 'Notes / Cutting Instructions (Optional):'}
                </label>
                <div className="relative">
                  <input
                    id="sale-notes-input"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      language === 'bn'
                        ? 'কাটিং বা বিশেষ নির্দেশ...'
                        : 'Custom cut or packaging notes...'
                    }
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                  <FileText className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Error Alert Box */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2 animate-in fade-in duration-150">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span className="font-semibold">{errorMessage}</span>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={closeQuickSale}
                  className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-colors cursor-pointer"
                >
                  {language === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  id="save-sale-submit-btn"
                  className="flex-[2] py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-bold text-sm shadow-xl shadow-amber-950/40 flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5 text-slate-950" />
                  <span>
                    {saleToEdit
                      ? language === 'bn'
                        ? 'আপডেট করুন'
                        : 'Update Sale'
                      : language === 'bn'
                      ? 'বিক্রয় সম্পন্ন করুন'
                      : 'Complete Sale'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
