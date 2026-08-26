import { DayRecord, ProductConfig, AppTheme, ThemeConfig, ProductId, ClientProfile, SafetyStockThresholds, ExpenseCategory, ExpenseItem, SupplierProfile, SupplierTransaction } from '../types';

export const DEFAULT_PRODUCTS: ProductConfig[] = [
  {
    id: 'local_chicken',
    nameEn: 'Local Chicken',
    nameBn: 'লোকাল মুরগি (দেশি)',
    category: 'Desi Poultry',
    unitType: 'both',
    defaultCostPrice: 310,
    defaultSellPrice: 390,
    accentColor: '#10b981', // emerald
    gradientClass: 'from-emerald-500 to-teal-600',
    iconName: 'Sparkles',
    isCustom: false,
  },
  {
    id: 'white_chicken',
    nameEn: 'White Chicken',
    nameBn: 'সাদা মুরগি (ব্রয়লার)',
    category: 'Broiler Poultry',
    unitType: 'both',
    defaultCostPrice: 155,
    defaultSellPrice: 205,
    accentColor: '#3b82f6', // blue
    gradientClass: 'from-blue-500 to-indigo-600',
    iconName: 'Layers',
    isCustom: false,
  },
  {
    id: 'sonali_chicken',
    nameEn: 'Sonali Chicken',
    nameBn: 'সোনালি মুরগি (কক)',
    category: 'Sonali Poultry',
    unitType: 'both',
    defaultCostPrice: 240,
    defaultSellPrice: 300,
    accentColor: '#f59e0b', // amber
    gradientClass: 'from-amber-500 to-orange-600',
    iconName: 'Crown',
    isCustom: false,
  },
];

export const PRODUCTS_STORAGE_KEY = 'chicken_shop_products_list_v2';

export const loadStoredProducts = (): ProductConfig[] => {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to parse stored products', err);
  }
  saveStoredProducts(DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS;
};

export const saveStoredProducts = (products: ProductConfig[]) => {
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    console.error('Failed to save products list', err);
  }
};

// Export PRODUCTS as dynamic reference getter or default
export const PRODUCTS: ProductConfig[] = DEFAULT_PRODUCTS;

export interface ExpenseCategoryMeta {
  id: ExpenseCategory;
  nameBn: string;
  nameEn: string;
  iconName: string;
  colorClass: string;
  bgClass: string;
}

export const EXPENSE_CATEGORIES: ExpenseCategoryMeta[] = [
  {
    id: 'transport',
    nameBn: 'গাড়ি ভাড়া ও পরিবহন',
    nameEn: 'Transport & Logistics',
    iconName: 'Truck',
    colorClass: 'text-amber-400',
    bgClass: 'bg-amber-500/20 border-amber-500/30',
  },
  {
    id: 'labor',
    nameBn: 'কর্মচারী / লেবার মজুরি',
    nameEn: 'Staff & Labor Wages',
    iconName: 'Users',
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/20 border-emerald-500/30',
  },
  {
    id: 'ice',
    nameBn: 'বরফ কেনা',
    nameEn: 'Ice & Cooling',
    iconName: 'Snowflake',
    colorClass: 'text-cyan-400',
    bgClass: 'bg-cyan-500/20 border-cyan-500/30',
  },
  {
    id: 'packaging',
    nameBn: 'প্যাকিং ও পলি ব্যাগ',
    nameEn: 'Packaging & Bags',
    iconName: 'Package',
    colorClass: 'text-indigo-400',
    bgClass: 'bg-indigo-500/20 border-indigo-500/30',
  },
  {
    id: 'electricity',
    nameBn: 'বিদ্যুৎ ও ইউটিলিটি',
    nameEn: 'Electricity & Bills',
    iconName: 'Zap',
    colorClass: 'text-yellow-400',
    bgClass: 'bg-yellow-500/20 border-yellow-500/30',
  },
  {
    id: 'food',
    nameBn: 'চা-নাস্তা ও আপ্যায়ন',
    nameEn: 'Tea & Refreshment',
    iconName: 'Coffee',
    colorClass: 'text-orange-400',
    bgClass: 'bg-orange-500/20 border-orange-500/30',
  },
  {
    id: 'rent',
    nameBn: 'দোকান ভাড়া',
    nameEn: 'Shop Rent',
    iconName: 'Store',
    colorClass: 'text-purple-400',
    bgClass: 'bg-purple-500/20 border-purple-500/30',
  },
  {
    id: 'maintenance',
    nameBn: 'পরিষ্কার ও মেরামত',
    nameEn: 'Cleaning & Repairs',
    iconName: 'Wrench',
    colorClass: 'text-teal-400',
    bgClass: 'bg-teal-500/20 border-teal-500/30',
  },
  {
    id: 'other',
    nameBn: 'অন্যান্য বিবিধ খরচ',
    nameEn: 'General / Miscellaneous',
    iconName: 'Receipt',
    colorClass: 'text-slate-400',
    bgClass: 'bg-slate-500/20 border-slate-500/30',
  },
];

