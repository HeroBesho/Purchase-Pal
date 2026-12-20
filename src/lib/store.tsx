import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { loadData, saveData } from "./db";
import { todayISO, uid } from "./format";
import type { AppData, CategoryId, Product, ProductSummary, Purchase } from "./types";

export interface NewPurchaseInput {
  category: CategoryId;
  productId?: string | undefined;
  name: string;
  price: number;
  date: string;
  store?: string | undefined;
  notes?: string | undefined;
  photo?: string | undefined;
}

interface StoreValue {
  ready: boolean;
  products: Product[];
  purchases: Purchase[];
  summaries: ProductSummary[];
  summaryFor: (productId: string) => ProductSummary | undefined;
  addPurchase: (input: NewPurchaseInput) => Product;
  buyAgain: (
    productId: string,
    input: { price: number; date?: string; store?: string; notes?: string },
  ) => void;
  updateProduct: (
    productId: string,
    patch: { name?: string; category?: CategoryId; photo?: string },
  ) => void;
  updatePurchase: (
    purchaseId: string,
    patch: { price?: number; date?: string; store?: string; notes?: string },
  ) => void;
  deleteProduct: (productId: string) => void;
  deletePurchase: (purchaseId: string) => void;
  replaceAll: (data: AppData) => void;
  exportJSON: () => string;
}

const StoreContext = createContext<StoreValue | null>(null);

function buildSummaries(products: Product[], purchases: Purchase[]): ProductSummary[] {
  const grouped = new Map<string, Purchase[]>();
  for (const p of purchases) {
    const list = grouped.get(p.productId);
    if (list) list.push(p);
    else grouped.set(p.productId, [p]);
  }

  return products
    .map((product) => {
      const list = (grouped.get(product.id) ?? [])
        .slice()
        .sort((a, b) =>
          a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
        );
      const prices = list.map((p) => p.price);
      const total = prices.reduce((s, v) => s + v, 0);
      const count = list.length;
      return {
        product,
        purchases: list,
        count,
        total,
        average: count ? total / count : 0,
        min: count ? Math.min(...prices) : 0,
        max: count ? Math.max(...prices) : 0,
        lastPrice: list[0]?.price ?? 0,
        lastDate: list[0]?.date ?? product.createdAt.slice(0, 10),
        priceDelta: list.length > 1 ? (list[0]?.price ?? 0) - (list[1]?.price ?? 0) : 0,
      } satisfies ProductSummary;
    })
    .sort((a, b) => b.lastDate.localeCompare(a.lastDate));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>({ products: [], purchases: [] });
  const [ready, setReady] = useState(false);
  const dirty = useRef(false);

  useEffect(() => {
    let active = true;
    loadData().then((loaded) => {
      if (!active) return;
      setData(loaded);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !dirty.current) return;
    void saveData(data);
  }, [data, ready]);

  const mutate = useCallback((fn: (prev: AppData) => AppData) => {
    dirty.current = true;
    setData((prev) => fn(prev));
  }, []);

  const addPurchase = useCallback<StoreValue["addPurchase"]>(
    (input) => {
      const now = new Date().toISOString();
      let product: Product;
      if (input.productId) {
        const existing = data.products.find((p) => p.id === input.productId);
        product = existing ?? {
          id: uid(),
          name: input.name.trim(),
          category: input.category,
          photo: input.photo,
          createdAt: now,
        };
      } else {
        const match = data.products.find(
          (p) =>
            p.category === input.category &&
            p.name.trim().toLowerCase() === input.name.trim().toLowerCase(),
        );
        product =
          match ??
          ({
            id: uid(),
            name: input.name.trim(),
            category: input.category,
            photo: input.photo,
            createdAt: now,
          } satisfies Product);
      }

      const purchase: Purchase = {
        id: uid(),
        productId: product.id,
        price: input.price,
        date: input.date || todayISO(),
        store: input.store?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
        createdAt: now,
      };

      mutate((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        const products = exists
          ? prev.products.map((p) =>
              p.id === product.id ? { ...p, photo: input.photo ?? p.photo } : p,
            )
          : [...prev.products, product];
        return { products, purchases: [...prev.purchases, purchase] };
      });

      return product;
    },
    [data.products, mutate],
  );

  const buyAgain = useCallback<StoreValue["buyAgain"]>(
    (productId, input) => {
      const purchase: Purchase = {
        id: uid(),
        productId,
        price: input.price,
        date: input.date || todayISO(),
        store: input.store?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      mutate((prev) => ({ ...prev, purchases: [...prev.purchases, purchase] }));
    },
    [mutate],
  );

  const updateProduct = useCallback<StoreValue["updateProduct"]>(
    (productId, patch) => {
      mutate((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? {
                ...p,
                name: patch.name?.trim() ? patch.name.trim() : p.name,
                category: patch.category ?? p.category,
                photo: patch.photo === "" ? undefined : (patch.photo ?? p.photo),
              }
            : p,
        ),
      }));
    },
    [mutate],
  );

  const updatePurchase = useCallback<StoreValue["updatePurchase"]>(
    (purchaseId, patch) => {
      mutate((prev) => ({
        ...prev,
        purchases: prev.purchases.map((p) =>
          p.id === purchaseId
            ? {
                ...p,
                price: patch.price ?? p.price,
                date: patch.date ?? p.date,
                store: patch.store === undefined ? p.store : patch.store.trim() || undefined,
                notes: patch.notes === undefined ? p.notes : patch.notes.trim() || undefined,
              }
            : p,
        ),
      }));
    },
    [mutate],
  );

  const deleteProduct = useCallback<StoreValue["deleteProduct"]>(
    (productId) => {
      mutate((prev) => ({
        products: prev.products.filter((p) => p.id !== productId),
        purchases: prev.purchases.filter((p) => p.productId !== productId),
      }));
    },
    [mutate],
  );

  const deletePurchase = useCallback<StoreValue["deletePurchase"]>(
    (purchaseId) => {
      mutate((prev) => ({ ...prev, purchases: prev.purchases.filter((p) => p.id !== purchaseId) }));
    },
    [mutate],
  );

  const replaceAll = useCallback<StoreValue["replaceAll"]>(
    (next) => {
      mutate(() => ({ products: next.products ?? [], purchases: next.purchases ?? [] }));
    },
    [mutate],
  );

  const summaries = useMemo(
    () => buildSummaries(data.products, data.purchases),
    [data.products, data.purchases],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      products: data.products,
      purchases: data.purchases,
      summaries,
      summaryFor: (id) => summaries.find((s) => s.product.id === id),
      addPurchase,
      buyAgain,
      updateProduct,
      updatePurchase,
      deleteProduct,
      deletePurchase,
      replaceAll,
      exportJSON: () =>
        JSON.stringify(
          { app: "purchase-log", version: 1, exportedAt: new Date().toISOString(), ...data },
          null,
          2,
        ),
    }),
    [
      ready,
      data,
      summaries,
      addPurchase,
      buyAgain,
      updateProduct,
      updatePurchase,
      deleteProduct,
      deletePurchase,
      replaceAll,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
