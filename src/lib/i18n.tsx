import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "ar" | "en";

const STRINGS = {
  ar: {
    appName: "سجلّ المشتريات",
    appTagline: "تابع مصروفاتك بدون حساب",
    greeting: "مرحباً بك",
    search: "ابحث عن منتج أو متجر…",
    query: "استعلام",
    home: "الرئيسية",
    products: "المنتجات",
    report: "التقرير",
    stats: "الإحصاءات",
    settings: "الإعدادات",
    currency: "ج.م",
    totalSpending: "إجمالي الإنفاق",
    purchaseCount: "عدد المشتريات",
    uniqueProducts: "منتجات فريدة",
    thisMonth: "هذا الشهر",
    mostPurchased: "الأكثر شراءً",
    mostExpensive: "أغلى عملية شراء",
    byCategory: "الإنفاق حسب الفئة",
    recent: "مشتريات حديثة",
    viewAll: "عرض الكل",
    times: "مرات",
    addPurchase: "إضافة شراء",
    addPurchaseCta: "إضافة الشراء",
    chooseCategory: "اختر الفئة",
    productName: "اسم المنتج",
    price: "السعر",
    date: "التاريخ",
    store: "المتجر",
    notes: "ملاحظات",
    photo: "صورة المنتج",
    optional: "اختياري",
    close: "إغلاق",
    cancel: "إلغاء",
    save: "حفظ",
    delete: "حذف",
    edit: "تعديل",
    buyAgain: "شراء مجدداً",
    viewHistory: "عرض السجل",
    existingProducts: "منتجات موجودة في هذه الفئة",
    priceChanged: "هل تغيّر السعر؟",
    yes: "نعم",
    no: "لا",
    lastPrice: "آخر سعر",
    newPrice: "السعر الجديد",
    totalSpent: "إجمالي المدفوع",
    average: "متوسط السعر",
    lowest: "أقل سعر",
    highest: "أعلى سعر",
    priceHistory: "سجل الأسعار",
    purchaseHistory: "سجل المشتريات",
    productDetails: "تفاصيل المنتج",
    category: "الفئة",
    noProducts: "لا توجد منتجات بعد",
    noProductsHint: "اضغط زر + لإضافة أول عملية شراء",
    noResults: "لا توجد نتائج مطابقة",
    deleteProductTitle: "تأكيد الحذف",
    deleteProductBody: "هل أنت متأكد من حذف هذا المنتج وكل سجل مشترياته؟",
    deletePurchaseBody: "هل أنت متأكد من حذف عملية الشراء هذه؟",
    deleted: "تم الحذف",
    saved: "تم الحفظ",
    added: "تمت إضافة الشراء",
    today: "اليوم",
    thisWeek: "هذا الأسبوع",
    thisYear: "هذه السنة",
    custom: "مدة مخصصة",
    from: "من",
    to: "إلى",
    reportTitle: "تقرير الإنفاق",
    byProduct: "حسب المنتج",
    avgPurchase: "متوسط العملية",
    highestPurchase: "أعلى عملية",
    noDataRange: "لا توجد مشتريات في هذه الفترة",
    spendOverTime: "الإنفاق عبر الوقت",
    topBySpending: "الأكثر إنفاقاً",
    topByFrequency: "الأكثر تكراراً",
    monthlySpending: "الإنفاق الشهري",
    exportData: "تصدير البيانات",
    exportHint: "احفظ كل بياناتك كملف JSON",
    importData: "استيراد البيانات",
    importHint: "استعد بياناتك من ملف JSON",
    imported: "تم استيراد البيانات",
    importFailed: "تعذّر قراءة الملف",
    exported: "تم تصدير البيانات",
    language: "اللغة",
    dataStored: "بياناتك محفوظة على هذا الجهاز فقط — بدون حساب أو إنترنت.",
    clearAll: "حذف كل البيانات",
    clearAllBody: "سيتم حذف جميع المنتجات والمشتريات نهائياً. هل تريد المتابعة؟",
    required: "هذا الحقل مطلوب",
    invalidPrice: "أدخل سعراً صحيحاً",
    nameOrPick: "اكتب اسماً جديداً أو اختر منتجاً موجوداً",
    purchases: "عملية شراء",
    all: "الكل",
    removePhoto: "إزالة الصورة",
    increase: "زيادة",
    decrease: "انخفاض",
    same: "بدون تغيير",
    editProduct: "تعديل المنتج",
    editPurchase: "تعديل العملية",
    currencyLabel: "العملة",
    currencyHint: "تُحدَّث كل المجاميع والرسوم تلقائياً",
    showReport: "عرض التقرير",
    topProducts: "أهم المنتجات",
    summary: "الملخص",
    quickAdd: "إضافة سريعة",
  },
  en: {
    appName: "Purchase Log",
    appTagline: "Track spending, no account needed",
    greeting: "Welcome back",
    search: "Search product, store or note…",
    query: "Query",
    home: "Home",
    products: "Products",
    report: "Report",
    stats: "Stats",
    settings: "Settings",
    currency: "EGP",
    totalSpending: "Total spending",
    purchaseCount: "Purchases",
    uniqueProducts: "Unique products",
    thisMonth: "This month",
    mostPurchased: "Most purchased",
    mostExpensive: "Most expensive purchase",
    byCategory: "Spending by category",
    recent: "Recent purchases",
    viewAll: "View all",
    times: "times",
    addPurchase: "Add purchase",
    addPurchaseCta: "Add Purchase",
    chooseCategory: "Choose a category",
    productName: "Product name",
    price: "Price",
    date: "Date",
    store: "Store",
    notes: "Notes",
    photo: "Product photo",
    optional: "optional",
    close: "Close",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    buyAgain: "Buy Again",
    viewHistory: "View History",
    existingProducts: "Existing products in this category",
    priceChanged: "Price changed?",
    yes: "Yes",
    no: "No",
    lastPrice: "Last price",
    newPrice: "New price",
    totalSpent: "Total spent",
    average: "Average price",
    lowest: "Lowest price",
    highest: "Highest price",
    priceHistory: "Price history",
    purchaseHistory: "Purchase history",
    productDetails: "Product details",
    category: "Category",
    noProducts: "No products yet",
    noProductsHint: "Tap the + button to add your first purchase",
    noResults: "No matching results",
    deleteProductTitle: "Confirm delete",
    deleteProductBody: "Are you sure you want to delete this product and its purchase history?",
    deletePurchaseBody: "Are you sure you want to delete this purchase?",
    deleted: "Deleted",
    saved: "Saved",
    added: "Purchase added",
    today: "Today",
    thisWeek: "This week",
    thisYear: "This year",
    custom: "Custom range",
    from: "From",
    to: "To",
    reportTitle: "Spending report",
    byProduct: "By product",
    avgPurchase: "Average purchase",
    highestPurchase: "Highest purchase",
    noDataRange: "No purchases in this period",
    spendOverTime: "Spending over time",
    topBySpending: "Top products by spending",
    topByFrequency: "Top products by frequency",
    monthlySpending: "Monthly spending",
    exportData: "Export Data",
    exportHint: "Save all your data as a JSON file",
    importData: "Import Data",
    importHint: "Restore your data from a JSON file",
    imported: "Data imported",
    importFailed: "Could not read that file",
    exported: "Data exported",
    language: "Language",
    dataStored: "Your data stays on this device only — no account, no internet.",
    clearAll: "Delete all data",
    clearAllBody: "This permanently deletes every product and purchase. Continue?",
    required: "This field is required",
    invalidPrice: "Enter a valid price",
    nameOrPick: "Type a new name or pick an existing product",
    purchases: "purchases",
    all: "All",
    removePhoto: "Remove photo",
    increase: "increase",
    decrease: "decrease",
    same: "unchanged",
    editProduct: "Edit product",
    editPurchase: "Edit purchase",
    currencyLabel: "Currency",
    currencyHint: "All totals and charts update automatically",
    showReport: "Show report",
    topProducts: "Top products",
    summary: "Summary",
    quickAdd: "Quick add",
  },
} as const;