export const THEMES: ThemeConfig[] = [
  {
    id: 'emerald',
    name: 'Emerald Fresh',
    nameBn: 'তাজা সবুজ (Emerald)',
    gradientBg: 'from-emerald-950 via-slate-950 to-teal-950',
    primaryBg: 'bg-emerald-600',
    primaryText: 'text-emerald-400',
    borderAccent: 'border-emerald-500/30',
    cardBg: 'bg-slate-900/90 border-slate-800/80',
    badgeBg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    buttonGradient: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-950/50',
    activeNav: 'text-emerald-400 border-emerald-500',
  },
  {
    id: 'sunset',
    name: 'Sunset Amber',
    nameBn: 'সূর্যাস্ত গোল্ড (Sunset Amber)',
    gradientBg: 'from-amber-950 via-stone-950 to-orange-950',
    primaryBg: 'bg-amber-600',
    primaryText: 'text-amber-400',
    borderAccent: 'border-amber-500/30',
    cardBg: 'bg-stone-900/90 border-stone-800/80',
    badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    buttonGradient: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-lg shadow-amber-950/50',
    activeNav: 'text-amber-400 border-amber-500',
  },
  {
    id: 'royal',
    name: 'Royal Slate',
    nameBn: 'রয়্যাল নীল (Royal Slate)',
    gradientBg: 'from-slate-950 via-indigo-950 to-slate-950',
    primaryBg: 'bg-indigo-600',
    primaryText: 'text-indigo-400',
    borderAccent: 'border-indigo-500/30',
    cardBg: 'bg-slate-900/90 border-slate-800/80',
    badgeBg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
    buttonGradient: 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg shadow-indigo-950/50',
    activeNav: 'text-indigo-400 border-indigo-500',
  },
  {
    id: 'crimson',
    name: 'Crimson Ruby',
    nameBn: 'রুবি লাল (Crimson Ruby)',
    gradientBg: 'from-rose-950 via-zinc-950 to-red-950',
    primaryBg: 'bg-rose-600',
    primaryText: 'text-rose-400',
    borderAccent: 'border-rose-500/30',
    cardBg: 'bg-zinc-900/90 border-zinc-800/80',
    badgeBg: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
    buttonGradient: 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-lg shadow-rose-950/50',
    activeNav: 'text-rose-400 border-rose-500',
  },
  {
    id: 'ocean',
    name: 'Ocean Teal',
    nameBn: 'সমুদ্র নীল (Ocean Teal)',
    gradientBg: 'from-cyan-950 via-slate-950 to-sky-950',
    primaryBg: 'bg-cyan-600',
    primaryText: 'text-cyan-400',
    borderAccent: 'border-cyan-500/30',
    cardBg: 'bg-slate-900/90 border-slate-800/80',
    badgeBg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
    buttonGradient: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white shadow-lg shadow-cyan-950/50',
    activeNav: 'text-cyan-400 border-cyan-500',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Gold',
    nameBn: 'লাক্সারি ব্ল্যাক (Obsidian Gold)',
    gradientBg: 'from-neutral-950 via-neutral-900 to-black',
    primaryBg: 'bg-yellow-600',
    primaryText: 'text-yellow-400',
    borderAccent: 'border-yellow-500/30',
    cardBg: 'bg-neutral-900/90 border-neutral-800/80',
    badgeBg: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20',
    buttonGradient: 'bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-neutral-950 font-bold shadow-lg shadow-yellow-950/50',
    activeNav: 'text-yellow-400 border-yellow-500',
  },
];

