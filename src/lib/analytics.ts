import { monthKey, todayISO } from "./format";
import type { CategoryId, Product, Purchase } from "./types";

export type RangePreset = "today" | "week" | "month" | "year" | "custom";

export function rangeFor(preset: RangePreset, from?: string, to?: string): { from: string; to: string } {
  const today = todayISO();
  if (preset === "custom") return { from: from || today, to: to || today };
  const d = new Date(`${today}T00:00:00`);
  if (preset === "today") return { from: today, to: today };
  if (preset === "week") {
    const day = d.getDay(); // 0 = Sunday
    const start = new Date(d);
    start.setDate(d.getDate() - day);
    return { from: iso(start), to: today };
  }
  if (preset === "month") {
    return { from: `${today.slice(0, 7)}-01`, to: today };
  }
  return { from: `${today.slice(0, 4)}-01-01`, to: today };
}

function iso(d: Date): string {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export function inRange(purchases: Purchase[], from: string, to: string): Purchase[] {
  const lo = from <= to ? from : to;
  const hi = from <= to ? to : from;
  return purchases.filter((p) => p.date >= lo && p.date <= hi);
}

export interface Bucket {
  key: string;
  label?: string;
  count: number;
  total: number;
}

export function totalOf(purchases: Purchase[]): number {
  return purchases.reduce((s, p) => s + p.price, 0);
}

export function byCategory(products: Product[], purchases: Purchase[]): Bucket[] {
  const cat = new Map<string, Bucket>();
  const productCat = new Map<string, CategoryId>(products.map((p) => [p.id, p.category]));
  for (const p of purchases) {
    const id = productCat.get(p.productId) ?? "other";
    const b = cat.get(id) ?? { key: id, count: 0, total: 0 };
    b.count += 1;
    b.total += p.price;
    cat.set(id, b);
  }
  return [...cat.values()].sort((a, b) => b.total - a.total);
}

export function byProduct(products: Product[], purchases: Purchase[]): Bucket[] {
  const names = new Map<string, string>(products.map((p) => [p.id, p.name]));
  const map = new Map<string, Bucket>();
  for (const p of purchases) {
    const b = map.get(p.productId) ?? {
      key: p.productId,
      label: names.get(p.productId) ?? "—",
      count: 0,
      total: 0,
    };
    b.count += 1;
    b.total += p.price;
    map.set(p.productId, b);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

export function byMonth(purchases: Purchase[]): Bucket[] {
  const map = new Map<string, Bucket>();
  for (const p of purchases) {
    const key = monthKey(p.date);
    const b = map.get(key) ?? { key, count: 0, total: 0 };
    b.count += 1;
    b.total += p.price;
    map.set(key, b);
  }
  return [...map.values()].sort((a, b) => a.key.localeCompare(b.key)).slice(-12);
}

export function highest(purchases: Purchase[]): Purchase | undefined {
  return purchases.reduce<Purchase | undefined>(
    (best, p) => (!best || p.price > best.price ? p : best),
    undefined,
  );
}