export type StringKey = keyof (typeof STRINGS)["en"];

const CATEGORY_LABELS: Record<Lang, Record<string, string>> = {
  ar: {
    clothes: "ملابس",
    food: "طعام",
    drinks: "مشروبات",
    sweets: "حلويات",
    medicine: "دواء",
    transportation: "مواصلات",
    subscriptions: "اشتراكات",
    electronics: "إلكترونيات",
    entertainment: "ترفيه",
    school: "مدرسة",
    gym: "جيم",
    other: "أخرى",
  },
  en: {
    clothes: "Clothes",
    food: "Food",
    drinks: "Drinks",
    sweets: "Sweets",
    medicine: "Medicine",
    transportation: "Transportation",
    subscriptions: "Subscriptions",
    electronics: "Electronics",
    entertainment: "Entertainment",
    school: "School",
    gym: "Gym",
    other: "Other",
  },
};

interface I18nValue {
  lang: Lang;
  dir: "rtl" | "ltr";
  setLang: (l: Lang) => void;
  t: (key: StringKey) => string;
  categoryLabel: (id: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);
const LANG_KEY = "purchase-log:lang";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored === "ar" || stored === "en") setLangState(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      dir,
      setLang,
      t: (key) => STRINGS[lang][key],
      categoryLabel: (id) => CATEGORY_LABELS[lang][id] ?? id,
    }),
    [lang, dir, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