export const getTodayDateString = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDateDisplay = (dateStr: string, lang: 'bn' | 'en' = 'en'): string => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
  
  if (lang === 'bn') {
    const monthsBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    const daysBn = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    return `${daysBn[dateObj.getDay()]}, ${day} ${monthsBn[Number(month) - 1]} ${year}`;
  }

  const options: Intl.DateTimeFormatOptions = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
  return dateObj.toLocaleDateString('en-US', options);
};

export const formatDateBangla = (dateStr: string, lang: 'bn' | 'en' = 'bn'): string => {
  return formatDateDisplay(dateStr, lang);
};

export const formatCurrency = (amount: number, lang: 'bn' | 'en' = 'en'): string => {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return `৳${formatted}`;
};

export const formatWeight = (kg: number): string => {
  return `${kg.toFixed(2)} kg`;
};

export const formatQuantity = (pcs?: number, lang: 'bn' | 'en' = 'bn'): string => {
  if (pcs === undefined || pcs === null) return '0 পিস';
  return lang === 'bn' ? `${pcs} পিস` : `${pcs} pcs`;
};

// Create default initial day record (supports zero initial stock)
export const createDefaultDayRecord = (dateStr: string, productConfigs?: ProductConfig[]): DayRecord => {
  const prods = productConfigs || loadStoredProducts();
  const initialStocks: Record<ProductId, any> = {};

  prods.forEach((p) => {
    initialStocks[p.id] = {
      productId: p.id,
      openingStockKg: p.id === 'white_chicken' ? 90.0 : p.id === 'local_chicken' ? 35.0 : 20.0,
      openingQuantityPcs: p.id === 'white_chicken' ? 45 : p.id === 'local_chicken' ? 25 : 15,
      costPricePerKg: p.defaultCostPrice,
      sellingPricePerKg: p.defaultSellPrice,
    };
  });

  return {
    date: dateStr,
    stocks: initialStocks,
    sales: [],
    restocks: [],
    returns: [],
    expenses: [],
  };
};

const STORAGE_KEY = 'chicken_shop_manager_records_v2';
const THEME_KEY = 'chicken_shop_manager_theme_v2';
const SOUND_KEY = 'chicken_shop_manager_sound_v2';

export const loadStoredTheme = (): AppTheme => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved && THEMES.some(t => t.id === saved)) {
      return saved as AppTheme;
    }
  } catch {
    // Ignore
  }
  return 'emerald';
};

export const saveStoredTheme = (theme: AppTheme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
};

export const loadStoredSoundSetting = (): boolean => {
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    return saved !== null ? saved === 'true' : true;
  } catch {
    return true;
  }
};

export const saveStoredSoundSetting = (enabled: boolean) => {
  try {
    localStorage.setItem(SOUND_KEY, String(enabled));
  } catch {
    // Ignore
  }
};

const SAFETY_THRESHOLDS_KEY = 'chicken_shop_manager_safety_thresholds_v2';

export const DEFAULT_SAFETY_THRESHOLDS: SafetyStockThresholds = {
  local_chicken: 10, // 10 kg safety threshold for local chicken
  white_chicken: 25, // 25 kg safety threshold for broiler chicken
};

