import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/categories";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { CategoryId } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Products & purchases — Purchase Log" },
      {
        name: "description",
        content:
          "Search every product you have bought by name, category, store or note, and see totals, counts and last prices at a glance.",
      },
      { property: "og:title", content: "Products & purchases — Purchase Log" },
      {
        property: "og:description",
        content: "Search your purchase history by product, category, store or note.",
      },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const { t, categoryLabel } = useI18n();
  const { summaries } = useStore();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return summaries.filter((s) => {
      if (cat !== "all" && s.product.category !== cat) return false;
      if (!q) return true;
      const haystack = [
        s.product.name,
        s.product.category,
        categoryLabel(s.product.category),
        ...s.purchases.map((p) => p.store ?? ""),
        ...s.purchases.map((p) => p.notes ?? ""),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [summaries, query, cat, categoryLabel]);

  return (
    <AppShell title={t("products")} subtitle={`${summaries.length} ${t("uniqueProducts")}`}>
      <div className="sticky top-0 z-20 -mx-4 min-w-0 bg-base/95 px-4 pt-1 pb-2 backdrop-blur">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
            className="w-full min-w-0 rounded-[10px] bg-surface px-10 py-2.5 text-sm outline-none ring-1 ring-ink/5 placeholder:text-muted focus:ring-2 focus:ring-accent/60"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("cancel")}
              className="absolute inset-y-0 end-2 my-auto grid size-7 place-items-center rounded-full text-muted"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Chip active={cat === "all"} onClick={() => setCat("all")} label={t("all")} />
          {CATEGORIES.map((c) => (
            <Chip
              key={c.id}
              active={cat === c.id}
              onClick={() => setCat(c.id)}
              label={`${c.emoji} ${categoryLabel(c.id)}`}
            />
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="card-surface rise p-8 text-center">
          <p className="text-sm font-semibold">
            {summaries.length === 0 ? t("noProducts") : t("noResults")}
          </p>
          <p className="mt-1 text-xs text-muted">
            {summaries.length === 0 ? t("noProductsHint") : t("search")}
          </p>
        </div>
      ) : (
        <ul className="min-w-0 space-y-2">
          {results.map((s, i) => (
            <li key={s.product.id} className="min-w-0">
              <ProductCard summary={s} index={i} />
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
        active ? "bg-accent text-surface" : "bg-surface text-muted ring-1 ring-ink/5",
      )}
    >
      {label}
    </button>
  );
}
