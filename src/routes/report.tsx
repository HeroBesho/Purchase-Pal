import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { Field, fieldClass } from "@/components/Field";
import { BarList, StatTile } from "@/components/StatTile";
import {
  byCategory,
  byProduct,
  highest,
  inRange,
  rangeFor,
  totalOf,
  type RangePreset,
} from "@/lib/analytics";
import { categoryMeta } from "@/lib/categories";
import { useMoney } from "@/lib/currency";
import { formatDate, todayISO } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "استعلام — Spending report | Purchase Log" },
      {
        name: "description",
        content:
          "Generate a spending report for today, this week, month, year or a custom range, grouped by product and category.",
      },
      { property: "og:title", content: "استعلام — Spending report | Purchase Log" },
      {
        property: "og:description",
        content: "Totals, averages and per-product breakdowns for any date range.",
      },
    ],
  }),
  component: ReportPage,
});

const PRESETS: { id: RangePreset; key: "today" | "thisWeek" | "thisMonth" | "thisYear" | "custom" }[] = [
  { id: "today", key: "today" },
  { id: "week", key: "thisWeek" },
  { id: "month", key: "thisMonth" },
  { id: "year", key: "thisYear" },
  { id: "custom", key: "custom" },
];

function ReportPage() {
  const { t, lang, categoryLabel } = useI18n();
  const money = useMoney();
  const { products, purchases } = useStore();

  const [preset, setPreset] = useState<RangePreset>("month");
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(todayISO());

  const range = useMemo(() => rangeFor(preset, from, to), [preset, from, to]);
  const rows = useMemo(
    () => inRange(purchases, range.from, range.to),
    [purchases, range.from, range.to],
  );

  const total = totalOf(rows);
  const prods = byProduct(products, rows);
  const cats = byCategory(products, rows);
  const top = highest(rows);
  const topName = top ? (products.find((p) => p.id === top.productId)?.name ?? "—") : "—";
  const prodMax = prods[0]?.total ?? 1;
  const catMax = cats[0]?.total ?? 1;
  const mostFrequent = prods.slice().sort((a, b) => b.count - a.count)[0];

  return (
    <AppShell
      title={t("query")}
      subtitle={`${formatDate(range.from, lang)} — ${formatDate(range.to, lang)}`}
    >
      <div className="card-surface rise min-w-0 p-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                preset === p.id ? "bg-accent text-surface" : "bg-base text-muted",
              )}
            >
              {t(p.key)}
            </button>
          ))}
        </div>

        {preset === "custom" ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label={t("from")}>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label={t("to")}>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className={fieldClass}
              />
            </Field>
          </div>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <div className="card-surface rise p-8 text-center">
          <p className="text-sm font-semibold">{t("noDataRange")}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label={t("totalSpending")} value={money(total)} accent className="col-span-2" />
            <StatTile label={t("purchaseCount")} value={String(rows.length)} />
            <StatTile label={t("avgPurchase")} value={money(total / rows.length)} />
            <StatTile
              label={t("highestPurchase")}
              value={top ? money(top.price) : "—"}
              sub={topName}
            />
            <StatTile
              label={t("mostPurchased")}
              value={mostFrequent?.label ?? "—"}
              sub={mostFrequent ? `${mostFrequent.count} ${t("times")}` : undefined}
            />
          </div>

          <section className="card-surface rise min-w-0 p-4">
            <h2 className="mb-3 text-sm font-semibold">{t("byProduct")}</h2>
            <BarList
              rows={prods.map((p) => ({
                key: p.key,
                label: p.label ?? "—",
                value: money(p.total),
                ratio: p.total / prodMax,
                hex: categoryMeta(
                  products.find((x) => x.id === p.key)?.category ?? "other",
                ).hex,
                meta: `${p.count} ${t("times")}`,
              }))}
            />
          </section>

          <section className="card-surface rise min-w-0 p-4">
            <h2 className="mb-3 text-sm font-semibold">{t("byCategory")}</h2>
            <BarList
              rows={cats.map((c) => ({
                key: c.key,
                label: `${categoryMeta(c.key as never).emoji} ${categoryLabel(c.key)}`,
                value: money(c.total),
                ratio: c.total / catMax,
                hex: categoryMeta(c.key as never).hex,
                meta: `${c.count} ${t("purchases")}`,
              }))}
            />
          </section>
        </>
      )}
    </AppShell>
  );
}