export const loadStoredSafetyThresholds = (): SafetyStockThresholds => {
  try {
    const raw = localStorage.getItem(SAFETY_THRESHOLDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof parsed.local_chicken === 'number' &&
        typeof parsed.white_chicken === 'number'
      ) {
        return {
          local_chicken: Math.max(1, parsed.local_chicken),
          white_chicken: Math.max(1, parsed.white_chicken),
        };
      }
    }
  } catch {
    // Ignore
  }
  return DEFAULT_SAFETY_THRESHOLDS;
};

export const saveStoredSafetyThresholds = (thresholds: SafetyStockThresholds) => {
  try {
    localStorage.setItem(SAFETY_THRESHOLDS_KEY, JSON.stringify(thresholds));
  } catch (err) {
    console.error('Failed to save safety thresholds', err);
  }
};

// Seed realistic demo historical records if first time load
export const generateSeedData = (): Record<string, DayRecord> => {
  const records: Record<string, DayRecord> = {};
  const today = new Date();
  
  // Seed past 4 days plus today
  for (let i = 4; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    
    const isToday = i === 0;
    
    const dayRecord: DayRecord = {
      date: dateStr,
      stocks: {
        local_chicken: {
          productId: 'local_chicken',
          openingStockKg: isToday ? 42.0 : 38.0 + (i * 2),
          costPricePerKg: 310,
          sellingPricePerKg: 390,
        },
        white_chicken: {
          productId: 'white_chicken',
          openingStockKg: isToday ? 110.0 : 95.0 + (i * 5),
          costPricePerKg: 155,
          sellingPricePerKg: 205,
        },
      },
      sales: [],
      restocks: [
        {
          id: `restock_white_${dateStr}_1`,
          date: dateStr,
          timestamp: new Date(`${dateStr}T08:30:00`).getTime(),
          productId: 'white_chicken',
          weightKg: isToday ? 25.0 : 30.0,
          costPricePerKg: 155,
          totalCost: (isToday ? 25.0 : 30.0) * 155,
          supplierName: 'Mayer Doya Poultry Farm',
          notes: 'Fresh morning batch batch A',
        },
        {
          id: `restock_local_${dateStr}_1`,
          date: dateStr,
          timestamp: new Date(`${dateStr}T09:00:00`).getTime(),
          productId: 'local_chicken',
          weightKg: isToday ? 10.0 : 12.0,
          costPricePerKg: 310,
          totalCost: (isToday ? 10.0 : 12.0) * 310,
          supplierName: 'Village Desi Supplier',
          notes: 'Healthy Desi Chickens',
        },
      ],
      returns: [
        {
          id: `return_white_${dateStr}_1`,
          date: dateStr,
          timestamp: new Date(`${dateStr}T14:20:00`).getTime(),
          productId: 'white_chicken',
          weightKg: 2.2,
          refundRatePerKg: 205,
          totalRefundAmount: 2.2 * 205, // 451
          deductFrom: 'phonepe', // PhonePe return deduction
          customerName: 'Shahin Hotel & Biryani',
          reason: 'Excess order returned / Quality exchange',
        },
      ],
      expenses: [
        {
          id: `exp_${dateStr}_1`,
          date: dateStr,
          timestamp: new Date(`${dateStr}T09:30:00`).getTime(),
          title: 'সকালের বরফ কেনা (Ice for storage)',
          amount: 120,
          category: 'ice',
          paymentMethod: 'cash',
          notes: '২ স্ল্যাব বরফ খামারের জন্য',
        },
        {
          id: `exp_${dateStr}_2`,
          date: dateStr,
          timestamp: new Date(`${dateStr}T11:15:00`).getTime(),
          title: 'মুরগির ভ্যান ভাড়া (Van transport fare)',
          amount: 250,
          category: 'transport',
          paymentMethod: 'cash',
          notes: 'আড়ত থেকে দোকানে মুরগি আনা',
        },
        {
          id: `exp_${dateStr}_3`,
          date: dateStr,
          timestamp: new Date(`${dateStr}T13:00:00`).getTime(),
          title: 'চা-নাস্তা ও দোকান আপ্যায়ন',
          amount: 80,
          category: 'food',
          paymentMethod: 'phonepe',
          notes: 'দোকান স্টাফ ও খরিদ্দার চা',
        },
      ],
    };

    // Pre-populate realistic sales
    const sampleSales = [
      {
        cust: 'Kabir Mia (কবীর মিয়া)',
        prod: 'white_chicken' as ProductId,
        wt: 2.45,
        rate: 205,
        method: 'phonepe' as const,
        time: '09:15',
      },
      {
        cust: 'Anwar Hossain (আনোয়ার)',
        prod: 'local_chicken' as ProductId,
        wt: 1.65,
        rate: 390,
        method: 'cash' as const,
        time: '09:40',
      },
      {
        cust: 'Hotel Radhuni (হোটেল রাঁধুনী)',
        prod: 'white_chicken' as ProductId,
        wt: 12.8,
        rate: 205,
        method: 'phonepe' as const,
        time: '10:20',
      },
      {
        cust: 'Rupa Begum (রূপা বেগম)',
        prod: 'white_chicken' as ProductId,
        wt: 1.95,
        rate: 205,
        method: 'cash' as const,
        time: '11:05',
      },
      {
        cust: 'Dr. Rafiqul (ডাঃ রফিকুল)',
        prod: 'local_chicken' as ProductId,
        wt: 2.8,
        rate: 390,
        method: 'phonepe' as const,
        time: '11:45',
      },
      {
        cust: 'Salim Grocery (সেলিম ভাই)',
        prod: 'white_chicken' as ProductId,
        wt: 3.2,
        rate: 205,
        method: 'cash' as const,
        time: '12:30',
      },
      {
        cust: 'Faruk Enterprise',
        prod: 'white_chicken' as ProductId,
        wt: 8.5,
        rate: 205,
        method: 'phonepe' as const,
        time: '13:10',
      },
      {
        cust: 'Tarek Hasan',
        prod: 'local_chicken' as ProductId,
        wt: 1.4,
        rate: 390,
        method: 'cash' as const,
        time: '14:00',
      },
    ];

    sampleSales.forEach((s, idx) => {
      const prodInfo = PRODUCTS.find(p => p.id === s.prod)!;
      const totalAmount = Math.round(s.wt * s.rate);
      dayRecord.sales.push({
        id: `sale_${dateStr}_${idx + 1}`,
        date: dateStr,
        timestamp: new Date(`${dateStr}T${s.time}:00`).getTime(),
        productId: s.prod,
        productNameEn: prodInfo.nameEn,
        productNameBn: prodInfo.nameBn,
        weightKg: s.wt,
        pricePerKg: s.rate,
        totalAmount: totalAmount,
        discount: 0,
        payableAmount: totalAmount,
        paidAmount: totalAmount,
        dueAmount: 0,
        paymentMethod: s.method,
        cashAmount: s.method === 'cash' ? totalAmount : 0,
        phonepeAmount: s.method === 'phonepe' ? totalAmount : 0,
        customerName: s.cust,
        notes: `Quick retail sale #${idx + 1}`,
      });
    });

    records[dateStr] = dayRecord;
  }

  return records;
};

