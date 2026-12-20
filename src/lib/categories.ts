import type { CategoryId } from "./types";

export interface CategoryMeta {
  id: CategoryId;
  emoji: string;
  /** background token utility for the icon chip */
  chip: string;
  /** bar color token utility used in charts */
  bar: string;
  hex: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "clothes", emoji: "👕", chip: "bg-accent-soft", bar: "bg-accent", hex: "#d8743c" },
  { id: "food", emoji: "🍽️", chip: "bg-tint", bar: "bg-clay", hex: "#c9694f" },
  { id: "drinks", emoji: "🥤", chip: "bg-sage-soft", bar: "bg-sage", hex: "#7d9a80" },
  { id: "sweets", emoji: "🍬", chip: "bg-accent-soft", bar: "bg-accent", hex: "#e2915f" },
  { id: "medicine", emoji: "💊", chip: "bg-sage-soft", bar: "bg-sage", hex: "#96ab97" },
  { id: "transportation", emoji: "🚌", chip: "bg-tint", bar: "bg-clay", hex: "#b98263" },
  { id: "subscriptions", emoji: "📺", chip: "bg-accent-soft", bar: "bg-accent", hex: "#c98f5a" },
  { id: "electronics", emoji: "🔌", chip: "bg-tint", bar: "bg-clay", hex: "#8f6a55" },
  { id: "entertainment", emoji: "🎬", chip: "bg-accent-soft", bar: "bg-accent", hex: "#d8955c" },
  { id: "school", emoji: "🎒", chip: "bg-sage-soft", bar: "bg-sage", hex: "#6f8f8b" },
  { id: "gym", emoji: "🏋️", chip: "bg-tint", bar: "bg-clay", hex: "#a4705a" },
  { id: "other", emoji: "🧾", chip: "bg-sage-soft", bar: "bg-sage", hex: "#8a847b" },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>,
);

export function categoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORY_MAP[id] ?? CATEGORY_MAP.other;
}
