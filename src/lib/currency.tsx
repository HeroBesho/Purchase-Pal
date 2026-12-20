import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { formatMoney } from "./format";
import { useI18n, type Lang } from "./i18n";

export interface CurrencyMeta {
  code: string;
  symbol: { ar: string; en: string };
  name: { ar: string; en: string };
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: "EGP", symbol: { ar: "ج.م", en: "EGP" }, name: { ar: "جنيه مصري", en: "Egyptian Pound" } },
  { code: "USD", symbol: { ar: "$", en: "$" }, name: { ar: "دولار أمريكي", en: "US Dollar" } },
  { code: "EUR", symbol: { ar: "€", en: "€" }, name: { ar: "يورو", en: "Euro" } },
  { code: "GBP", symbol: { ar: "£", en: "£" }, name: { ar: "جنيه إسترليني", en: "British Pound" } },
  { code: "SAR", symbol: { ar: "ر.س", en: "SAR" }, name: { ar: "ريال سعودي", en: "Saudi Riyal" } },
  { code: "AED", symbol: { ar: "د.إ", en: "AED" }, name: { ar: "درهم إماراتي", en: "UAE Dirham" } },
  { code: "KWD", symbol: { ar: "د.ك", en: "KWD" }, name: { ar: "دينار كويتي", en: "Kuwaiti Dinar" } },
  { code: "TRY", symbol: { ar: "₺", en: "₺" }, name: { ar: "ليرة تركية", en: "Turkish Lira" } },
  { code: "INR", symbol: { ar: "₹", en: "₹" }, name: { ar: "روبية هندية", en: "Indian Rupee" } },
];

const CURRENCY_KEY = "purchase-log:currency";

interface CurrencyValue {
  code: string;
  setCode: (code: string) => void;
  symbol: (lang: Lang) => string;
  list: CurrencyMeta[];
}

const CurrencyContext = createContext<CurrencyValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [code, setCodeState] = useState("EGP");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CURRENCY_KEY);
      if (stored && CURRENCIES.some((c) => c.code === stored)) setCodeState(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const setCode = useCallback((next: string) => {
    setCodeState(next);
    try {
      localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<CurrencyValue>(
    () => ({
      code,
      setCode,
      symbol: (lang) => {
        const meta = CURRENCIES.find((c) => c.code === code);
        return meta ? meta.symbol[lang] : code;
      },
      list: CURRENCIES,
    }),
    [code, setCode],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}

/** Formats an amount with the active currency symbol, respecting language. */
export function useMoney(): (value: number) => string {
  const { code } = useCurrency();
  const { lang } = useI18n();
  return useCallback(
    (value: number) => {
      const meta = CURRENCIES.find((c) => c.code === code);
      const symbol = meta ? meta.symbol[lang] : code;
      return `${formatMoney(value)} ${symbol}`;
    },
    [code, lang],
  );
}