export const loadStoredDayRecords = (): Record<string, DayRecord> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to parse stored records', err);
  }

  const seed = generateSeedData();
  saveStoredDayRecords(seed);
  return seed;
};

export const saveStoredDayRecords = (records: Record<string, DayRecord>) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Failed to save day records', err);
  }
};

const CLIENTS_STORAGE_KEY = 'chicken_shop_saved_clients_v2';

export const DEFAULT_CLIENTS: ClientProfile[] = [
  {
    id: 'client_1',
    name: 'আল-মদিনা হোটেল (Al-Madina Hotel)',
    phone: '01819-876543',
    address: 'কলেজ মোড়, বাজার রোড',
    totalDue: 1200,
    totalPurchases: 45,
    notes: 'নিয়মিত পাইকারি হোটেল খরিদ্দার',
  },
  {
    id: 'client_2',
    name: 'করিম ভাই (Karim Mia)',
    phone: '01711-234567',
    address: 'মেইন রোড, পূর্ব পাড়া',
    totalDue: 450,
    totalPurchases: 18,
    notes: 'বিশ্বস্ত লোকাল গ্রাহক',
  },
  {
    id: 'client_3',
    name: 'হোটেল রাঁধুনী (Hotel Radhuni)',
    phone: '01912-345678',
    address: 'স্টেশন রোড, মোড়ের মাথায়',
    totalDue: 850,
    totalPurchases: 32,
    notes: 'সাপ্তাহিক বাকি শোধ করেন',
  },
  {
    id: 'client_4',
    name: 'রহিম স্টোর (Rahim Store)',
    phone: '01611-987654',
    address: 'উত্তর বাজার গলি',
    totalDue: 0,
    totalPurchases: 12,
    notes: 'নগদ খরিদ্দার',
  },
  {
    id: 'client_5',
    name: 'ডাঃ রফিকুল ইসলাম (Dr. Rafiqul)',
    phone: '01712-554433',
    address: 'হাউজিং সোসাইটি, লেন-৩',
    totalDue: 0,
    totalPurchases: 22,
    notes: 'দেশি মুরগির নিয়মিত ক্রেতা',
  },
];

export const loadStoredClients = (): ClientProfile[] => {
  try {
    const raw = localStorage.getItem(CLIENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to parse saved clients', err);
  }

  saveStoredClients(DEFAULT_CLIENTS);
  return DEFAULT_CLIENTS;
};

export const saveStoredClients = (clients: ClientProfile[]) => {
  try {
    localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(clients));
  } catch (err) {
    console.error('Failed to save clients', err);
  }
};

const SUPPLIERS_STORAGE_KEY = 'chicken_shop_saved_suppliers_v2';
const SUPPLIER_TRANSACTIONS_KEY = 'chicken_shop_supplier_transactions_v2';

export const DEFAULT_SUPPLIERS: SupplierProfile[] = [
  {
    id: 'supp_1',
    name: 'মেসার্স মায়ের দোয়া পোল্ট্রি ফার্ম (Mayer Doya Farm)',
    phone: '01712-112233',
    companyOrFarm: 'মায়ের দোয়া পোল্ট্রি কমপ্লেক্স',
    farmName: 'মায়ের দোয়া পোল্ট্রি',
    address: 'জয়দেবপুর, গাজীপুর',
    suppliedProducts: ['white_chicken', 'sonali_chicken'],
    totalPurchasesAmount: 185000,
    totalPaidAmount: 165000,
    totalAdvanceGiven: 5000,
    currentAdvanceBalance: 0,
    totalReturnCredits: 2500,
    currentDueToSupplier: 17500,
    notes: 'প্রধান ব্রয়লার মুরগি সরবরাহকারী',
    createdAt: Date.now() - 30 * 86400000,
  },
  {
    id: 'supp_2',
    name: 'গ্রামীন দেশি মুরগি খামার (Village Desi Supplier)',
    phone: '01815-445566',
    companyOrFarm: 'গ্রামীন ডেইরি ও পোল্ট্রি',
    farmName: 'গ্রামীন খামার',
    address: 'নরসিংদী সদর',
    suppliedProducts: ['local_chicken'],
    totalPurchasesAmount: 94000,
    totalPaidAmount: 90000,
    totalAdvanceGiven: 8000,
    currentAdvanceBalance: 3500,
    totalReturnCredits: 0,
    currentDueToSupplier: 0,
    notes: 'অরিজিনাল দেশি মুরগি সরবরাহকারী - অগ্রিম জমা আছে',
    createdAt: Date.now() - 25 * 86400000,
  },
  {
    id: 'supp_3',
    name: 'কাজী ফার্মস ডিলার (Kazi Farms Distributor)',
    phone: '01911-778899',
    companyOrFarm: 'কাজী অ্যান্ড সন্স এন্টারপ্রাইজ',
    farmName: 'কাজী ফার্মস',
    address: 'কাপ্তান বাজার আড়ত, ঢাকা',
    suppliedProducts: ['white_chicken', 'sonali_chicken'],
    totalPurchasesAmount: 120000,
    totalPaidAmount: 120000,
    totalAdvanceGiven: 0,
    currentAdvanceBalance: 0,
    totalReturnCredits: 1200,
    currentDueToSupplier: 0,
    notes: 'নিয়মিত চালান ও নগদ পরিশোধিত',
    createdAt: Date.now() - 20 * 86400000,
  },
];

export const loadStoredSuppliers = (): SupplierProfile[] => {
  try {
    const raw = localStorage.getItem(SUPPLIERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((s: SupplierProfile) => ({
          ...s,
          currentAdvanceBalance: s.currentAdvanceBalance ?? 0,
          totalAdvanceGiven: s.totalAdvanceGiven ?? 0,
        }));
      }
    }
  } catch (err) {
    console.error('Failed to parse saved suppliers', err);
  }

  saveStoredSuppliers(DEFAULT_SUPPLIERS);
  return DEFAULT_SUPPLIERS;
};

export const saveStoredSuppliers = (suppliers: SupplierProfile[]) => {
  try {
    localStorage.setItem(SUPPLIERS_STORAGE_KEY, JSON.stringify(suppliers));
  } catch (err) {
    console.error('Failed to save suppliers', err);
  }
};

export const DEFAULT_SUPPLIER_TRANSACTIONS: SupplierTransaction[] = [
  {
    id: 'supp_tx_1',
    supplierId: 'supp_1',
    supplierName: 'মেসার্স মায়ের দোয়া পোল্ট্রি ফার্ম (Mayer Doya Farm)',
    date: getTodayDateString(),
    timestamp: Date.now() - 3600000 * 4,
    type: 'purchase',
    productId: 'white_chicken',
    productName: 'সাদা মুরগি (ব্রয়লার)',
    weightKg: 50.0,
    quantityPcs: 25,
    rate: 155,
    totalAmount: 7750,
    paidAmount: 5000,
    dueAmount: 2750,
    paymentMethod: 'cash',
    cashAmount: 5000,
    balanceAfter: 17500,
    advanceBalanceAfter: 0,
    notes: 'সকালের তাজা চালান - ৫০ কেজি (২৫ পিস)',
    receiptNo: 'SUPP-CH-1029',
  },
  {
    id: 'supp_tx_2',
    supplierId: 'supp_2',
    supplierName: 'গ্রামীন দেশি মুরগি খামার (Village Desi Supplier)',
    date: getTodayDateString(),
    timestamp: Date.now() - 3600000 * 3,
    type: 'advance_payment',
    productId: 'local_chicken',
    productName: 'লোকাল মুরগি (দেশি)',
    totalAmount: 3500,
    paidAmount: 3500,
    dueAmount: 0,
    advanceAmount: 3500,
    paymentMethod: 'phonepe',
    phonepeAmount: 3500,
    balanceAfter: 0,
    advanceBalanceAfter: 3500,
    notes: 'আগামীকালের দেশি মুরগির স্পেশাল লটের জন্য অগ্রিম বুকিং পেমেন্ট',
    receiptNo: 'SUPP-ADV-201',
  },
];

export const loadStoredSupplierTransactions = (): SupplierTransaction[] => {
  try {
    const raw = localStorage.getItem(SUPPLIER_TRANSACTIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to parse supplier transactions', err);
  }

  saveStoredSupplierTransactions(DEFAULT_SUPPLIER_TRANSACTIONS);
  return DEFAULT_SUPPLIER_TRANSACTIONS;
};

export const saveStoredSupplierTransactions = (transactions: SupplierTransaction[]) => {
  try {
    localStorage.setItem(SUPPLIER_TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch (err) {
    console.error('Failed to save supplier transactions', err);
  }
};

